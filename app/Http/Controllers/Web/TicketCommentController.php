<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ticketing\StoreTicketCommentRequest;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class TicketCommentController extends Controller
{
    public function __construct(
        protected ScopeResolver $scopeResolver
    ) {}

    /**
     * Simpan komentar atau catatan penanganan tiket.
     */
    public function store(StoreTicketCommentRequest $request, string $id): RedirectResponse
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

        TicketComment::create([
            'ticket_id' => $ticket->id,
            'author_user_id' => $user->id,
            'visibility' => $data['visibility'],
            'body' => $data['body'],
        ]);

        return back()->with('toast', [
            'type' => 'success',
            'title' => 'Komentar Ditambahkan',
            'message' => $data['visibility'] === 'INTERNAL'
                ? 'Catatan koordinasi internal berhasil disimpan.'
                : 'Komentar balasan berhasil dicatat.',
        ]);
    }
}
