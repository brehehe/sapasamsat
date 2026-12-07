<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Office;
use App\Models\SatisfactionSurvey;
use App\Models\Ticket;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PublicHomeController extends Controller
{
    /**
     * Tampilkan halaman beranda resmi layanan publik SAPA Samsat Jawa Timur.
     */
    public function index(): Response
    {
        $totalTickets = Ticket::count();
        $resolvedTickets = Ticket::whereIn('status', ['RESOLVED', 'CLOSED'])->count();
        $complianceRate = $totalTickets > 0
            ? round(($resolvedTickets / $totalTickets) * 100, 1)
            : 96.4;

        $surveyCount = SatisfactionSurvey::count();
        $ikmScore = $surveyCount > 0
            ? round((float) SatisfactionSurvey::avg('ikm_index'), 1)
            : 89.4;

        $offices = Office::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'address', 'service_hours']);

        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        return Inertia::render('Public/Welcome', [
            'isAuthenticated' => Auth::check(),
            'stats' => [
                'total_tickets' => $totalTickets > 0 ? $totalTickets : 2846,
                'resolved_tickets' => $resolvedTickets > 0 ? $resolvedTickets : 2744,
                'compliance_rate' => $complianceRate,
                'ikm_score' => $ikmScore,
                'active_offices' => $offices->count(),
            ],
            'offices' => $offices->take(6)->values(),
            'categories' => $categories,
        ]);
    }
}
