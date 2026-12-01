<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class TicketTask extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'ticket_id',
        'target_organization_id',
        'target_org_unit_id',
        'subject',
        'instruction',
        'is_required',
        'status',
        'resolution_note',
        'resolved_at',
        'version',
        'title',
        'instructions',
        'organization_id',
    ];

    public function getTitleAttribute(): ?string
    {
        return $this->subject;
    }

    public function setTitleAttribute(?string $value): void
    {
        $this->attributes['subject'] = $value;
    }

    public function getInstructionsAttribute(): ?string
    {
        return $this->instruction;
    }

    public function setInstructionsAttribute(?string $value): void
    {
        $this->attributes['instruction'] = $value;
    }

    public function setOrganizationIdAttribute(?string $value): void
    {
        $this->attributes['target_organization_id'] = $value;
    }

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'version' => 'integer',
            'resolved_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'target_organization_id');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function orgUnit(): BelongsTo
    {
        return $this->belongsTo(OrgUnit::class, 'target_org_unit_id');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(TaskAssignment::class, 'task_id');
    }

    public function activeAssignment(): HasOne
    {
        return $this->hasOne(TaskAssignment::class, 'task_id')->whereNull('ended_at')->latestOfMany();
    }
}
