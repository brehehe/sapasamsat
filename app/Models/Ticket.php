<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Ticket extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'public_number',
        'origin_office_id',
        'complainant_id',
        'created_by',
        'owner_assignment_id',
        'category_id',
        'service_type',
        'channel',
        'subject',
        'description',
        'priority',
        'sensitivity',
        'status',
        'is_overdue',
        'is_escalated',
        'is_test_data',
        'version',
        'resolution_summary',
        'opened_at',
        'first_responded_at',
        'resolved_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'is_overdue' => 'boolean',
            'is_escalated' => 'boolean',
            'is_test_data' => 'boolean',
            'version' => 'integer',
            'opened_at' => 'datetime',
            'first_responded_at' => 'datetime',
            'resolved_at' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class, 'origin_office_id');
    }

    public function complainant(): BelongsTo
    {
        return $this->belongsTo(Complainant::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getTicketNumberAttribute(): string
    {
        return $this->public_number ?? '';
    }

    public function getTitleAttribute(): string
    {
        return $this->subject ?? '';
    }

    public function getOfficeIdAttribute(): ?string
    {
        return $this->origin_office_id;
    }

    public function ownerAssignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class, 'owner_assignment_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(TicketTask::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(TicketEvent::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class);
    }

    public function cycles(): HasMany
    {
        return $this->hasMany(SlaCycle::class);
    }

    public function slaCycles(): HasMany
    {
        return $this->hasMany(SlaCycle::class);
    }

    public function escalations(): HasMany
    {
        return $this->hasMany(Escalation::class);
    }

    public function slaCycle(): HasOne
    {
        return $this->hasOne(SlaCycle::class)->latestOfMany('started_at');
    }

    public function latestSlaCycle(): HasOne
    {
        return $this->hasOne(SlaCycle::class)->latestOfMany('cycle_no');
    }

    public function scopeActive($query)
    {
        return $query->whereNotIn('status', ['CLOSED', 'CANCELLED']);
    }

    public function scopeOverdue($query)
    {
        return $query->where('is_overdue', true)->whereNotIn('status', ['CLOSED', 'CANCELLED']);
    }
}
