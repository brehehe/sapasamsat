<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Domain\Sla\BusinessCalendarCalculator;
use App\Models\Assignment;
use App\Models\Escalation;
use App\Models\SlaCycle;
use App\Models\TicketEvent;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class CheckSlaEscalationsCommand extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'sapa:check-sla-escalations';

    /**
     * The console command description.
     */
    protected $description = 'Pindai siklus SLA tiket aktif dan picu eskalasi otomatis (75%, 90%, dan BREACH) secara idempotent.';

    public function __construct(
        protected BusinessCalendarCalculator $calculator
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $now = Carbon::now();
        $this->info("Memulai pemindaian siklus SLA tiket aktif pada {$now->toIso8601String()}...");

        $activeCycles = SlaCycle::query()
            ->with(['ticket', 'policy.calendar'])
            ->whereNull('ended_at')
            ->get();

        $scannedCount = 0;
        $escalatedCount = 0;

        foreach ($activeCycles as $cycle) {
            $ticket = $cycle->ticket;

            // Lewati jika tiket sudah ditutup atau dibatalkan
            if (! $ticket || in_array($ticket->status, ['CLOSED', 'CANCELLED'], true)) {
                $cycle->update(['ended_at' => $now]);

                continue;
            }

            $scannedCount++;
            $calendar = $cycle->policy?->calendar ?? $this->calculator->getDefaultCalendar();

            // 1. Cek Pelanggaran SLA (BREACH: now > resolution_due_at)
            if ($cycle->resolution_due_at && $now->greaterThan($cycle->resolution_due_at)) {
                $ticketUpdates = [];
                if (! $ticket->is_overdue) {
                    $ticketUpdates['is_overdue'] = true;
                }
                if (! $ticket->is_escalated) {
                    $ticketUpdates['is_escalated'] = true;
                }
                if (! empty($ticketUpdates)) {
                    $ticket->update($ticketUpdates);
                }

                if (! $cycle->breach_at) {
                    $cycle->update(['breach_at' => $now]);
                }

                $created = $this->triggerEscalation(
                    cycle: $cycle,
                    level: 3,
                    triggerType: 'BREACH',
                    reason: "Tiket {$ticket->public_number} telah melampaui batas target SLA penyelesaian ({$cycle->resolution_due_at->toIso8601String()}).",
                    now: $now
                );

                if ($created) {
                    $escalatedCount++;
                }

                continue;
            }

            // 2. Cek Ambang Batas 75% & 90% waktu terpakai
            if ($cycle->started_at && $cycle->resolution_due_at) {
                $totalWorkingMinutes = $this->calculator->calculateElapsedWorkingMinutes(
                    $cycle->started_at,
                    $cycle->resolution_due_at,
                    $calendar
                );

                $elapsedWorkingMinutes = $this->calculator->calculateElapsedWorkingMinutes(
                    $cycle->started_at,
                    $now,
                    $calendar
                );

                // Kurangi waktu jeda jika ada
                if ($cycle->paused_total_seconds > 0) {
                    $pausedMinutes = (int) floor($cycle->paused_total_seconds / 60);
                    $elapsedWorkingMinutes = max(0, $elapsedWorkingMinutes - $pausedMinutes);
                }

                if ($totalWorkingMinutes > 0) {
                    $ratio = $elapsedWorkingMinutes / $totalWorkingMinutes;

                    if ($ratio >= 0.90) {
                        $created = $this->triggerEscalation(
                            cycle: $cycle,
                            level: 2,
                            triggerType: 'THRESHOLD_90',
                            reason: "Tiket {$ticket->public_number} telah mencapai 90% waktu SLA kerja. Perlu perhatian segera sebelum jatuh tempo.",
                            now: $now
                        );
                        if ($created) {
                            $escalatedCount++;
                        }
                    } elseif ($ratio >= 0.75) {
                        $created = $this->triggerEscalation(
                            cycle: $cycle,
                            level: 1,
                            triggerType: 'THRESHOLD_75',
                            reason: "Tiket {$ticket->public_number} telah menggunakan 75% waktu SLA kerja. Segera tindak lanjuti penanganan.",
                            now: $now
                        );
                        if ($created) {
                            $escalatedCount++;
                        }
                    }
                }
            }
        }

        $this->info("Pemindaian selesai. {$scannedCount} siklus dipindai, {$escalatedCount} eskalasi baru dipicu.");

        return self::SUCCESS;
    }

    /**
     * Buat eskalasi dengan jaminan idempotensi dedup_key.
     */
    protected function triggerEscalation(
        SlaCycle $cycle,
        int $level,
        string $triggerType,
        string $reason,
        Carbon $now
    ): bool {
        $dedupKey = "{$cycle->id}:{$triggerType}:level_{$level}";

        // Tentukan target penugasan eskalasi (owner tiket atau assignment primer default)
        $targetAssignmentId = $cycle->ticket->owner_assignment_id
            ?? Assignment::query()->where('is_primary', true)->first()?->id
            ?? Assignment::query()->first()?->id;

        if (! $targetAssignmentId) {
            return false;
        }

        // Cek apakah eskalasi untuk siklus & level ini sudah pernah dibuat sebelumnya
        $existing = Escalation::query()->where('dedup_key', $dedupKey)->first();
        if ($existing) {
            return false;
        }

        Escalation::create([
            'id' => (string) Str::uuid(),
            'ticket_id' => $cycle->ticket_id,
            'task_id' => $cycle->task_id,
            'sla_cycle_id' => $cycle->id,
            'level' => $level,
            'trigger_type' => $triggerType,
            'target_assignment_id' => $targetAssignmentId,
            'reason' => $reason,
            'status' => 'OPEN',
            'dedup_key' => $dedupKey,
            'triggered_at' => $now,
        ]);

        // Catat di riwayat event tiket
        TicketEvent::create([
            'ticket_id' => $cycle->ticket_id,
            'actor_user_id' => $cycle->ticket->created_by,
            'event_type' => 'ESCALATION_TRIGGERED',
            'from_status' => $cycle->ticket->status,
            'to_status' => $cycle->ticket->status,
            'visibility' => 'INTERNAL',
            'metadata' => [
                'level' => $level,
                'trigger_type' => $triggerType,
                'reason' => $reason,
                'dedup_key' => $dedupKey,
            ],
            'created_at' => $now,
        ]);

        return true;
    }
}
