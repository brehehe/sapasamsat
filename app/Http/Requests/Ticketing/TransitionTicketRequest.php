<?php

declare(strict_types=1);

namespace App\Http\Requests\Ticketing;

use Illuminate\Foundation\Http\FormRequest;

class TransitionTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        return $user->can('tickets.transition')
            || $user->can('tickets.update')
            || $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso', 'cso', 'pic']);
    }

    public function rules(): array
    {
        return [
            'target_status' => ['nullable', 'string'],
            'to_status' => ['nullable', 'string'],
            'version' => ['nullable', 'integer', 'min:1'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'reason_code' => ['nullable', 'string', 'max:50'],
            'resolution_notes' => ['nullable', 'string', 'max:2000'],
            'resolution_summary' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
