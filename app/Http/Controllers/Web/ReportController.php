<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Analytics\Services\ReportGeneratorService;
use App\Http\Controllers\Controller;
use App\Jobs\GenerateReportJob;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Organization;
use App\Models\ReportJob;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function __construct(
        protected ReportGeneratorService $reportGenerator
    ) {}

    /**
     * Tampilkan halaman pusat laporan & ekspor data SAPA Samsat.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->resolveActiveAssignment($request, $user);

        $filters = $request->only(['period_type', 'start_date', 'end_date', 'category_id', 'status', 'priority']);
        $metrics = $this->reportGenerator->getMetricsSummary($user, $activeAssignment, $filters);

        $reportJobs = ReportJob::query()
            ->where('requested_by', $user->id)
            ->latest()
            ->paginate(10)
            ->through(fn (ReportJob $job) => [
                'id' => $job->id,
                'format' => $job->format,
                'status' => $job->status,
                'filters' => $job->filters,
                'created_at' => $job->created_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y HH:mm'),
                'expires_at' => $job->expires_at?->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y'),
                'download_url' => $job->status === 'READY' ? route('reports.download', $job->id) : null,
            ]);

        $categories = Category::query()
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        $organizations = Organization::query()
            ->orderBy('code')
            ->get(['id', 'code', 'name']);

        return Inertia::render('Reports/Index', [
            'metrics' => $metrics,
            'filters' => $filters,
            'reportJobs' => $reportJobs,
            'categories' => $categories,
            'organizations' => $organizations,
        ]);
    }

    /**
     * Buat permintaan job ekspor data tiket baru.
     */
    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->resolveActiveAssignment($request, $user);

        $validated = $request->validate([
            'period_type' => ['nullable', 'string', 'in:mingguan,bulanan,tahunan,kustom'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'format' => ['required', 'string', 'in:CSV,XLSX,PDF,HTML'],
            'category_id' => ['nullable', 'uuid', 'exists:categories,id'],
            'status' => ['nullable', 'string'],
            'priority' => ['nullable', 'string'],
        ]);

        $reportJob = ReportJob::create([
            'requested_by' => $user->id,
            'scope_snapshot' => [
                'assignment_id' => $activeAssignment?->id,
                'office_id' => $activeAssignment?->office_id,
                'org_unit_id' => $activeAssignment?->org_unit_id,
            ],
            'filters' => $validated,
            'format' => $validated['format'],
            'status' => 'QUEUED',
        ]);

        // Proses langsung agar hasil segera dapat diunduh pengguna
        GenerateReportJob::dispatchSync($reportJob);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Laporan Siap Diunduh',
            'message' => 'Job ekspor '.$reportJob->format.' berhasil diproses dan dapat langsung diunduh.',
        ]);
    }

    /**
     * Unduh berkas hasil job ekspor yang sudah READY.
     */
    public function downloadJob(ReportJob $reportJob): BinaryFileResponse|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();

        if ($reportJob->requested_by !== $user->id && ! $user->hasRole('super_admin')) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengunduh laporan ini.');
        }

        if ($reportJob->status !== 'READY' || ! $reportJob->object_key || ! Storage::disk('local')->exists($reportJob->object_key)) {
            return redirect()->back()->with('toast', [
                'type' => 'warning',
                'title' => 'Berkas Belum Siap',
                'message' => 'Berkas laporan sedang diproses atau sudah kedaluwarsa.',
            ]);
        }

        $filePath = Storage::disk('local')->path($reportJob->object_key);
        $extension = pathinfo($reportJob->object_key, PATHINFO_EXTENSION);
        $downloadName = 'Laporan_SAPA_Samsat_'.strtoupper($reportJob->format).'_'.$reportJob->created_at->format('Ymd_His').'.'.$extension;

        return response()->download($filePath, $downloadName);
    }

    /**
     * Unduh atau cetak laporan periodik resmi (mingguan, bulanan, tahunan) secara instan.
     */
    public function downloadPeriodic(Request $request, string $type): HttpResponse|BinaryFileResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->resolveActiveAssignment($request, $user);

        if (! in_array($type, ['mingguan', 'bulanan', 'tahunan'], true)) {
            abort(404, 'Jenis laporan periodik tidak dikenali.');
        }

        $format = strtolower((string) $request->query('format', 'html'));

        if ($format === 'csv') {
            $csv = $this->reportGenerator->generateCsv($user, $activeAssignment, ['period_type' => $type]);
            $filename = 'Laporan_'.$type.'_SAPA_Samsat_'.date('Ymd').'.csv';

            return response($csv, 200, [
                'Content-Type' => 'text/csv; charset=UTF-8',
                'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            ]);
        }

        // Tampilan cetak resmi dokumen HTML
        $html = $this->reportGenerator->generateOfficialPeriodicHtml($type, $user, $activeAssignment);

        if ($request->boolean('download')) {
            $filename = 'Laporan_'.$type.'_SAPA_Samsat_'.date('Ymd').'.html';

            return response($html, 200, [
                'Content-Type' => 'text/html; charset=UTF-8',
                'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            ]);
        }

        return response($html, 200, [
            'Content-Type' => 'text/html; charset=UTF-8',
        ]);
    }

    /**
     * Resolusi penugasan aktif dari sesi pengguna.
     */
    protected function resolveActiveAssignment(Request $request, User $user): ?Assignment
    {
        $activeAssignmentId = $request->session()->get('active_assignment_id');
        if ($activeAssignmentId) {
            $assignment = Assignment::with(['office', 'position', 'orgUnit'])
                ->active()
                ->where('assignments.id', $activeAssignmentId)
                ->first();

            if ($assignment) {
                return $assignment;
            }
        }

        return $user->assignments()
            ->with(['office', 'position', 'orgUnit'])
            ->active()
            ->where('is_primary', true)
            ->first()
            ?? $user->assignments()->with(['office', 'position', 'orgUnit'])->active()->first();
    }
}
