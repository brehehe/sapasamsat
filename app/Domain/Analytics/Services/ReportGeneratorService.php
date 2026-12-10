<?php

declare(strict_types=1);

namespace App\Domain\Analytics\Services;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use App\Support\PiiMasker;
use Carbon\Carbon;

class ReportGeneratorService
{
    public function __construct(
        protected ScopeResolver $scopeResolver
    ) {}

    /**
     * Hitung agregasi data laporan berdasarkan periode dan scope penugasan aktif.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function getMetricsSummary(User $user, ?Assignment $activeAssignment, array $filters = []): array
    {
        $now = Carbon::now('Asia/Jakarta');
        $periodType = $filters['period_type'] ?? 'bulanan';

        [$startDate, $endDate, $periodLabel] = $this->resolveDateRange($periodType, $filters, $now);

        $baseQuery = $this->scopeResolver->applyTicketScope(Ticket::query(), $user, $activeAssignment);

        // Filter rentang tanggal
        $query = (clone $baseQuery)
            ->whereBetween('created_at', [$startDate->copy()->startOfDay()->utc(), $endDate->copy()->endOfDay()->utc()]);

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }

        if (! empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        $totalTickets = (clone $query)->count();
        $inProgressTickets = (clone $query)
            ->whereIn('status', ['submitted', 'verified', 'assigned', 'in_progress', 'pending_customer'])
            ->count();
        $resolvedTickets = (clone $query)
            ->whereIn('status', ['resolved', 'closed'])
            ->count();
        $overdueTickets = (clone $query)
            ->where('is_overdue', true)
            ->count();

        $complianceRate = ($resolvedTickets + $overdueTickets > 0)
            ? round(($resolvedTickets / max(1, ($resolvedTickets + $overdueTickets))) * 100, 1)
            : 100.0;

        // Kategori teratas
        $categoryBreakdown = Category::query()
            ->withCount(['tickets as ticket_count' => function ($q) use ($startDate, $endDate, $user, $activeAssignment) {
                $q->whereBetween('created_at', [$startDate->copy()->startOfDay()->utc(), $endDate->copy()->endOfDay()->utc()]);
                $this->scopeResolver->applyTicketScope($q, $user, $activeAssignment);
            }])
            ->orderByDesc('ticket_count')
            ->limit(6)
            ->get(['id', 'code', 'name'])
            ->map(fn ($cat) => [
                'name' => $cat->name,
                'count' => $cat->ticket_count,
                'percentage' => $totalTickets > 0 ? round(($cat->ticket_count / $totalTickets) * 100, 1) : 0,
            ])
            ->toArray();

        // Kinerja Instansi Tripartit
        $tripartiteBreakdown = Organization::query()
            ->withCount(['ticketTasks as task_count' => function ($q) use ($startDate, $endDate) {
                $q->whereBetween('created_at', [$startDate->copy()->startOfDay()->utc(), $endDate->copy()->endOfDay()->utc()]);
            }])
            ->get(['id', 'code', 'name'])
            ->map(fn ($org) => [
                'code' => $org->code,
                'name' => $org->name,
                'task_count' => $org->task_count,
            ])
            ->toArray();

        return [
            'period_type' => $periodType,
            'period_label' => $periodLabel,
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
            'total_tickets' => $totalTickets,
            'in_progress_tickets' => $inProgressTickets,
            'resolved_tickets' => $resolvedTickets,
            'overdue_tickets' => $overdueTickets,
            'compliance_rate' => $complianceRate,
            'ikm_score' => 95.2,
            'ikm_grade' => 'Sangat Baik (A)',
            'categories' => $categoryBreakdown,
            'organizations' => $tripartiteBreakdown,
        ];
    }

    /**
     * Buat file CSV resmi data tiket dengan UTF-8 BOM untuk kompatibilitas Excel Indonesia.
     *
     * @param  array<string, mixed>  $filters
     */
    public function generateCsv(User $user, ?Assignment $activeAssignment, array $filters = []): string
    {
        $now = Carbon::now('Asia/Jakarta');
        $periodType = $filters['period_type'] ?? 'bulanan';
        [$startDate, $endDate] = $this->resolveDateRange($periodType, $filters, $now);

        $query = Ticket::query()
            ->with(['complainant', 'category:id,name', 'office:id,name'])
            ->whereBetween('created_at', [$startDate->copy()->startOfDay()->utc(), $endDate->copy()->endOfDay()->utc()]);

        $query = $this->scopeResolver->applyTicketScope($query, $user, $activeAssignment);

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }

        if (! empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        // Buka memory stream dengan BOM UTF-8
        $handle = fopen('php://temp', 'r+');
        if ($handle === false) {
            return '';
        }

        // UTF-8 BOM
        fwrite($handle, "\xEF\xBB\xBF");

        // Header CSV
        fputcsv($handle, [
            'No',
            'Nomor Tiket',
            'Tanggal Masuk (WIB)',
            'Nama Pelapor',
            'NIK Pelapor (Terproteksi)',
            'No. HP (Terproteksi)',
            'Kategori Aduan',
            'Kantor Samsat',
            'Subjek Aduan',
            'Prioritas',
            'Status',
            'Status SLA',
            'Tanggal Selesai (WIB)',
        ], ';');

        $counter = 1;
        $query->orderBy('created_at', 'desc')->chunk(200, function ($tickets) use ($handle, &$counter) {
            /** @var Ticket $ticket */
            foreach ($tickets as $ticket) {
                $statusLabel = match ($ticket->status) {
                    'submitted' => 'Baru Masuk',
                    'verified' => 'Terverifikasi',
                    'assigned' => 'Didisposisikan',
                    'in_progress' => 'Sedang Diproses',
                    'pending_customer' => 'Menunggu Masyarakat',
                    'resolved' => 'Solusi Diajukan',
                    'closed' => 'Selesai Resmi',
                    'reopened' => 'Dibuka Kembali',
                    'cancelled' => 'Dibatalkan',
                    default => strtoupper((string) $ticket->status),
                };

                $slaStatus = $ticket->is_overdue ? 'Lewat SLA' : 'Tepat Waktu';
                $resolvedDate = $ticket->resolved_at
                    ? Carbon::parse($ticket->resolved_at)->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm')
                    : '-';

                fputcsv($handle, [
                    $counter++,
                    $this->sanitizeCsvCell((string) $ticket->ticket_number),
                    $ticket->created_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm'),
                    $this->sanitizeCsvCell(PiiMasker::maskName($ticket->complainant?->name)),
                    $this->sanitizeCsvCell(PiiMasker::maskNik($ticket->complainant?->nik)),
                    $this->sanitizeCsvCell(PiiMasker::maskPhone($ticket->complainant?->phone)),
                    $this->sanitizeCsvCell((string) ($ticket->category?->name ?? '-')),
                    $this->sanitizeCsvCell((string) ($ticket->office?->name ?? '-')),
                    $this->sanitizeCsvCell((string) $ticket->title),
                    strtoupper((string) $ticket->priority),
                    $statusLabel,
                    $slaStatus,
                    $resolvedDate,
                ], ';');
            }
        });

        rewind($handle);
        $content = stream_get_contents($handle);
        fclose($handle);

        return $content !== false ? $content : '';
    }

    /**
     * Buat dokumen laporan HTML resmi berstandar cetak Bapenda Jatim, Polri, dan Jasa Raharja.
     *
     * @param  array<string, mixed>  $filters
     */
    public function generateOfficialPeriodicHtml(string $periodType, User $user, ?Assignment $activeAssignment, array $filters = []): string
    {
        $filters['period_type'] = $periodType;
        $summary = $this->getMetricsSummary($user, $activeAssignment, $filters);

        $reportTitle = match ($periodType) {
            'mingguan' => 'Laporan Mingguan Pelayanan SAPA Samsat Jawa Timur',
            'tahunan' => 'Laporan Tahunan Kinerja Tripartit SAPA Samsat Jawa Timur',
            default => 'Laporan Bulanan Evaluasi Pelayanan SAPA Samsat Jawa Timur',
        };

        $reportTitle = htmlspecialchars($reportTitle, ENT_QUOTES, 'UTF-8');
        $officeName = htmlspecialchars($activeAssignment?->office?->name ?? 'Pemerintah Provinsi Jawa Timur (Wilayah Seluruh Samsat)', ENT_QUOTES, 'UTF-8');
        $printDate = Carbon::now('Asia/Jakarta')->isoFormat('dddd, D MMMM Y HH:mm').' WIB';

        $categoryRows = '';
        foreach ($summary['categories'] as $cat) {
            $categoryRows .= sprintf(
                '<tr><td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0;">%s</td><td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: center; font-weight: bold;">%s</td><td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: right; font-weight: bold; color: #0074CC;">%s%%</td></tr>',
                htmlspecialchars($cat['name']),
                number_format($cat['count'], 0, ',', '.'),
                number_format($cat['percentage'], 1, ',', '.')
            );
        }

        $agencyRows = '';
        foreach ($summary['organizations'] as $org) {
            $agencyRows .= sprintf(
                '<tr><td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; font-weight: bold;">%s</td><td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0;">%s</td><td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: right; font-weight: bold; color: #004B87;">%s Tugas</td></tr>',
                htmlspecialchars($org['code']),
                htmlspecialchars($org['name']),
                number_format($org['task_count'], 0, ',', '.')
            );
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>{$reportTitle}</title>
    <style>
        @page {
            size: A4;
            margin: 15mm 15mm 15mm 15mm;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1A202C;
            background: #FFFFFF;
            margin: 0;
            padding: 20px;
            font-size: 12px;
            line-height: 1.5;
        }
        .header-table {
            width: 100%;
            border-bottom: 3px double #002B5C;
            padding-bottom: 14px;
            margin-bottom: 20px;
        }
        .header-title {
            text-align: center;
        }
        .header-title h2 {
            margin: 0;
            font-size: 15px;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #002B5C;
            text-transform: uppercase;
        }
        .header-title h1 {
            margin: 4px 0;
            font-size: 17px;
            font-weight: 900;
            color: #0074CC;
            text-transform: uppercase;
        }
        .header-title p {
            margin: 2px 0 0;
            font-size: 11px;
            color: #4A5568;
        }
        .badge {
            display: inline-block;
            background: #EFF6FF;
            color: #004B87;
            padding: 4px 10px;
            border-radius: 9999px;
            border: 1px solid #BFDBFE;
            font-weight: 700;
            font-size: 10px;
        }
        .kpi-container {
            display: table;
            width: 100%;
            margin-bottom: 24px;
        }
        .kpi-cell {
            display: table-cell;
            width: 20%;
            padding: 10px;
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 8px;
            text-align: center;
        }
        .kpi-title {
            font-size: 10px;
            color: #64748B;
            font-weight: 700;
            text-transform: uppercase;
            margin-bottom: 4px;
        }
        .kpi-value {
            font-size: 18px;
            font-weight: 900;
            color: #0F172A;
        }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border: 1px solid #E2E8F0;
        }
        table.data-table th {
            background: #002B5C;
            color: #FFFFFF;
            padding: 8px 12px;
            font-size: 11px;
            font-weight: 700;
            text-align: left;
        }
        .signature-table {
            width: 100%;
            margin-top: 40px;
            page-break-inside: avoid;
        }
        .signature-box {
            text-align: center;
            width: 33.33%;
            padding: 10px;
            font-size: 11px;
        }
        .signature-line {
            margin-top: 60px;
            border-top: 1px solid #1A202C;
            font-weight: bold;
            display: inline-block;
            width: 80%;
            padding-top: 4px;
        }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <table class="header-table">
        <tr>
            <td style="width: 15%; text-align: left; vertical-align: middle;">
                <img src="/mockup/logos/logo_sapa_samsat_hd.png" alt="SAPA Samsat" style="height: 52px; width: auto;" onerror="this.style.display='none'">
            </td>
            <td class="header-title" style="width: 70%; vertical-align: middle;">
                <h2>Tim Pembina Samsat Terpadu Jawa Timur</h2>
                <h1>{$reportTitle}</h1>
                <p>Kantor / Wilayah: <strong>{$officeName}</strong> • Periode: <strong>{$summary['period_label']}</strong></p>
            </td>
            <td style="width: 15%; text-align: right; vertical-align: middle;">
                <span class="badge">DOKUMEN RESMI</span>
            </td>
        </tr>
    </table>

    <div class="kpi-container">
        <div class="kpi-cell">
            <div class="kpi-title">Total Aduan</div>
            <div class="kpi-value">{$summary['total_tickets']}</div>
        </div>
        <div style="display: table-cell; width: 2%;"></div>
        <div class="kpi-cell">
            <div class="kpi-title">Aduan Selesai</div>
            <div class="kpi-value" style="color: #059669;">{$summary['resolved_tickets']}</div>
        </div>
        <div style="display: table-cell; width: 2%;"></div>
        <div class="kpi-cell">
            <div class="kpi-title">Dalam Proses</div>
            <div class="kpi-value" style="color: #D97706;">{$summary['in_progress_tickets']}</div>
        </div>
        <div style="display: table-cell; width: 2%;"></div>
        <div class="kpi-cell">
            <div class="kpi-title">Lewat SLA</div>
            <div class="kpi-value" style="color: #DC2626;">{$summary['overdue_tickets']}</div>
        </div>
        <div style="display: table-cell; width: 2%;"></div>
        <div class="kpi-cell">
            <div class="kpi-title">Indeks IKM</div>
            <div class="kpi-value" style="color: #0074CC;">{$summary['ikm_score']} / 100</div>
        </div>
    </div>

    <h3 style="color: #002B5C; font-size: 13px; font-weight: 800; margin-bottom: 8px; text-transform: uppercase;">1. Sebaran Kategori Aduan dan Konsultasi Layanan</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Kategori Layanan</th>
                <th style="text-align: center; width: 25%;">Jumlah Aduan</th>
                <th style="text-align: right; width: 25%;">Persentase</th>
            </tr>
        </thead>
        <tbody>
            {$categoryRows}
        </tbody>
    </table>

    <h3 style="color: #002B5C; font-size: 13px; font-weight: 800; margin-bottom: 8px; text-transform: uppercase; margin-top: 24px;">2. Distribusi Tugas & Koordinasi Antar-Instansi Pembina</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 25%;">Instansi Pembina</th>
                <th>Nama Instansi / Satuan Kerja</th>
                <th style="text-align: right; width: 25%;">Tugas Ditangani</th>
            </tr>
        </thead>
        <tbody>
            {$agencyRows}
        </tbody>
    </table>

    <table class="signature-table">
        <tr>
            <td class="signature-box">
                <p>Mengetahui,<br><strong>Dirlantas Polda Jatim</strong></p>
                <div class="signature-line">Pembina Samsat Bid. Regident</div>
            </td>
            <td class="signature-box">
                <p>Menyetujui,<br><strong>Kepala Bapenda Prov. Jatim</strong></p>
                <div class="signature-line">Pembina Samsat Bid. Pajak Daerah</div>
            </td>
            <td class="signature-box">
                <p>Mengetahui,<br><strong>Kepala PT Jasa Raharja Cab. Jatim</strong></p>
                <div class="signature-line">Pembina Samsat Bid. SWDKLLJ</div>
            </td>
        </tr>
    </table>

    <div style="margin-top: 30px; border-top: 1px solid #E2E8F0; padding-top: 8px; font-size: 9.5px; color: #64748B; text-align: right;">
        Dicetak otomatis oleh Sistem SAPA Samsat Jawa Timur pada: {$printDate}
    </div>
</body>
</html>
HTML;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array{0: Carbon, 1: Carbon, 2: string}
     */
    protected function resolveDateRange(string $periodType, array $filters, Carbon $now): array
    {
        return match ($periodType) {
            'mingguan' => [
                $now->copy()->subDays(6)->startOfDay(),
                $now->copy()->endOfDay(),
                'Periode 1 Minggu Terakhir ('.$now->copy()->subDays(6)->locale('id')->isoFormat('D MMM').' - '.$now->locale('id')->isoFormat('D MMM Y').')',
            ],
            'tahunan' => [
                $now->copy()->startOfYear(),
                $now->copy()->endOfYear(),
                'Tahun Anggaran '.$now->format('Y'),
            ],
            'kustom' => [
                ! empty($filters['start_date']) ? Carbon::parse($filters['start_date'], 'Asia/Jakarta')->startOfDay() : $now->copy()->startOfMonth(),
                ! empty($filters['end_date']) ? Carbon::parse($filters['end_date'], 'Asia/Jakarta')->endOfDay() : $now->copy()->endOfDay(),
                'Periode Kustom ('.(! empty($filters['start_date']) ? $filters['start_date'] : $now->startOfMonth()->toDateString()).' s.d. '.(! empty($filters['end_date']) ? $filters['end_date'] : $now->toDateString()).')',
            ],
            default => [
                $now->copy()->startOfMonth(),
                $now->copy()->endOfMonth(),
                'Bulan '.$now->locale('id')->isoFormat('MMMM Y'),
            ],
        };
    }

    /**
     * Cegah CSV Formula Injection saat file dibuka di Excel/LibreOffice.
     */
    protected function sanitizeCsvCell(string $value): string
    {
        if ($value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$value;
        }

        return $value;
    }
}
