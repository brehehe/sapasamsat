<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Complainant extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'name',
        'phone_encrypted',
        'phone_hash',
        'nik_encrypted',
        'nik_hash',
        'consent_given_at',
        'retention_class',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'encrypted',
            'phone_encrypted' => 'encrypted',
            'nik_encrypted' => 'encrypted',
            'consent_given_at' => 'datetime',
        ];
    }

    public function getPhoneAttribute(): ?string
    {
        return $this->phone_encrypted;
    }

    public function getNikAttribute(): ?string
    {
        return $this->nik_encrypted;
    }
}
