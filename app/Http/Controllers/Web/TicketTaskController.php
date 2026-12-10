<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ticketing\StoreTicketTaskRequest;
use App\Models\OrgUnit;
use App\Models\Ticket;
use App\Models\TicketEvent;
use App\Models\TicketTask;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class TicketTaskController extends Controller
{
    public function __construct(
        protected ScopeResolver $scopeResolver
    ) {}

    /**
     * Tambahkan sub-task instansi (Polri, Bapenda, Jasa Raharja) ke dalam tiket.
     */
    public function store(StoreTicketTaskRequest $request, string $id): RedirectResponse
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

        DB::transaction(function () use ($data, $ticket, $user) {
            $orgId = $data['organization_id'] ?? $data['target_organization_id'];
            $orgUnitId = $data['target_org_unit_id']
                ?? OrgUnit::where('organization_id', $orgId)->first()?->id
                ?? OrgUnit::first()?->id;

            $task = TicketTask::create([
                'ticket_id' => $ticket->id,
                'target_organization_id' => $orgId,
                'target_org_unit_id' => $orgUnitId,
                'subject' => $data['title'] ?? $data['subject'],
                'instruction' => $data['instructions'] ?? $data['instruction'] ?? null,
                'is_required' => $data['is_required'] ?? true,
                'status' => 'PENDING',
            ]);

            TicketEvent::create([
                'ticket_id' => $ticket->id,
                'actor_user_id' => $user->id,
                'event_type' => 'task_created',
                'title' => 'Sub-task Dibuat',
                'notes' => 'Sub-task "'.$task->subject.'" ditugaskan ke unit instansi terkait.',
            ]);
        });

        return back()->with('toast', [
            'type' => 'success',
            'title' => 'Sub-task Dibuat',
            'message' => 'Tugas koordinasi antar-instansi berhasil ditambahkan.',
        ]);
    }

    /**
     * Perbarui status sub-task (misal: in_progress, completed, blocked).
     */
    public function updateStatus(Request $request, string $id, string $taskId): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,in_progress,completed,blocked,cancelled'],
            'completion_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->scopeResolver->getActiveAssignment(
            $user,
            $request->session()->get('active_assignment_id')
        );
        $ticket = $this->scopeResolver
            ->applyTicketScope(Ticket::query(), $user, $activeAssignment)
            ->findOrFail($id);
        $task = TicketTask::where('ticket_id', $ticket->id)->findOrFail($taskId);

        DB::transaction(function () use ($task, $validated, $user, $ticket) {
            $oldStatus = $task->status;
            $newStatus = strtoupper($validated['status']);
            if ($newStatus === 'COMPLETED') {
                $newStatus = 'RESOLVED';
            }
            $task->status = $newStatus;
            if ($newStatus === 'RESOLVED') {
                $task->resolved_at = now();
                $task->resolution_note = $validated['completion_notes'] ?? null;
            }
            $task->save();

            TicketEvent::create([
                'ticket_id' => $ticket->id,
                'actor_user_id' => $user->id,
                'event_type' => 'task_status_changed',
                'title' => 'Status Sub-task Berubah',
                'notes' => 'Tugas "'.$task->subject.'" diubah dari '.$oldStatus.' menjadi '.$task->status.'.',
            ]);
        });

        return back()->with('toast', [
            'type' => 'success',
            'title' => 'Status Tugas Diperbarui',
            'message' => 'Status sub-task berhasil diperbarui.',
        ]);
    }
}
