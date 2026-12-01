<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusinessCalendar extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'name',
        'timezone',
        'working_hours',
        'holiday_dates',
        'is_default',
    ];

    protected function casts(): array
    {
        return [
            'working_hours' => 'array',
            'holiday_dates' => 'array',
            'is_default' => 'boolean',
        ];
    }

    public function policies(): HasMany
    {
        return $this->hasMany(SlaPolicy::class);
    }
}
