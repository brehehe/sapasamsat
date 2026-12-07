<?php

declare(strict_types=1);

namespace App\Http\Requests\Ticketing;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole(['super_admin', 'supervisor_cso', 'cso', 'pic'])
            || $this->user()?->can('tickets.comment_internal')
            || $this->user()?->can('tickets.comment_public');
    }

    protected function prepareForValidation(): void
    {
        if (! $this->filled('visibility') && $this->filled('type')) {
            $visibility = strtolower((string) $this->input('type')) === 'customer' ? 'PUBLIC' : 'INTERNAL';
            $this->merge(['visibility' => $visibility]);
        }
    }

    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'min:2', 'max:3000'],
            'visibility' => ['required', 'string', 'in:INTERNAL,AGENCY_ONLY,PUBLIC'],
        ];
    }
}
