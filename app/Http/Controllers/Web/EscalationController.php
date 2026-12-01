<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Escalation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EscalationController extends Controller
{
    /**
     * Tampilkan monitoring eskalasi dan peringatan SLA breach.
     */
    public function index(Request $request): Response
    {
        $statusFilter = $request->query('status');
        $levelFilter = $request->query('level');
        $triggerFilter = $request->query('trigger_type');

        $query = Escalation::query()
            ->with([
                'ticket.office',
                'ticket.category',
                'targetAssignment.employee',
                'targetAssignment.position',
            ])
            ->latest('triggered_at');

        if ($statusFilter) {
            $query->where('status', strtoupper($statusFilter));
        }

        if ($levelFilter) {
            $query->where('level', (int) $levelFilter);
        }

        if ($triggerFilter) {
            $query->where('trigger_type', strtoupper($triggerFilter));
        }

        $stats = [
            'total' => Escalation::count(),
            'breach_count' => Escalation::where('trigger_type', 'BREACH')->count(),
            'threshold_90_count' => Escalation::where('trigger_type', 'THRESHOLD_90')->count(),
            'threshold_75_count' => Escalation::where('trigger_type', 'THRESHOLD_75')->count(),
            'pending_count' => Escalation::where('status', 'PENDING')->count(),
        ];

        $escalations = $query->paginate(15)->through(fn (Escalation $esc) => [
            'id' => $esc->id,
            'ticket_id' => $esc->ticket_id,
            'ticket_number' => $esc->ticket?->public_number,
            'ticket_title' => $esc->ticket?->title,
            'office_name' => $esc->ticket?->office?->name ?? 'Kantor Samsat Terpadu',
            'category_name' => $esc->ticket?->category?->name ?? 'Layanan Reguler',
            'level' => $esc->level,
            'trigger_type' => $esc->trigger_type,
            'target_officer' => $esc->targetAssignment?->employee?->full_name ?? 'Pimpinan Operasional',
            'target_position' => $esc->targetAssignment?->position?->name ?? 'Penanggung Jawab',
            'reason' => $esc->reason,
            'status' => strtoupper($esc->status),
            'triggered_at' => $esc->triggered_at?->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm') ?? '-',
        ]);

        return Inertia::render('Escalations/Index', [
            'escalations' => $escalations,
            'stats' => $stats,
            'filters' => [
                'status' => $statusFilter,
                'level' => $levelFilter,
                'trigger_type' => $triggerFilter,
            ],
        ]);
    }

    /**
     * Berikan atensi/konfirmasi penanganan eskalasi.
     */
    public function acknowledge(Escalation $escalation): RedirectResponse
    {
        $escalation->update([
            'status' => 'ACKNOWLEDGED',
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Eskalasi Diatensi',
            'message' => 'Status eskalasi untuk tiket '.$escalation->ticket?->public_number.' berhasil diperbarui.',
        ]);
    }
}
