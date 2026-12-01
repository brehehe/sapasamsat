<?php

declare(strict_types=1);

namespace App\Http\Requests\Ticketing;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('tickets.comment_internal') || $this->user()?->can('tickets.comment_public');
    }

    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'min:2', 'max:3000'],
            'visibility' => ['required', 'string', 'in:INTERNAL,AGENCY_ONLY,PUBLIC'],
        ];
    }
}
