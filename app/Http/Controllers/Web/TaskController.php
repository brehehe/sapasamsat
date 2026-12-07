<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\TicketEvent;
use App\Models\TicketTask;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    /**
     * Tampilkan antrean tugas PIC lintas instansi (Polri, Bapenda, Jasa Raharja).
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();

        $activeAssignment = $user->assignments()
            ->with(['office', 'position', 'orgUnit'])
            ->active()
            ->where('is_primary', true)
            ->first()
            ?? $user->assignments()->with(['office', 'position', 'orgUnit'])->active()->first();

        $statusFilter = $request->query('status');

        $query = TicketTask::query()
            ->with(['ticket.category', 'ticket.office', 'organization', 'orgUnit'])
            ->latest();

        if ($statusFilter) {
            $query->where('status', strtoupper($statusFilter));
        }

        $tasks = $query->paginate(15)->through(fn (TicketTask $task) => [
            'id' => $task->id,
            'ticket_id' => $task->ticket_id,
            'ticket_number' => $task->ticket?->public_number,
            'ticket_title' => $task->ticket?->title,
            'subject' => $task->subject,
            'instruction' => $task->instruction,
            'organization_code' => $task->organization?->code ?? 'POLRI',
            'organization_name' => $task->organization?->name ?? 'Ditlantas Polda Jatim',
            'org_unit_name' => $task->orgUnit?->name ?? 'Unit Teknis',
            'is_required' => (bool) $task->is_required,
            'status' => strtoupper($task->status),
            'resolution_note' => $task->resolution_note,
            'created_at' => $task->created_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm'),
        ]);

        return Inertia::render('Tasks/Index', [
            'tasks' => $tasks,
            'currentStatus' => $statusFilter,
        ]);
    }

    /**
     * Ajukan penyelesaian sub-task oleh PIC berwenang.
     */
    public function resolve(Request $request, TicketTask $task): RedirectResponse
    {
        $validated = $request->validate([
            'resolution_note' => ['required', 'string', 'min:3', 'max:1000'],
        ], [
            'resolution_note.required' => 'Catatan tindakan / uraian solusi wajib diisi.',
            'resolution_note.min' => 'Catatan tindakan minimal 3 karakter.',
        ]);

        $task->update([
            'status' => 'RESOLVED',
            'resolution_note' => trim($validated['resolution_note']),
            'resolved_at' => now(),
        ]);

        TicketEvent::create([
            'ticket_id' => $task->ticket_id,
            'actor_user_id' => Auth::id(),
            'event_type' => 'task_resolved',
            'title' => 'Sub-task Diselesaikan',
            'notes' => 'Sub-task "'.$task->subject.'" diselesaikan: '.trim($validated['resolution_note']),
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Tugas Diselesaikan',
            'message' => 'Sub-task "'.$task->subject.'" berhasil diselesaikan oleh PIC.',
        ]);
    }
}
