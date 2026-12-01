<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\SatisfactionSurvey;
use App\Models\Ticket;
use App\Support\PiiMasker;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use Inertia\Response;

class PublicTrackingController extends Controller
{
    /**
     * Tampilkan halaman portal tracking aduan publik dengan rate-limiting anti-enumeration.
     */
    public function index(Request $request): Response
    {
        $ticketNumber = trim((string) $request->input('ticket_number', ''));
        $phoneLast4 = trim((string) $request->input('phone_last4', ''));

        $ticketData = null;
        $errorMessage = null;

        if ($ticketNumber !== '') {
            // 1. Rate Limiting: 10 per menit per IP + Ticket Number
            $throttleKey = 'public-track:'.$request->ip().':'.strtoupper($ticketNumber);
            if (RateLimiter::tooManyAttempts($throttleKey, 10)) {
                $seconds = RateLimiter::availableIn($throttleKey);
                $errorMessage = "Terlalu banyak permintaan pengecekan status. Silakan coba kembali dalam {$seconds} detik.";

                return Inertia::render('Public/Track', [
                    'ticket' => null,
                    'errorMessage' => $errorMessage,
                    'searchedNumber' => $ticketNumber,
                ]);
            }
            RateLimiter::hit($throttleKey, 60);

            // 2. Pencarian aman anti-enumeration
            $cleanNumber = strtoupper(str_replace('#', '', $ticketNumber));
            $ticket = Ticket::query()
                ->with(['complainant', 'category:id,name', 'office:id,name', 'events'])
                ->where('public_number', $cleanNumber)
                ->first();

            // Verifikasi 4 digit terakhir nomor HP jika disediakan pelapor
            $phoneMatches = true;
            if ($ticket && $phoneLast4 !== '') {
                $decryptedPhone = (string) ($ticket->complainant?->phone ?? '');
                $cleanPhone = preg_replace('/\D/', '', $decryptedPhone);
                if (strlen($cleanPhone) >= 4) {
                    $phoneMatches = str_ends_with($cleanPhone, $phoneLast4);
                } else {
                    $phoneMatches = false;
                }
            }

            if (! $ticket || ! $phoneMatches) {
                // Pesan generik sama persis untuk mencegah enumerasi ID/tiket
                $errorMessage = 'Data tiket aduan tidak ditemukan atau nomor verifikasi tidak cocok. Pastikan nomor tiket terdaftar dengan benar.';
            } else {
                // Ambil token survei jika tiket sudah selesai/closed
                $surveyToken = null;
                if (in_array(strtoupper($ticket->status), ['RESOLVED', 'CLOSED'], true)) {
                    $survey = SatisfactionSurvey::where('ticket_id', $ticket->id)->first();
                    $surveyToken = $survey?->token;
                }

                // Format timeline publik
                $timeline = [
                    [
                        'stage' => 'Tiket Diterima',
                        'time' => $ticket->created_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm').' WIB',
                        'description' => 'Aduan/konsultasi masuk ke sistem SAPA Samsat dan diverifikasi oleh loket CSO.',
                        'is_done' => true,
                    ],
                    [
                        'stage' => 'Disposisi & Koordinasi Instansi',
                        'time' => $ticket->first_responded_at
                            ? Carbon::parse($ticket->first_responded_at)->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm').' WIB'
                            : 'Sedang Berjalan',
                        'description' => 'Tiket didisposisikan ke unit teknis pembina terkait (Polri / Bapenda / Jasa Raharja).',
                        'is_done' => in_array(strtoupper($ticket->status), ['ASSIGNED', 'IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED'], true),
                    ],
                    [
                        'stage' => 'Penanganan Solusi Teknis',
                        'time' => in_array(strtoupper($ticket->status), ['IN_PROGRESS', 'RESOLVED', 'CLOSED'], true) ? 'Telah Dikerjakan' : 'Menunggu Antrean',
                        'description' => 'Petugas teknis memvalidasi berkas, sistem registrasi, atau rekonsiliasi data samsat.',
                        'is_done' => in_array(strtoupper($ticket->status), ['IN_PROGRESS', 'RESOLVED', 'CLOSED'], true),
                    ],
                    [
                        'stage' => 'Penyelesaian & Kepuasan Pelapor',
                        'time' => $ticket->resolved_at
                            ? Carbon::parse($ticket->resolved_at)->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm').' WIB'
                            : ($ticket->closed_at ? Carbon::parse($ticket->closed_at)->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm').' WIB' : 'Tahap Akhir'),
                        'description' => 'Solusi telah disampaikan resmi kepada masyarakat dan permohonan survei IKM diterbitkan.',
                        'is_done' => in_array(strtoupper($ticket->status), ['RESOLVED', 'CLOSED'], true),
                    ],
                ];

                $ticketData = [
                    'public_number' => $ticket->public_number,
                    'title' => $ticket->title,
                    'category_name' => $ticket->category?->name ?? 'Layanan Samsat',
                    'office_name' => $ticket->office?->name ?? 'Samsat Jawa Timur',
                    'status' => strtoupper($ticket->status),
                    'priority' => strtoupper($ticket->priority),
                    'complainant_name' => PiiMasker::maskName($ticket->complainant?->name),
                    'created_at' => $ticket->created_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm').' WIB',
                    'timeline' => $timeline,
                    'survey_token' => $surveyToken,
                    'is_resolved' => in_array(strtoupper($ticket->status), ['RESOLVED', 'CLOSED'], true),
                ];
            }
        }

        return Inertia::render('Public/Track', [
            'ticket' => $ticketData,
            'errorMessage' => $errorMessage,
            'searchedNumber' => $ticketNumber,
            'searchedPhone' => $phoneLast4,
        ]);
    }
}
