<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Sla\SlaCycleManager;
use App\Domain\Ticketing\Services\NotificationService;
use App\Domain\Ticketing\Services\TicketNumberGenerator;
use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Complainant;
use App\Models\Office;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use Inertia\Response;

class PublicTicketController extends Controller
{
    public function __construct(
        protected TicketNumberGenerator $numberGenerator,
        protected SlaCycleManager $slaManager,
        protected NotificationService $notificationService,
    ) {}

    /**
     * Tampilkan formulir pengaduan mandiri masyarakat.
     */
    public function create(): Response
    {
        $offices = Office::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'address']);

        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        return Inertia::render('Public/CreateTicket', [
            'offices' => $offices,
            'categories' => $categories,
        ]);
    }

    /**
     * Simpan pengaduan mandiri masyarakat dengan proteksi anti-spam & rate-limiting.
     */
    public function store(Request $request): RedirectResponse
    {
        // 1. Anti-Spam Honeypot: field 'website' harus kosong
        if (! empty($request->input('website'))) {
            // Silently redirect bot
            return redirect()->route('public.track');
        }

        // 2. Anti-Spam Rate Limiting: 5 permohonan per 10 menit per IP
        $throttleKey = 'public-ticket-create:'.$request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return redirect()->back()->withErrors([
                'rate_limit' => "Terlalu banyak permintaan pembuatan aduan. Silakan tunggu {$seconds} detik.",
            ]);
        }
        RateLimiter::hit($throttleKey, 600);

        // 3. Validasi ketat dengan pesan Bahasa Indonesia yang jelas
        $validated = $request->validate([
            'complainant_name' => ['required', 'string', 'max:100'],
            'complainant_phone' => ['required', 'string', 'min:9', 'max:18'],
            'complainant_nik' => ['nullable', 'string', 'size:16'],
            'office_id' => ['required', 'uuid', 'exists:offices,id'],
            'category_id' => ['required', 'uuid', 'exists:categories,id'],
            'nopol' => ['nullable', 'string', 'max:15'],
            'subject' => ['required', 'string', 'min:3', 'max:200'],
            'description' => ['required', 'string', 'min:4', 'max:2000'],
            'consent' => ['required', 'accepted'],
        ], [
            'complainant_name.required' => 'Nama lengkap wajib diisi.',
            'complainant_phone.required' => 'Nomor WhatsApp / HP wajib diisi.',
            'complainant_phone.min' => 'Nomor WhatsApp / HP minimal 9 digit.',
            'complainant_nik.size' => 'NIK KTP harus tepat 16 digit jika diisi.',
            'subject.required' => 'Judul / pokok permasalahan wajib diisi.',
            'subject.min' => 'Judul / pokok permasalahan minimal 3 karakter.',
            'description.required' => 'Uraian kronologis & kendala wajib diisi.',
            'description.min' => 'Uraian kronologis & kendala minimal 4 karakter.',
            'consent.accepted' => 'Anda wajib menyetujui pernyataan kebenaran data.',
        ]);

        $ticket = DB::transaction(function () use ($validated) {
            $rawPhone = trim($validated['complainant_phone']);
            $phoneHash = hash('sha256', $rawPhone);
            $rawNik = ! empty($validated['complainant_nik']) ? trim($validated['complainant_nik']) : null;
            $nikHash = $rawNik ? hash('sha256', $rawNik) : null;

            // Simpan / dapatkan identitas pelapor terenkripsi (AES-256 via Eloquent cast)
            $complainant = Complainant::firstOrCreate(
                ['phone_hash' => $phoneHash],
                [
                    'name' => trim($validated['complainant_name']),
                    'phone_encrypted' => $rawPhone,
                    'nik_encrypted' => $rawNik,
                    'nik_hash' => $nikHash,
                    'consent_given_at' => now(),
                ]
            );

            if ($rawNik && empty($complainant->nik_encrypted)) {
                $complainant->update([
                    'nik_encrypted' => $rawNik,
                    'nik_hash' => $nikHash,
                ]);
            }

            $office = Office::findOrFail($validated['office_id']);
            $ticketNumber = $this->numberGenerator->generate($office, Carbon::now());

            // Tentukan PIC penempatan default kantor, fallback ke penugasan aktif provinsi/utama bila kantor belum memiliki PIC
            $defaultOwner = Assignment::with('employee.user')
                ->active()
                ->where('office_id', $office->id)
                ->orderByDesc('is_primary')
                ->first()
                ?? Assignment::with('employee.user')->active()->orderByDesc('is_primary')->first()
                ?? Assignment::with('employee.user')->first();
            $systemUser = User::where('login_id', 'admin')->first() ?? User::first();
            $createdBy = $defaultOwner?->employee?->user?->id ?? $systemUser?->id;

            $subject = trim($validated['subject']);
            if (! empty($validated['nopol'])) {
                $subject = '['.strtoupper(trim($validated['nopol'])).'] '.$subject;
            }

            $ticket = Ticket::create([
                'public_number' => $ticketNumber,
                'origin_office_id' => $office->id,
                'category_id' => $validated['category_id'],
                'complainant_id' => $complainant->id,
                'created_by' => $createdBy,
                'owner_assignment_id' => $defaultOwner?->id,
                'channel' => 'PORTAL',
                'service_type' => 'COMPLAINT',
                'subject' => $subject,
                'description' => trim($validated['description']),
                'priority' => 'NORMAL',
                'status' => 'OPEN',
                'version' => 1,
                'opened_at' => Carbon::now(),
            ]);

            // Inisialisasi siklus SLA otomatis
            $this->slaManager->startCycle($ticket);

            return $ticket;
        });

        // 4. Kirim notifikasi konfirmasi pendaftaran
        $this->notificationService->notifyTicketCreated($ticket);

        return redirect()->route('public.track', ['ticket_number' => $ticket->public_number])->with('toast', [
            'type' => 'success',
            'title' => 'Pengaduan Berhasil Terkirim',
            'message' => "Nomor tiket Anda: {$ticket->public_number}. Simpan nomor ini untuk melacak status penanganan.",
        ]);
    }
}
