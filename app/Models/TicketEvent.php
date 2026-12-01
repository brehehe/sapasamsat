<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TicketEvent extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected static function booted(): void
    {
        static::creating(function (TicketEvent $event) {
            $event->created_at ??= now();
        });
    }

    protected $fillable = [
        'ticket_id',
        'task_id',
        'actor_user_id',
        'actor_assignment_snapshot',
        'event_type',
        'from_status',
        'to_status',
        'visibility',
        'metadata',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'actor_assignment_snapshot' => 'array',
            'metadata' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }

    public function actorUser(): BelongsTo
    {
        return $this->actor();
    }
}
