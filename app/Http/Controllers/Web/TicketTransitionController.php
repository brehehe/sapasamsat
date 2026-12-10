<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Domain\Workflow\Actions\TransitionTicketAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ticketing\TransitionTicketRequest;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Throwable;

class TicketTransitionController extends Controller
{
    public function __construct(
        protected TransitionTicketAction $transitionAction,
        protected ScopeResolver $scopeResolver
    ) {}

    /**
     * Jalankan transisi status tiket dengan validasi state machine.
     */
    public function update(TransitionTicketRequest $request, string $id): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();

        $activeAssignment = $this->scopeResolver->getActiveAssignment(
            $user,
            $request->session()->get('active_assignment_id')
        );

        $ticket = $this->scopeResolver
            ->applyTicketScope(Ticket::query(), $user, $activeAssignment)
            ->findOrFail($id);

        $data = $request->validated();
        $targetStatus = strtoupper($data['target_status'] ?? $data['to_status'] ?? 'IN_PROGRESS');
        $notes = $data['notes'] ?? $data['reason'] ?? null;
        $resolution = $data['resolution_notes'] ?? $data['resolution_summary'] ?? null;

        try {
            $this->transitionAction->execute(
                ticket: $ticket,
                targetStatus: $targetStatus,
                actor: $user,
                actorAssignment: $activeAssignment,
                notes: $notes,
                reasonCode: $data['reason_code'] ?? null,
                resolutionNotes: $resolution,
                expectedVersion: isset($data['version']) ? (int) $data['version'] : null
            );

            return back()->with('toast', [
                'type' => 'success',
                'title' => 'Status Tiket Diperbarui',
                'message' => 'Status tiket berhasil diubah menjadi '.$targetStatus.'.',
            ]);
        } catch (Throwable $e) {
            return back()->with('toast', [
                'type' => 'error',
                'title' => 'Transisi Gagal',
                'message' => $e->getMessage(),
            ]);
        }
    }
}
