<?php

declare(strict_types=1);

namespace App\Domain\Workflow\Actions;

use App\Domain\Sla\SlaCycleManager;
use App\Domain\Ticketing\Services\NotificationService;
use App\Domain\Workflow\TicketStateMachine;
use App\Models\Assignment;
use App\Models\Ticket;
use App\Models\TicketEvent;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class TransitionTicketAction
{
    public function __construct(
        protected TicketStateMachine $stateMachine,
        protected SlaCycleManager $slaManager,
        protected ?NotificationService $notificationService = null,
    ) {
        $this->notificationService ??= app(NotificationService::class);
    }

    public function execute(
        Ticket $ticket,
        string $targetStatus,
        User $actor,
        ?Assignment $actorAssignment = null,
        ?string $notes = null,
        ?string $reasonCode = null,
        ?string $resolutionNotes = null,
        ?int $expectedVersion = null,
    ): Ticket {
        return $this->handle(
            ticket: $ticket,
            actor: $actor,
            toStatus: $targetStatus,
            expectedVersion: $expectedVersion ?? $ticket->version,
            reason: $notes ?? $reasonCode,
            resolutionSummary: $resolutionNotes,
            actorAssignment: $actorAssignment,
        );
    }

    public function handle(
        Ticket $ticket,
        User $actor,
        string $toStatus,
        int $expectedVersion,
        ?string $reason = null,
        ?string $resolutionSummary = null,
        ?Assignment $actorAssignment = null,
    ): Ticket {
        return DB::transaction(function () use ($ticket, $actor, $toStatus, $expectedVersion, $reason, $resolutionSummary, $actorAssignment) {
            // Optimistic lock check
            $currentTicket = Ticket::where('id', $ticket->id)->lockForUpdate()->firstOrFail();

            if ($currentTicket->version !== $expectedVersion) {
                throw new ConflictHttpException(
                    "Tiket {$ticket->public_number} telah diperbarui oleh pengguna lain (versi saat ini: {$currentTicket->version}). Silakan muat ulang halaman."
                );
            }

            $this->stateMachine->validateTransition($currentTicket, $toStatus, $actor);

            $fromStatus = $currentTicket->status;
            $updates = [
                'status' => $toStatus,
                'version' => $currentTicket->version + 1,
            ];

            if ($toStatus === 'IN_PROGRESS') {
                if ($fromStatus === 'PENDING') {
                    $this->slaManager->resumeSla($currentTicket);
                }
                if (! $currentTicket->first_responded_at) {
                    $updates['first_responded_at'] = now();
                    $this->slaManager->recordFirstResponse($currentTicket);
                }
            }

            if ($toStatus === 'PENDING') {
                $this->slaManager->pauseSla($currentTicket, $reason ?? 'Menunggu tanggapan atau kelengkapan berkas');
            }

            if ($toStatus === 'RESOLVED') {
                $updates['resolved_at'] = now();
                if ($resolutionSummary) {
                    $updates['resolution_summary'] = $resolutionSummary;
                }
                $this->slaManager->closeCycle($currentTicket);
            }

            if ($toStatus === 'CLOSED') {
                $updates['closed_at'] = now();
                if ($resolutionSummary) {
                    $updates['resolution_summary'] = $resolutionSummary;
                }
                $this->slaManager->closeCycle($currentTicket);
            }

            if ($toStatus === 'REOPENED') {
                $cycleCount = $currentTicket->cycles()->count();
                $this->slaManager->startCycle($currentTicket, $cycleCount + 1);
            }

            $currentTicket->update($updates);

            if ($toStatus === 'RESOLVED' || $toStatus === 'CLOSED') {
                $this->notificationService?->notifyTicketResolved($currentTicket);
            }

            // Record immutable event
            TicketEvent::create([
                'ticket_id' => $currentTicket->id,
                'actor_user_id' => $actor->id,
                'actor_assignment_snapshot' => $actorAssignment ? [
                    'assignment_id' => $actorAssignment->id,
                    'office_name' => $actorAssignment->office?->name,
                    'org_unit_name' => $actorAssignment->orgUnit?->name,
                    'position_name' => $actorAssignment->position?->name,
                ] : null,
                'event_type' => 'STATUS_CHANGED',
                'from_status' => $fromStatus,
                'to_status' => $toStatus,
                'visibility' => 'INTERNAL',
                'metadata' => [
                    'reason' => $reason,
                    'resolution_summary' => $resolutionSummary,
                ],
                'created_at' => now(),
            ]);

            return $currentTicket;
        });
    }
}
