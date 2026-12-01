<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Assignment extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'employee_id',
        'office_id',
        'org_unit_id',
        'position_id',
        'supervisor_assignment_id',
        'is_primary',
        'effective_from',
        'effective_to',
    ];

    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'effective_from' => 'datetime',
            'effective_to' => 'datetime',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    public function orgUnit(): BelongsTo
    {
        return $this->belongsTo(OrgUnit::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function supervisor(): BelongsTo
    {
        return $this->belongsTo(self::class, 'supervisor_assignment_id');
    }

    public function subordinates(): HasMany
    {
        return $this->hasMany(self::class, 'supervisor_assignment_id');
    }

    public function roleGrants(): HasMany
    {
        return $this->hasMany(RoleGrant::class);
    }

    public function scopeActive($query)
    {
        return $query->where('assignments.effective_from', '<=', now())
            ->where(function ($q) {
                $q->whereNull('assignments.effective_to')
                    ->orWhere('assignments.effective_to', '>=', now());
            });
    }
}
