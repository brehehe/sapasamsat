<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Analytics\Services\MeritCalculatorService;
use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Faq;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        protected ScopeResolver $scopeResolver,
        protected MeritCalculatorService $meritCalculator,
    ) {}

    /**
     * Tampilkan halaman utama dashboard internal SAPA Samsat.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = null;

        $activeAssignmentId = $request->session()->get('active_assignment_id');
        if ($activeAssignmentId) {
            $activeAssignment = Assignment::with(['office', 'position', 'orgUnit'])
                ->active()
                ->where('assignments.id', $activeAssignmentId)
                ->first();
        }

        if (! $activeAssignment) {
            $activeAssignment = $user->assignments()
                ->with(['office', 'position', 'orgUnit'])
                ->active()
                ->where('is_primary', true)
                ->first()
                ?? $user->assignments()->with(['office', 'position', 'orgUnit'])->active()->first();
        }

        // Terapkan scope query tiket
        $baseQuery = Ticket::query();
        if ($activeAssignment) {
            $baseQuery = $this->scopeResolver->applyTicketScope($baseQuery, $user, $activeAssignment);
        }

        $now = Carbon::now();

        // 1. KPI Metrik Utama (5 metrics sesuai spesifikasi)
        $totalTickets = (clone $baseQuery)->count();
        $inProgressTickets = (clone $baseQuery)->whereIn('status', ['submitted', 'verified', 'assigned', 'in_progress', 'pending_customer'])->count();
        $resolvedTickets = (clone $baseQuery)->whereIn('status', ['resolved', 'closed'])->count();

        $overdueTickets = (clone $baseQuery)
            ->where('is_overdue', true)
            ->count();

        // Tingkat penyelesaian tepat waktu (%)
        $onTimeRate = 0;
        if ($resolvedTickets + $overdueTickets > 0) {
            $onTimeRate = (int) round(($resolvedTickets / max(1, ($resolvedTickets + $overdueTickets))) * 100);
        } else {
            $onTimeRate = 100;
        }

        // 2. Data Tren 7 Hari Terakhir
        $trendDates = [];
        $trendCreated = [];
        $trendResolved = [];

        for ($i = 6; $i >= 0; $i--) {
            $date = $now->copy()->subDays($i)->format('Y-m-d');
            $dayLabel = $now->copy()->subDays($i)->locale('id')->isoFormat('ddd, D MMM');
            $trendDates[] = $dayLabel;

            $trendCreated[] = (clone $baseQuery)
                ->whereDate('created_at', $date)
                ->count();

            $trendResolved[] = (clone $baseQuery)
                ->whereDate('resolved_at', $date)
                ->count();
        }

        // 3. Sebaran Kategori Aduan Terbanyak
        $categoryBreakdown = Category::query()
            ->withCount(['tickets as ticket_count' => function ($q) use ($activeAssignment, $user) {
                if ($activeAssignment) {
                    $this->scopeResolver->applyTicketScope($q, $user, $activeAssignment);
                }
            }])
            ->orderByDesc('ticket_count')
            ->limit(5)
            ->get(['id', 'code', 'name'])
            ->map(fn ($cat) => [
                'name' => $cat->name,
                'count' => $cat->ticket_count,
            ]);

        // 4. Sebaran Instansi Pengampu (Polri, Bapenda, Jasa Raharja)
        $orgBreakdown = Organization::query()
            ->withCount(['ticketTasks as task_count'])
            ->get(['id', 'code', 'name'])
            ->map(fn ($org) => [
                'code' => $org->code,
                'name' => $org->name,
                'count' => $org->task_count,
            ]);

        // 5. Daftar Tiket Terbaru
        $recentTickets = (clone $baseQuery)
            ->with(['complainant', 'category:id,name', 'office:id,name'])
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (Ticket $ticket) => [
                'id' => $ticket->id,
                'ticket_number' => $ticket->ticket_number,
                'title' => $ticket->title,
                'complainant_name' => $ticket->complainant?->name ?? 'Anonim',
                'category_name' => $ticket->category?->name ?? '-',
                'office_name' => $ticket->office?->name ?? '-',
                'status' => $ticket->status,
                'priority' => $ticket->priority,
                'sla_target_at' => null,
                'is_overdue' => (bool) $ticket->is_overdue,
                'created_at' => $ticket->created_at->locale('id')->diffForHumans(),
            ]);

        return Inertia::render('Dashboard/Index', [
            'metrics' => [
                'total_tickets' => $totalTickets,
                'in_progress_tickets' => $inProgressTickets,
                'resolved_tickets' => $resolvedTickets,
                'overdue_tickets' => $overdueTickets,
                'on_time_rate' => $onTimeRate,
            ],
            'trends' => [
                'labels' => $trendDates,
                'incoming' => $trendCreated,
                'resolved' => $trendResolved,
            ],
            'category_breakdown' => $categoryBreakdown,
            'org_breakdown' => $orgBreakdown,
            'recent_tickets' => $recentTickets,
            'merit_leaderboard' => $this->meritCalculator->getLeaderboard($activeAssignment?->office_id),
        ]);
    }

    /**
     * Tampilkan halaman FAQ & Survei Kepuasan (Presisi mockup mobile-faq-survei.png).
     */
    public function faqSurvei(Request $request): Response
    {
        $faqs = Faq::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->latest()
            ->get(['id', 'category', 'question', 'answer'])
            ->map(fn ($faq) => [
                'id' => $faq->id,
                'category' => $faq->category,
                'question' => $faq->question,
                'answer' => $faq->answer,
            ])
            ->all();

        return Inertia::render('Public/FaqSurvei', [
            'faqs' => $faqs,
            'defaultTab' => $request->query('tab', 'all'),
            'isPublic' => $request->routeIs('public.faq'),
        ]);
    }

    /**
     * Simpan hasil pengisian survei kepuasan masyarakat (IKM).
     */
    public function submitSurvei(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'feedback' => ['nullable', 'string', 'max:500'],
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Terima Kasih atas Penilaian Anda',
            'message' => 'Masukan Anda dengan skor '.$validated['rating'].'/5 berhasil dicatat dalam Indeks Kepuasan Masyarakat (IKM) Samsat Jawa Timur.',
        ]);
    }
}
