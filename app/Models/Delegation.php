<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Delegation extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'grantor_assignment_id',
        'delegate_assignment_id',
        'scope_id',
        'permission_subset',
        'starts_at',
        'ends_at',
        'approved_by',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'permission_subset' => 'array',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function grantor(): BelongsTo
    {
        return $this->belongsTo(Assignment::class, 'grantor_assignment_id');
    }

    public function delegate(): BelongsTo
    {
        return $this->belongsTo(Assignment::class, 'delegate_assignment_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
