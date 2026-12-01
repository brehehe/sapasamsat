<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditLog extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'actor_user_id',
        'action',
        'resource_type',
        'resource_id',
        'scope_snapshot',
        'masked_diff',
        'outcome',
        'request_id',
        'ip_address',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'scope_snapshot' => 'array',
            'masked_diff' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }
}
