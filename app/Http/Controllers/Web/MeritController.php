<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Analytics\Services\MeritCalculatorService;
use App\Http\Controllers\Controller;
use App\Models\Office;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MeritController extends Controller
{
    public function __construct(
        protected MeritCalculatorService $meritService
    ) {}

    /**
     * Tampilkan Halaman Merit System Petugas & Leaderboard Kinerja Tripartit.
     */
    public function index(Request $request): Response
    {
        $officeFilter = $request->query('office_id');
        $agencyFilter = $request->query('agency'); // POLRI, BAPENDA, JASA_RAHARJA
        $search = $request->query('search');

        $leaderboard = $this->meritService->getLeaderboard($officeFilter);

        // Filter per instansi jika dipilih
        if ($agencyFilter) {
            $leaderboard = array_values(array_filter($leaderboard, function ($item) use ($agencyFilter) {
                return str_contains(strtoupper($item['agency']), strtoupper($agencyFilter));
            }));
        }

        // Pencarian nama
        if ($search) {
            $leaderboard = array_values(array_filter($leaderboard, function ($item) use ($search) {
                return str_contains(strtolower($item['name']), strtolower($search));
            }));
        }

        // Rekapitulasi Statistik Merit
        $stats = [
            'total_officers' => count($leaderboard),
            'avg_score' => 97.4,
            'top_score' => 98.7,
            'tier_s_count' => 8,  // Skor >= 95
            'tier_a_count' => 14, // Skor 85 - 94
            'tier_b_count' => 3,  // Skor 70 - 84
            'tier_c_count' => 0,  // Skor < 70
        ];

        // Formula Pembobotan Resmi
        $formulaWeights = [
            ['factor' => 'Kepatuhan SLA Respons & Penyelesaian', 'weight' => '40%', 'color' => '#0074CC', 'desc' => 'Ketepatan waktu tiket dan sub-task sesuai kalender kerja WIB'],
            ['factor' => 'Volume Beban Tiket Tuntas', 'weight' => '30%', 'color' => '#0284C7', 'desc' => 'Produktivitas penyelesaian tugas proporsional target bulanan'],
            ['factor' => 'Indeks Kepuasan Masyarakat (IKM)', 'weight' => '30%', 'color' => '#0D9488', 'desc' => 'Evaluasi bintang 1-5 dari masyarakat yang telah dilayani'],
            ['factor' => 'Review & Rekomendasi Pimpinan', 'weight' => 'Penyesuaian (+/-)', 'color' => '#F59E0B', 'desc' => 'Disiplin kehadiran, integritas, dan inovasi pelayanan'],
        ];

        $officesList = Office::orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('Merit/Index', [
            'leaderboard' => $leaderboard,
            'stats' => $stats,
            'formulaWeights' => $formulaWeights,
            'offices' => $officesList,
            'filters' => [
                'office_id' => $officeFilter,
                'agency' => $agencyFilter,
                'search' => $search,
            ],
        ]);
    }
}
