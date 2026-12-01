<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AccessScope extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'name',
        'scope_type', // SYSTEM, PROVINCE, REGION, OFFICE, ORGANIZATION, ORG_UNIT, OWN_TICKETS
        'region_id',
        'office_id',
        'organization_id',
        'org_unit_id',
        'include_descendants',
    ];

    protected function casts(): array
    {
        return [
            'include_descendants' => 'boolean',
        ];
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function orgUnit(): BelongsTo
    {
        return $this->belongsTo(OrgUnit::class);
    }
}
