<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Domain\Sla\SlaCycleManager;
use App\Domain\Ticketing\Services\TicketNumberGenerator;
use App\Domain\Workflow\Actions\TransitionTicketAction;
use App\Http\Controllers\Controller;
use App\Models\Complainant;
use App\Models\Office;
use App\Models\Ticket;
use App\Models\TicketEvent;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Throwable;

class TicketApiController extends Controller
{
    public function __construct(
        protected TicketNumberGenerator $numberGenerator,
        protected SlaCycleManager $slaCycleManager,
        protected TransitionTicketAction $transitionAction,
        protected ScopeResolver $scopeResolver,
    ) {}

    /**
     * Intake aduan / tiket baru melalui REST API v1.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'service_type' => ['required', 'string', 'in:COMPLAINT,CONSULTATION,ASPIRATION,INFORMATION'],
            'channel' => ['required', 'string', 'in:WALK_IN,PHONE,WHATSAPP,PORTAL,LETTER'],
            'category_id' => ['required', 'uuid', 'exists:categories,id'],
            'subject' => ['required', 'string', 'min:5', 'max:255'],
            'description' => ['required', 'string', 'min:10'],
            'priority' => ['required', 'string', 'in:LOW,NORMAL,HIGH,URGENT'],
            'complainant' => ['required', 'array'],
            'complainant.name' => ['required', 'string', 'max:150'],
            'complainant.phone' => ['required', 'string', 'max:30'],
            'complainant.consent_given' => ['required', 'boolean'],
        ]);

        /** @var User $user */
        $user = Auth::user();

        // Server-derived scope dari penempatan aktif petugas
        $activeAssignment = $user?->assignments()
            ->with(['office'])
            ->active()
            ->where('is_primary', true)
            ->first()
            ?? $user?->assignments()->with(['office'])->active()->first();

        $office = $activeAssignment?->office ?? Office::first();

        $ticket = DB::transaction(function () use ($validated, $user, $office, $activeAssignment) {
            $publicNumber = $this->numberGenerator->generate($office);

            $complainant = Complainant::create([
                'name' => $validated['complainant']['name'],
                'phone' => $validated['complainant']['phone'],
                'consent_given' => (bool) $validated['complainant']['consent_given'],
            ]);

            $ticket = Ticket::create([
                'public_number' => $publicNumber,
                'category_id' => $validated['category_id'],
                'complainant_id' => $complainant->id,
                'origin_office_id' => $office->id,
                'owner_assignment_id' => $activeAssignment?->id,
                'created_by' => $user->id,
                'service_type' => $validated['service_type'],
                'channel' => $validated['channel'],
                'subject' => trim($validated['subject']),
                'description' => trim($validated['description']),
                'priority' => $validated['priority'],
                'status' => 'OPEN',
                'version' => 1,
                'opened_at' => now(),
            ]);

            $this->slaCycleManager->startCycle($ticket);

            TicketEvent::create([
                'ticket_id' => $ticket->id,
                'event_type' => 'CREATED',
                'actor_user_id' => $user->id,
                'actor_assignment_id' => $activeAssignment?->id,
                'notes' => 'Tiket dibuat melalui integrasi REST API v1.',
                'meta' => [
                    'channel' => $validated['channel'],
                    'priority' => $validated['priority'],
                    'ip_address' => request()->ip(),
                ],
                'created_at' => now(),
            ]);

            return $ticket;
        });

        $activeCycle = $ticket->slaCycles()->whereNull('ended_at')->latest('started_at')->first();

        return response()->json([
            'data' => [
                'id' => $ticket->id,
                'public_number' => $ticket->public_number,
                'status' => $ticket->status,
                'priority' => $ticket->priority,
                'version' => $ticket->version,
                'opened_at' => $ticket->opened_at?->toIso8601String(),
                'sla' => [
                    'response_due_at' => $activeCycle?->response_due_at?->toIso8601String(),
                    'resolution_due_at' => $activeCycle?->resolution_due_at?->toIso8601String(),
                ],
            ],
        ], 201);
    }

    /**
     * Transisi status tiket dengan optimistic locking version.
     */
    public function transition(Request $request, Ticket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'target_status' => ['required', 'string', 'in:IN_PROGRESS,PENDING,RESOLVED,CLOSED,REOPENED,CANCELLED'],
            'version' => ['required', 'integer'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'reason_code' => ['nullable', 'string', 'max:50'],
            'resolution_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        // Optimistic locking check sesuai standar 06-api-routes-and-contracts.md
        if ($validated['version'] !== $ticket->version) {
            return response()->json([
                'error' => [
                    'code' => 'VERSION_CONFLICT',
                    'message' => 'Tiket telah diperbarui oleh petugas lain. Muat ulang data terbaru sebelum menyimpan perubahan.',
                    'current_version' => $ticket->version,
                ],
            ], 409);
        }

        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->scopeResolver->getActiveAssignment($user);

        $hasAccess = $this->scopeResolver
            ->applyTicketScope(Ticket::query(), $user, $activeAssignment)
            ->whereKey($ticket->id)
            ->exists();

        if (! $hasAccess) {
            return response()->json([
                'error' => [
                    'code' => 'FORBIDDEN',
                    'message' => 'Anda tidak memiliki akses ke tiket ini.',
                ],
            ], 403);
        }

        try {
            $updatedTicket = $this->transitionAction->execute(
                ticket: $ticket,
                targetStatus: $validated['target_status'],
                actor: $user,
                actorAssignment: $activeAssignment,
                notes: $validated['notes'] ?? null,
                reasonCode: $validated['reason_code'] ?? null,
                resolutionNotes: $validated['resolution_notes'] ?? null,
                expectedVersion: $validated['version'],
            );

            return response()->json([
                'data' => [
                    'id' => $updatedTicket->id,
                    'public_number' => $updatedTicket->public_number,
                    'status' => $updatedTicket->status,
                    'version' => $updatedTicket->version,
                    'updated_at' => $updatedTicket->updated_at?->toIso8601String(),
                ],
            ]);
        } catch (ConflictHttpException $e) {
            return response()->json([
                'error' => [
                    'code' => 'VERSION_CONFLICT',
                    'message' => $e->getMessage(),
                    'current_version' => $ticket->fresh()->version,
                ],
            ], 409);
        } catch (Throwable $e) {
            return response()->json([
                'error' => [
                    'code' => 'TRANSITION_FAILED',
                    'message' => $e->getMessage(),
                ],
            ], 422);
        }
    }

    /**
     * Tampilkan detail tiket.
     */
    public function show(Ticket $ticket): JsonResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $activeAssignment = $this->scopeResolver->getActiveAssignment($user);

        $hasAccess = $this->scopeResolver
            ->applyTicketScope(Ticket::query(), $user, $activeAssignment)
            ->whereKey($ticket->id)
            ->exists();

        if (! $hasAccess) {
            return response()->json([
                'error' => [
                    'code' => 'FORBIDDEN',
                    'message' => 'Anda tidak memiliki akses ke tiket ini.',
                ],
            ], 403);
        }

        $ticket->load(['complainant', 'category', 'office', 'tasks.organization']);

        return response()->json([
            'data' => [
                'id' => $ticket->id,
                'public_number' => $ticket->public_number,
                'status' => $ticket->status,
                'priority' => $ticket->priority,
                'subject' => $ticket->subject,
                'description' => $ticket->description,
                'version' => $ticket->version,
                'opened_at' => $ticket->opened_at?->toIso8601String(),
                'complainant' => [
                    'name' => $ticket->complainant?->name,
                    'phone' => $ticket->complainant?->phone,
                ],
                'category' => [
                    'name' => $ticket->category?->name,
                ],
                'office' => [
                    'name' => $ticket->office?->name,
                ],
                'tasks' => $ticket->tasks->map(fn ($task) => [
                    'id' => $task->id,
                    'subject' => $task->subject,
                    'organization' => $task->organization?->code,
                    'status' => $task->status,
                    'is_required' => $task->is_required,
                ]),
            ],
        ]);
    }
}
