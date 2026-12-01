<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SlaPause extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'sla_cycle_id',
        'started_at',
        'ended_at',
        'reason',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    public function cycle(): BelongsTo
    {
        return $this->belongsTo(SlaCycle::class, 'sla_cycle_id');
    }
}
