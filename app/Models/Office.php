<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Office extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'region_id',
        'code',
        'name',
        'address',
        'timezone',
        'service_hours',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'service_hours' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class, 'office_organizations')
            ->withPivot(['effective_from', 'effective_to'])
            ->withTimestamps();
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class);
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class, 'origin_office_id');
    }
}
