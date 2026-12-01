<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SlaCycle extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'ticket_id',
        'task_id',
        'sla_policy_id',
        'policy_version',
        'cycle_no',
        'started_at',
        'response_due_at',
        'resolution_due_at',
        'first_response_at',
        'paused_total_seconds',
        'breach_at',
        'ended_at',
    ];

    protected function casts(): array
    {
        return [
            'policy_version' => 'integer',
            'cycle_no' => 'integer',
            'paused_total_seconds' => 'integer',
            'started_at' => 'datetime',
            'response_due_at' => 'datetime',
            'resolution_due_at' => 'datetime',
            'first_response_at' => 'datetime',
            'breach_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function policy(): BelongsTo
    {
        return $this->belongsTo(SlaPolicy::class, 'sla_policy_id');
    }

    public function pauses(): HasMany
    {
        return $this->hasMany(SlaPause::class);
    }
}
