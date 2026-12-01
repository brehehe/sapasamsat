<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Escalation extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'ticket_id',
        'task_id',
        'sla_cycle_id',
        'level',
        'trigger_type',
        'target_assignment_id',
        'reason',
        'status',
        'dedup_key',
        'triggered_at',
    ];

    protected function casts(): array
    {
        return [
            'level' => 'integer',
            'triggered_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function targetAssignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class, 'target_assignment_id');
    }
}
