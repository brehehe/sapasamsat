<?php

declare(strict_types=1);

namespace App\Http\Requests\Ticketing;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('tickets.create') ?? false;
    }

    public function rules(): array
    {
        return [
            'service_type' => ['nullable', 'string'],
            'channel' => ['nullable', 'string'],
            'category_id' => ['required', 'uuid', 'exists:categories,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'subject' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'min:5', 'max:3000'],
            'priority' => ['nullable', 'string'],
            'office_id' => ['nullable', 'uuid', 'exists:offices,id'],
            'target_office_id' => ['nullable', 'uuid', 'exists:offices,id'],
            'complainant' => ['nullable', 'array'],
            'complainant.name' => ['nullable', 'string', 'max:150'],
            'complainant.phone' => ['nullable', 'string', 'max:30'],
            'complainant.nik' => ['nullable', 'string'],
            'complainant.email' => ['nullable', 'string'],
            'complainant.address' => ['nullable', 'string'],
            'vehicle_plate_number' => ['nullable', 'string', 'max:20'],
            'vehicle_owner_name' => ['nullable', 'string', 'max:150'],
        ];
    }
}
