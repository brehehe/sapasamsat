<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Domain\Analytics\Services\ReportGeneratorService;
use App\Models\Assignment;
use App\Models\ReportJob;
use App\Models\User;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class GenerateReportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public ReportJob $reportJob
    ) {}

    public function handle(ReportGeneratorService $generatorService): void
    {
        $this->reportJob->update(['status' => 'PROCESSING']);

        try {
            /** @var User|null $requester */
            $requester = User::find($this->reportJob->requested_by);
            if (! $requester) {
                throw new Exception('User pemohon laporan tidak ditemukan.');
            }

            $scopeSnapshot = $this->reportJob->scope_snapshot ?? [];
            $activeAssignmentId = $scopeSnapshot['assignment_id'] ?? null;
            $activeAssignment = $activeAssignmentId ? Assignment::find($activeAssignmentId) : null;

            $filters = $this->reportJob->filters ?? [];
            $format = strtoupper((string) ($this->reportJob->format ?? 'CSV'));

            if ($format === 'PDF' || $format === 'HTML') {
                $periodType = $filters['period_type'] ?? 'bulanan';
                $content = $generatorService->generateOfficialPeriodicHtml($periodType, $requester, $activeAssignment, $filters);
                $extension = 'html';
            } else {
                $content = $generatorService->generateCsv($requester, $activeAssignment, $filters);
                $extension = 'csv';
            }

            $fileName = 'reports/'.$this->reportJob->id.'.'.$extension;
            Storage::disk('local')->put($fileName, $content);

            $this->reportJob->update([
                'status' => 'READY',
                'object_key' => $fileName,
                'expires_at' => now()->addDays(7),
            ]);
        } catch (Exception $e) {
            Log::error('Gagal memproses job ekspor laporan: '.$e->getMessage(), [
                'report_job_id' => $this->reportJob->id,
                'trace' => $e->getTraceAsString(),
            ]);

            $this->reportJob->update(['status' => 'FAILED']);
        }
    }
}
