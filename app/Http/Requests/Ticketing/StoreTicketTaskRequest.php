<?php

declare(strict_types=1);

namespace App\Http\Requests\Ticketing;

use App\Models\OrgUnit;
use Illuminate\Foundation\Http\FormRequest;

class StoreTicketTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('tasks.create') || $this->user()?->hasRole(['super_admin', 'supervisor_cso', 'cso']);
    }

    protected function prepareForValidation(): void
    {
        $orgId = $this->input('target_organization_id') ?? $this->input('organization_id');
        $orgUnitId = $this->input('target_org_unit_id');

        if (! $orgUnitId && $orgId) {
            $orgUnitId = OrgUnit::where('organization_id', $orgId)->first()?->id ?? OrgUnit::first()?->id;
        }

        $this->merge([
            'target_organization_id' => $orgId,
            'target_org_unit_id' => $orgUnitId,
            'subject' => $this->input('subject') ?? $this->input('title'),
            'instruction' => $this->input('instruction') ?? $this->input('instructions'),
        ]);
    }

    public function rules(): array
    {
        return [
            'target_organization_id' => ['required_without:organization_id', 'nullable', 'uuid', 'exists:organizations,id'],
            'organization_id' => ['required_without:target_organization_id', 'nullable', 'uuid', 'exists:organizations,id'],
            'target_org_unit_id' => ['nullable', 'uuid', 'exists:org_units,id'],
            'subject' => ['required_without:title', 'nullable', 'string', 'min:3', 'max:255'],
            'title' => ['required_without:subject', 'nullable', 'string', 'min:3', 'max:255'],
            'instruction' => ['nullable', 'string', 'max:1000'],
            'instructions' => ['nullable', 'string', 'max:1000'],
            'is_required' => ['nullable', 'boolean'],
            'assignee_assignment_id' => ['nullable', 'uuid', 'exists:assignments,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'subject.min' => 'Judul sub-task minimal 3 karakter.',
            'title.min' => 'Judul sub-task minimal 3 karakter.',
        ];
    }
}
