<?php

declare(strict_types=1);

namespace App\Domain\Workflow;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class TicketStateMachine
{
    /**
     * Valid transitions map: from_status => [to_status => allowed_roles]
     */
    private const TRANSITIONS = [
        'OPEN' => ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'],
        'ASSIGNED' => ['IN_PROGRESS', 'CANCELLED'],
        'IN_PROGRESS' => ['PENDING', 'RESOLVED', 'CANCELLED'],
        'PENDING' => ['IN_PROGRESS', 'CANCELLED'],
        'RESOLVED' => ['IN_PROGRESS', 'CLOSED'],
        'CLOSED' => ['REOPENED'],
        'REOPENED' => ['IN_PROGRESS', 'CANCELLED'],
        'CANCELLED' => [],
    ];

    public function canTransition(Ticket $ticket, string $toStatus, User $user): bool
    {
        $current = $ticket->status;
        $allowed = self::TRANSITIONS[$current] ?? [];

        if (! in_array($toStatus, $allowed, true)) {
            return false;
        }

        // Special rule: to RESOLVED or CLOSED requires all required sub-tasks to be finished
        if (in_array($toStatus, ['RESOLVED', 'CLOSED'], true)) {
            $hasUnfinishedTasks = $ticket->tasks()
                ->where('is_required', true)
                ->whereNotIn(DB::raw('UPPER(status)'), ['RESOLVED', 'CANCELLED', 'COMPLETED'])
                ->exists();

            if ($hasUnfinishedTasks) {
                return false;
            }
        }

        return true;
    }

    public function validateTransition(Ticket $ticket, string $toStatus, User $user): void
    {
        if (! $this->canTransition($ticket, $toStatus, $user)) {
            throw new InvalidArgumentException(
                "Transisi status tiket {$ticket->public_number} dari {$ticket->status} ke {$toStatus} tidak diizinkan oleh SOP atau masih memiliki sub-task wajib yang belum selesai."
            );
        }
    }
}
