<?php

declare(strict_types=1);

namespace App\Domain\Sla;

use App\Models\SlaCycle;
use App\Models\SlaPause;
use App\Models\SlaPolicy;
use App\Models\Ticket;
use Carbon\Carbon;

class SlaCycleManager
{
    public function __construct(
        protected BusinessCalendarCalculator $calculator
    ) {}

    /**
     * Inisialisasi siklus SLA baru saat tiket dibuka atau dibuka kembali.
     */
    public function startCycle(Ticket $ticket, int $cycleNo = 1): SlaCycle
    {
        $policy = $this->resolvePolicy($ticket);
        $calendar = $policy?->calendar ?? $this->calculator->getDefaultCalendar();

        $startedAt = $ticket->opened_at ?? Carbon::now();
        $responseMinutes = $policy?->response_target_minutes ?? 60; // default 1 jam kerja
        $resolutionMinutes = $policy?->resolution_target_minutes ?? 1440; // default 24 jam kerja

        $responseDue = $this->calculator->calculateDueAt($startedAt, $responseMinutes, $calendar);
        $resolutionDue = $this->calculator->calculateDueAt($startedAt, $resolutionMinutes, $calendar);

        return SlaCycle::create([
            'ticket_id' => $ticket->id,
            'sla_policy_id' => $policy?->id,
            'policy_version' => $policy?->version ?? 1,
            'cycle_no' => $cycleNo,
            'started_at' => $startedAt,
            'response_due_at' => $responseDue,
            'resolution_due_at' => $resolutionDue,
            'paused_total_seconds' => 0,
        ]);
    }

    /**
     * Catat waktu respons pertama petugas pada tiket & siklus SLA.
     */
    public function recordFirstResponse(Ticket $ticket): void
    {
        $cycle = $this->getActiveCycle($ticket);
        $now = Carbon::now();

        if ($cycle && ! $cycle->first_response_at) {
            $cycle->update(['first_response_at' => $now]);
        }

        if (! $ticket->first_responded_at) {
            $ticket->update(['first_responded_at' => $now]);
        }
    }

    /**
     * Jeda penghitungan waktu SLA saat tiket memasuki status PENDING.
     */
    public function pauseSla(Ticket $ticket, string $reason, ?string $approvedBy = null): ?SlaPause
    {
        $cycle = $this->getActiveCycle($ticket);
        if (! $cycle) {
            return null;
        }

        $activePause = $cycle->pauses()->whereNull('ended_at')->first();
        if ($activePause) {
            return $activePause;
        }

        return $cycle->pauses()->create([
            'started_at' => Carbon::now(),
            'reason' => $reason,
            'approved_by' => $approvedBy,
        ]);
    }

    /**
     * Lanjutkan kembali penghitungan SLA saat tiket beralih dari PENDING ke IN_PROGRESS.
     */
    public function resumeSla(Ticket $ticket): void
    {
        $cycle = $this->getActiveCycle($ticket);
        if (! $cycle) {
            return;
        }

        /** @var SlaPause|null $pause */
        $pause = $cycle->pauses()->whereNull('ended_at')->latest('started_at')->first();
        if (! $pause) {
            return;
        }

        $now = Carbon::now();
        $pause->update(['ended_at' => $now]);

        $pauseSeconds = abs((int) $now->diffInSeconds($pause->started_at));
        $newPausedTotal = $cycle->paused_total_seconds + $pauseSeconds;

        // Geser resolution_due_at sebesar durasi jeda
        $calendar = $cycle->policy?->calendar ?? $this->calculator->getDefaultCalendar();
        $pausedMinutes = (int) ceil($pauseSeconds / 60);

        if ($cycle->resolution_due_at && $pausedMinutes > 0) {
            $newResolutionDue = $this->calculator->calculateDueAt($cycle->resolution_due_at, $pausedMinutes, $calendar);
            $cycle->update([
                'paused_total_seconds' => $newPausedTotal,
                'resolution_due_at' => $newResolutionDue,
            ]);
        } else {
            $cycle->update(['paused_total_seconds' => $newPausedTotal]);
        }
    }

    /**
     * Akhiri siklus SLA saat tiket RESOLVED atau CLOSED.
     */
    public function closeCycle(Ticket $ticket): void
    {
        $cycle = $this->getActiveCycle($ticket);
        if (! $cycle) {
            return;
        }

        // Tutup jeda jika masih menggantung
        $cycle->pauses()->whereNull('ended_at')->update(['ended_at' => Carbon::now()]);

        $cycle->update(['ended_at' => Carbon::now()]);
    }

    public function getActiveCycle(Ticket $ticket): ?SlaCycle
    {
        return $ticket->cycles()
            ->whereNull('ended_at')
            ->latest('started_at')
            ->first();
    }

    protected function resolvePolicy(Ticket $ticket): ?SlaPolicy
    {
        // 1. Kebijakan spesifik kategori & prioritas
        $policy = SlaPolicy::query()
            ->where('is_active', true)
            ->where('category_id', $ticket->category_id)
            ->where('priority', $ticket->priority)
            ->latest('version')
            ->first();

        if ($policy) {
            return $policy;
        }

        // 2. Kebijakan kategori umum
        $policy = SlaPolicy::query()
            ->where('is_active', true)
            ->where('category_id', $ticket->category_id)
            ->whereNull('priority')
            ->latest('version')
            ->first();

        if ($policy) {
            return $policy;
        }

        // 3. Kebijakan global standar
        return SlaPolicy::query()
            ->where('is_active', true)
            ->whereNull('category_id')
            ->latest('version')
            ->first();
    }
}
