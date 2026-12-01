<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Tampilkan daftar akun pengguna, pegawai, role Spatie, dan penempatan kantor.
     */
    public function index(Request $request): Response
    {
        $roleFilter = $request->query('role');
        $statusFilter = $request->query('status');
        $search = $request->query('search');

        $query = User::query()
            ->with([
                'employee.organization',
                'employee.rank',
                'roles',
                'assignments.office',
                'assignments.position',
                'assignments.orgUnit',
            ])
            ->latest();

        if ($statusFilter) {
            $query->where('status', strtoupper($statusFilter));
        }

        if ($roleFilter) {
            $query->whereHas('roles', function ($rq) use ($roleFilter) {
                $rq->where('name', $roleFilter);
            });
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('login_id', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%");
            });
        }

        $users = $query->paginate(15)->through(function (User $user) {
            $activeAssignment = $user->assignments->firstWhere('is_primary', true)
                ?? $user->assignments->first();

            return [
                'id' => $user->id,
                'login_id' => $user->login_id,
                'name' => $user->name,
                'email' => $user->email,
                'status' => strtoupper($user->status),
                'mfa_enabled' => (bool) $user->mfa_enabled,
                'last_login_at' => $user->last_login_at?->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm') ?? 'Belum Pernah',
                'employee_ref' => $user->employee?->employee_ref ? 'Terdaftar (Terenkripsi)' : 'Non-Pegawai',
                'organization_name' => $user->employee?->organization?->name ?? 'Sekretariat Samsat',
                'organization_code' => $user->employee?->organization?->code ?? 'SAMSAT',
                'roles' => $user->roles->pluck('name')->toArray(),
                'active_office' => $activeAssignment?->office?->name ?? 'Belum Ditempatkan',
                'active_position' => $activeAssignment?->position?->name ?? 'Staf Operasional',
            ];
        });

        $stats = [
            'total_users' => User::count(),
            'active_users' => User::where('status', 'ACTIVE')->count(),
            'suspended_users' => User::where('status', 'SUSPENDED')->count(),
            'mfa_active' => User::where('mfa_enabled', true)->count(),
        ];

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'stats' => $stats,
            'filters' => [
                'role' => $roleFilter,
                'status' => $statusFilter,
                'search' => $search,
            ],
        ]);
    }
}
