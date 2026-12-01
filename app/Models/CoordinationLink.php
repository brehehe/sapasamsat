<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CoordinationLink extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'from_unit_id',
        'to_unit_id',
        'purpose',
        'effective_from',
        'effective_to',
    ];

    protected function casts(): array
    {
        return [
            'effective_from' => 'datetime',
            'effective_to' => 'datetime',
        ];
    }

    public function fromUnit(): BelongsTo
    {
        return $this->belongsTo(OrgUnit::class, 'from_unit_id');
    }

    public function toUnit(): BelongsTo
    {
        return $this->belongsTo(OrgUnit::class, 'to_unit_id');
    }
}
