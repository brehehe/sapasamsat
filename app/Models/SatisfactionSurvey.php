<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SatisfactionSurvey extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'ticket_id',
        'office_id',
        'token',
        'overall_rating',
        'speed_score',
        'access_score',
        'hospitality_score',
        'clarity_score',
        'quality_score',
        'ikm_index',
        'feedback',
        'respondent_name_masked',
        'is_submitted',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'overall_rating' => 'integer',
            'speed_score' => 'integer',
            'access_score' => 'integer',
            'hospitality_score' => 'integer',
            'clarity_score' => 'integer',
            'quality_score' => 'integer',
            'ikm_index' => 'float',
            'is_submitted' => 'boolean',
            'submitted_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    /**
     * Hitung nilai Indeks Kepuasan Masyarakat (IKM) standar Permenpan RB (skala 25 - 100).
     */
    public static function calculateIkm(
        int $speed,
        int $access,
        int $hospitality,
        int $clarity,
        int $quality
    ): float {
        $avg = ($speed + $access + $hospitality + $clarity + $quality) / 5.0;

        return round(($avg / 5.0) * 100.0, 2);
    }
}
