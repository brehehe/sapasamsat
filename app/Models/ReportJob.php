<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ReportJob extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'requested_by',
        'scope_snapshot',
        'filters',
        'format',
        'status',
        'object_key',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'scope_snapshot' => 'array',
            'filters' => 'array',
            'expires_at' => 'datetime',
        ];
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }
}
