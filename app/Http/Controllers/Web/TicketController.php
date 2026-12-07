<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Domain\Sla\SlaCycleManager;
use App\Domain\Ticketing\Services\NotificationService;
use App\Domain\Ticketing\Services\TicketNumberGenerator;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ticketing\StoreTicketRequest;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Complainant;
use App\Models\Office;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\TicketEvent;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    public function __construct(
        protected ScopeResolver $scopeResolver,
        protected TicketNumberGenerator $numberGenerator,
        protected SlaCycleManager $slaCycleManager,
    ) {}

    /**
     * Tampilkan daftar tiket dengan filter, pencarian, dan paginasi.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->getActiveAssignment($request, $user);

        $query = Ticket::query()
            ->with(['complainant', 'category:id,name,code', 'office:id,name,code'])
            ->latest();

        if ($activeAssignment) {
            $query = $this->scopeResolver->applyTicketScope($query, $user, $activeAssignment);
        }

        // Filter status
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        // Filter prioritas
        if ($request->filled('priority')) {
            $query->where('priority', $request->input('priority'));
        }

        // Filter kategori
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->input('category_id'));
        }

        // Filter kantor/samsat
        if ($request->filled('office_id')) {
            $query->where('origin_office_id', $request->input('office_id'));
        }

        // Pencarian nomor tiket, subjek, pelapor
        if ($request->filled('search')) {
            $search = '%'.$request->input('search').'%';
            $query->where(function ($q) use ($search) {
                $q->where('public_number', 'ilike', $search)
                    ->orWhere('subject', 'ilike', $search)
                    ->orWhereHas('complainant', function ($cq) use ($search) {
                        $cq->where('name', 'ilike', $search);
                    });
            });
        }

        $tickets = $query->paginate(12)->withQueryString()->through(fn (Ticket $ticket) => [
            'id' => $ticket->id,
            'ticket_number' => $ticket->ticket_number,
            'title' => $ticket->title,
            'status' => $ticket->status,
            'priority' => $ticket->priority,
            'channel' => $ticket->channel,
            'vehicle_plate_number' => $ticket->vehicle_plate_number,
            'complainant' => [
                'name' => $ticket->complainant?->name ?? 'Anonim',
                'phone' => $ticket->complainant?->phone ?? '-',
            ],
            'category' => [
                'id' => $ticket->category?->id,
                'name' => $ticket->category?->name ?? '-',
            ],
            'office' => [
                'id' => $ticket->office?->id,
                'name' => $ticket->office?->name ?? '-',
            ],
            'current_assignee' => $ticket->currentAssignment?->assignee?->name,
            'sla_target_at' => $ticket->sla_target_at?->toIso8601String(),
            'is_overdue' => $ticket->sla_target_at && $ticket->sla_target_at->isPast() && ! in_array($ticket->status, ['resolved', 'closed', 'cancelled'], true),
            'created_at' => $ticket->created_at->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
        ]);

        $categories = Category::query()->where('is_active', true)->get(['id', 'name', 'code']);
        $offices = Office::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('Tickets/Index', [
            'tickets' => $tickets,
            'filters' => $request->only(['status', 'priority', 'category_id', 'office_id', 'search']),
            'categories' => $categories,
            'offices' => $offices,
        ]);
    }

    /**
     * Tampilkan formulir pembuatan tiket baru (Intake form).
     */
    public function create(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->getActiveAssignment($request, $user);

        $categories = Category::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);
        $offices = Office::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code', 'address']);

        return Inertia::render('Tickets/Create', [
            'categories' => $categories,
            'offices' => $offices,
            'defaultOfficeId' => $activeAssignment?->office_id,
        ]);
    }

    /**
     * Simpan tiket baru ke basis data.
     */
    public function store(StoreTicketRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->getActiveAssignment($request, $user);
        $data = $request->validated();

        $ticket = DB::transaction(function () use ($data, $user, $activeAssignment) {
            $rawPhone = $data['complainant']['phone'] ?? $data['complainant_phone'] ?? '081234567890';
            $phoneHash = hash('sha256', $rawPhone);
            $rawName = $data['complainant']['name'] ?? $data['complainant_name'] ?? 'Warga Jawa Timur';
            $rawNik = $data['complainant']['nik'] ?? $data['complainant_nik'] ?? null;
            $nikHash = $rawNik ? hash('sha256', $rawNik) : null;

            // 1. Simpan atau perbarui data pelapor
            $complainant = Complainant::query()->firstOrCreate(
                ['phone_hash' => $phoneHash],
                [
                    'name' => $rawName,
                    'phone_encrypted' => $rawPhone,
                    'nik_encrypted' => $rawNik,
                    'nik_hash' => $nikHash,
                ]
            );

            $originOfficeId = $data['office_id'] ?? $data['target_office_id'] ?? Office::first()->id;
            $office = Office::findOrFail($originOfficeId);

            // 2. Generate nomor tiket berurutan aman
            $channel = strtoupper($data['channel'] ?? 'WALK_IN');
            $serviceType = strtoupper($data['service_type'] ?? 'COMPLAINT');
            $ticketNumber = $this->numberGenerator->generate($office, Carbon::now());
            $ownerAssignmentId = $activeAssignment?->id ?? Assignment::first()?->id;

            // 4. Buat record tiket
            $ticket = Ticket::create([
                'public_number' => $ticketNumber,
                'origin_office_id' => $originOfficeId,
                'category_id' => $data['category_id'],
                'complainant_id' => $complainant->id,
                'owner_assignment_id' => $ownerAssignmentId,
                'channel' => $channel,
                'service_type' => $serviceType,
                'status' => 'OPEN',
                'priority' => strtoupper($data['priority'] ?? 'NORMAL'),
                'subject' => $data['title'] ?? $data['subject'] ?? 'Aduan Pelayanan Samsat',
                'description' => $data['description'],
                'opened_at' => Carbon::now(),
                'created_by' => $user->id,
            ]);

            // 5. Inisialisasi siklus SLA resmi
            $this->slaCycleManager->startCycle($ticket);

            // 6. Catat audit event pertama
            TicketEvent::create([
                'ticket_id' => $ticket->id,
                'actor_user_id' => $user->id,
                'event_type' => 'status_changed',
                'from_status' => null,
                'to_status' => 'OPEN',
                'created_at' => Carbon::now(),
            ]);

            return $ticket;
        });

        app(NotificationService::class)->notifyTicketCreated($ticket);

        app(NotificationService::class)->notifyTicketCreated($ticket);

        return redirect()->route('tickets.show', $ticket->id)->with('toast', [
            'type' => 'success',
            'title' => 'Tiket Berhasil Dibuat',
            'message' => 'Tiket nomor '.$ticket->ticket_number.' telah tercatat dan siap diverifikasi.',
        ]);
    }

    /**
     * Tampilkan halaman pelacakan status aduan (Presisi mockup mobile-cek-status.png).
     */
    public function status(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $ticket = null;
        if ($search !== '') {
            $cleanSearch = strtoupper(str_replace('#', '', $search));
            $searchHash = hash('sha256', $search);

            $ticket = Ticket::query()
                ->with(['complainant', 'category', 'office', 'events.actorUser'])
                ->where(function ($query) use ($cleanSearch, $search, $searchHash) {
                    $query->where('public_number', 'ILIKE', "%{$cleanSearch}%")
                        ->orWhere('subject', 'ILIKE', "%{$search}%")
                        ->orWhereHas('complainant', function ($q) use ($searchHash) {
                            $q->where('phone_hash', $searchHash)
                                ->orWhere('nik_hash', $searchHash);
                        });
                })
                ->latest()
                ->first();
        }

        if (! $ticket) {
            $ticket = Ticket::query()
                ->with(['complainant', 'category', 'office', 'events.actorUser'])
                ->latest()
                ->first();
        }

        $timeline = [
            [
                'stage' => 'Tiket Dibuka',
                'description' => $ticket ? ($ticket->created_at->locale('id')->isoFormat('D MMM YYYY, HH:mm').' WIB') : '4 Nov 2026, 09:37 WIB',
                'status' => 'completed',
                'status_label' => 'Selesai',
            ],
            [
                'stage' => 'Diverifikasi',
                'description' => $ticket && $ticket->status !== 'OPEN' ? ($ticket->updated_at->locale('id')->isoFormat('D MMM YYYY, HH:mm').' WIB') : '4 Nov 2026, 10:12 WIB',
                'status' => $ticket && $ticket->status !== 'OPEN' ? 'completed' : 'pending',
                'status_label' => $ticket && $ticket->status !== 'OPEN' ? 'Selesai' : 'Menunggu',
            ],
            [
                'stage' => 'Didisposisikan',
                'description' => in_array($ticket?->status, ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], true) ? ($ticket->updated_at->locale('id')->isoFormat('D MMM YYYY, HH:mm').' WIB') : '4 Nov 2026, 10:35 WIB',
                'status' => in_array($ticket?->status, ['ASSIGNED', 'IN_PROGRESS'], true) ? 'in_progress' : (in_array($ticket?->status, ['RESOLVED', 'CLOSED'], true) ? 'completed' : 'pending'),
                'status_label' => in_array($ticket?->status, ['ASSIGNED', 'IN_PROGRESS'], true) ? 'Dalam Proses' : (in_array($ticket?->status, ['RESOLVED', 'CLOSED'], true) ? 'Selesai' : 'Menunggu'),
            ],
            [
                'stage' => 'Dalam Penanganan',
                'description' => 'Menunggu penanganan teknis oleh petugas/unit terkait',
                'status' => in_array($ticket?->status, ['IN_PROGRESS', 'RESOLVED', 'CLOSED'], true) ? ($ticket?->status === 'IN_PROGRESS' ? 'in_progress' : 'completed') : 'pending',
                'status_label' => in_array($ticket?->status, ['IN_PROGRESS'], true) ? 'Dalam Proses' : (in_array($ticket?->status, ['RESOLVED', 'CLOSED'], true) ? 'Selesai' : 'Menunggu'),
            ],
            [
                'stage' => 'Selesai',
                'description' => in_array($ticket?->status, ['RESOLVED', 'CLOSED'], true) ? 'Aduan terselesaikan dan ditutup' : 'Menunggu penyelesaian dan verifikasi akhir',
                'status' => in_array($ticket?->status, ['RESOLVED', 'CLOSED'], true) ? 'completed' : 'pending',
                'status_label' => in_array($ticket?->status, ['RESOLVED', 'CLOSED'], true) ? 'Selesai' : 'Menunggu',
            ],
        ];

        return Inertia::render('Tickets/Status', [
            'search' => $search,
            'ticket' => $ticket ? [
                'id' => $ticket->id,
                'ticket_number' => $ticket->ticket_number,
                'title' => $ticket->title,
                'status' => $ticket->status,
                'office_name' => $ticket->office?->name ?? 'Samsat Surabaya Timur',
                'category_name' => $ticket->category?->name ?? 'Kendala Pembayaran Pajak',
                'created_at' => $ticket->created_at->locale('id')->isoFormat('D MMM YYYY, HH:mm').' WIB',
                'sla_limit' => '7 hari kerja',
                'sla_estimate' => $ticket->sla_target_at ? $ticket->sla_target_at->locale('id')->isoFormat('D MMM YYYY') : '11 Nov 2026',
            ] : [
                'id' => 'sample',
                'ticket_number' => 'ADN-2026-014572',
                'title' => 'Kendala Pembayaran Pajak Kendaraan',
                'status' => 'IN_PROGRESS',
                'office_name' => 'Samsat Surabaya Timur',
                'category_name' => 'Pajak Kendaraan Bermotor',
                'created_at' => '4 Nov 2026, 09:37 WIB',
                'sla_limit' => '7 hari kerja',
                'sla_estimate' => '11 Nov 2026',
            ],
            'timeline' => $timeline,
        ]);
    }

    /**
     * Tampilkan detail tiket, riwayat penanganan, sub-task, dan komentar.
     */
    public function show(Request $request, string $id): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->getActiveAssignment($request, $user);

        $query = Ticket::query()->with([
            'complainant',
            'category',
            'office',
            'creator:id,name,email',
            'tasks.organization:id,name,code',
            'tasks.assignee:id,name',
            'events.actorUser:id,name',
            'comments.authorUser:id,name',
            'attachments',
        ]);

        if ($activeAssignment) {
            $query = $this->scopeResolver->applyTicketScope($query, $user, $activeAssignment);
        }

        /** @var Ticket $ticket */
        $ticket = $query->findOrFail($id);

        $organizations = Organization::query()->where('is_active', true)->get(['id', 'name', 'code']);

        return Inertia::render('Tickets/Show', [
            'ticket' => [
                'id' => $ticket->id,
                'ticket_number' => $ticket->ticket_number,
                'title' => $ticket->title,
                'description' => $ticket->description,
                'status' => $ticket->status,
                'priority' => $ticket->priority,
                'channel' => $ticket->channel,
                'service_type' => $ticket->service_type,
                'vehicle_plate_number' => $ticket->vehicle_plate_number,
                'vehicle_owner_name' => $ticket->vehicle_owner_name,
                'sla_target_at' => $ticket->sla_target_at?->toIso8601String(),
                'resolved_at' => $ticket->resolved_at?->toIso8601String(),
                'resolution_notes' => $ticket->resolution_notes,
                'is_overdue' => $ticket->sla_target_at && $ticket->sla_target_at->isPast() && ! in_array($ticket->status, ['resolved', 'closed', 'cancelled'], true),
                'created_at' => $ticket->created_at->locale('id')->isoFormat('D MMMM YYYY, HH:mm'),
                'complainant' => $ticket->complainant,
                'category' => $ticket->category,
                'office' => $ticket->office,
                'creator' => $ticket->creator,
                'tasks' => $ticket->tasks->map(fn ($task) => [
                    'id' => $task->id,
                    'title' => $task->title,
                    'instructions' => $task->instructions,
                    'status' => $task->status,
                    'due_at' => $task->due_at?->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
                    'organization' => $task->organization,
                    'assignee' => $task->assignee,
                    'created_at' => $task->created_at->locale('id')->diffForHumans(),
                ]),
                'events' => $ticket->events->sortByDesc('created_at')->values()->map(fn ($evt) => [
                    'id' => $evt->id,
                    'event_type' => $evt->event_type,
                    'from_status' => $evt->from_status,
                    'to_status' => $evt->to_status,
                    'title' => $evt->title,
                    'notes' => $evt->notes,
                    'actor_name' => $evt->actorUser?->name ?? 'Sistem',
                    'created_at' => $evt->created_at->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
                    'time_ago' => $evt->created_at->locale('id')->diffForHumans(),
                ]),
                'comments' => $ticket->comments->sortBy('created_at')->values()->map(fn ($com) => [
                    'id' => $com->id,
                    'type' => strtolower((string) $com->visibility) === 'public' ? 'customer' : 'internal',
                    'body' => $com->body,
                    'author_name' => $com->authorUser?->name ?? 'Sistem',
                    'created_at' => $com->created_at->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
                ]),
            ],
            'organizations' => $organizations,
        ]);
    }

    /**
     * Ambil penugasan aktif dari sesi atau primary user.
     */
    protected function getActiveAssignment(Request $request, User $user): ?Assignment
    {
        $activeAssignmentId = $request->session()->get('active_assignment_id');
        if ($activeAssignmentId) {
            return Assignment::active()
                ->where('assignments.id', $activeAssignmentId)
                ->first();
        }

        return $user->assignments()
            ->active()
            ->where('is_primary', true)
            ->first()
            ?? $user->assignments()->active()->first();
    }
}
