<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasRoles, HasUuids, Notifiable, SoftDeletes;

    protected $fillable = [
        'employee_id',
        'login_id',
        'name',
        'email',
        'password',
        'status',
        'mfa_enabled',
        'mfa_secret',
        'last_login_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'mfa_secret',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'mfa_enabled' => 'boolean',
            'mfa_secret' => 'encrypted',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function roleGrants(): HasMany
    {
        return $this->hasMany(RoleGrant::class);
    }

    public function assignments(): HasManyThrough
    {
        return $this->hasManyThrough(Assignment::class, Employee::class, 'id', 'employee_id', 'employee_id', 'id');
    }

    public function activeAssignments()
    {
        return $this->hasManyThrough(Assignment::class, Employee::class, 'id', 'employee_id', 'employee_id', 'id')
            ->where('assignments.effective_from', '<=', now())
            ->where(function ($query) {
                $query->whereNull('assignments.effective_to')
                    ->orWhere('assignments.effective_to', '>=', now());
            });
    }
}
