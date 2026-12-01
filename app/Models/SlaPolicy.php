<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SlaPolicy extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'version',
        'name',
        'category_id',
        'priority',
        'response_target_minutes',
        'resolution_target_minutes',
        'business_calendar_id',
        'pause_rules',
        'effective_from',
        'effective_to',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'response_target_minutes' => 'integer',
            'resolution_target_minutes' => 'integer',
            'pause_rules' => 'array',
            'effective_from' => 'datetime',
            'effective_to' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function calendar(): BelongsTo
    {
        return $this->belongsTo(BusinessCalendar::class, 'business_calendar_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function cycles(): HasMany
    {
        return $this->hasMany(SlaCycle::class);
    }
}
