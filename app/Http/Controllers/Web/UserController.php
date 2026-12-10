<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\AccessScope;
use App\Models\Assignment;
use App\Models\Employee;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Position;
use App\Models\Role;
use App\Models\RoleGrant;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Tampilkan daftar akun pengguna, pegawai, role Spatie, dan penempatan kantor.
     */
    public function index(Request $request): Response
    {
        /** @var User $authUser */
        $authUser = Auth::user();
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
                'organization_id' => $user->employee?->organization_id,
                'organization_name' => $user->employee?->organization?->name ?? 'Sekretariat Samsat',
                'organization_code' => $user->employee?->organization?->code ?? 'SAMSAT',
                'roles' => $user->roles->pluck('name')->toArray(),
                'office_id' => $activeAssignment?->office_id,
                'org_unit_id' => $activeAssignment?->org_unit_id,
                'position_id' => $activeAssignment?->position_id,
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

        $canManage = $authUser->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat']);

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'stats' => $stats,
            'canManage' => $canManage,
            'organizations' => Organization::where('is_active', true)->orderBy('code')->get(['id', 'code', 'name']),
            'offices' => Office::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'orgUnits' => OrgUnit::where('is_active', true)->orderBy('name')->get(['id', 'organization_id', 'code', 'name']),
            'positions' => Position::where('is_active', true)->orderBy('name')->get(['id', 'organization_id', 'name']),
            'roles' => Role::orderBy('name')->get(['id', 'name', 'description']),
            'filters' => [
                'role' => $roleFilter,
                'status' => $statusFilter,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Tambah akun pengguna baru beserta data pegawai, penempatan, role, dan access scope.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'login_id' => ['required', 'string', 'max:64', 'unique:users,login_id'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'employee_ref' => ['required', 'string', 'max:64'],
            'organization_id' => ['required', 'uuid', 'exists:organizations,id'],
            'office_id' => ['required', 'uuid', 'exists:offices,id'],
            'org_unit_id' => ['required', 'uuid', 'exists:org_units,id'],
            'position_id' => ['required', 'uuid', 'exists:positions,id'],
            'role' => ['required', 'string', 'exists:roles,name'],
        ], [
            'login_id.unique' => 'Login ID sudah digunakan.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.min' => 'Password minimal 6 karakter.',
        ]);

        $this->authorizeRoleAssignment($validated['role']);

        DB::transaction(function () use ($validated) {
            $employee = Employee::create([
                'organization_id' => $validated['organization_id'],
                'employee_ref' => trim($validated['employee_ref']),
                'employee_ref_hash' => hash('sha256', trim($validated['employee_ref'])),
                'full_name' => trim($validated['name']),
                'is_active' => true,
            ]);

            $user = User::create([
                'employee_id' => $employee->id,
                'login_id' => strtolower(trim($validated['login_id'])),
                'name' => trim($validated['name']),
                'email' => strtolower(trim($validated['email'])),
                'password' => Hash::make($validated['password']),
                'status' => 'ACTIVE',
            ]);

            $user->syncRoles([$validated['role']]);

            $assignment = Assignment::create([
                'employee_id' => $employee->id,
                'office_id' => $validated['office_id'],
                'org_unit_id' => $validated['org_unit_id'],
                'position_id' => $validated['position_id'],
                'is_primary' => true,
                'effective_from' => now(),
            ]);

            $this->syncRoleGrant($user, $validated['role'], $assignment);
        });

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Pengguna Ditambahkan',
            'message' => 'Akun petugas dan penempatan aktif berhasil disimpan.',
        ]);
    }

    /**
     * Perbarui data pengguna, role wewenang, dan mutasi penempatan kantor.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $this->authorizeManage();
        $this->authorizeTargetUser($user);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email,'.$user->id],
            'password' => ['nullable', 'string', 'min:6'],
            'status' => ['required', 'string', 'in:ACTIVE,SUSPENDED'],
            'organization_id' => ['required', 'uuid', 'exists:organizations,id'],
            'office_id' => ['required', 'uuid', 'exists:offices,id'],
            'org_unit_id' => ['required', 'uuid', 'exists:org_units,id'],
            'position_id' => ['required', 'uuid', 'exists:positions,id'],
            'role' => ['required', 'string', 'exists:roles,name'],
        ]);

        $this->authorizeRoleAssignment($validated['role']);

        DB::transaction(function () use ($validated, $user) {
            $userUpdates = [
                'name' => trim($validated['name']),
                'email' => strtolower(trim($validated['email'])),
                'status' => strtoupper($validated['status']),
            ];

            if (! empty($validated['password'])) {
                $userUpdates['password'] = Hash::make($validated['password']);
            }

            $user->update($userUpdates);
            $user->syncRoles([$validated['role']]);

            if ($user->employee) {
                $user->employee->update([
                    'full_name' => trim($validated['name']),
                    'organization_id' => $validated['organization_id'],
                ]);

                $assignment = $user->assignments()->active()->where('is_primary', true)->first()
                    ?? $user->assignments()->active()->first();

                if ($assignment) {
                    $assignment->update([
                        'office_id' => $validated['office_id'],
                        'org_unit_id' => $validated['org_unit_id'],
                        'position_id' => $validated['position_id'],
                    ]);
                } else {
                    $assignment = Assignment::create([
                        'employee_id' => $user->employee->id,
                        'office_id' => $validated['office_id'],
                        'org_unit_id' => $validated['org_unit_id'],
                        'position_id' => $validated['position_id'],
                        'is_primary' => true,
                        'effective_from' => now(),
                    ]);
                }

                $this->syncRoleGrant($user, $validated['role'], $assignment);
            }
        });

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Pengguna Diperbarui',
            'message' => 'Data akun, role, dan penempatan petugas berhasil diperbarui.',
        ]);
    }

    /**
     * Aktifkan atau tangguhkan akun pengguna.
     */
    public function toggleStatus(User $user): RedirectResponse
    {
        $this->authorizeManage();
        $this->authorizeTargetUser($user);

        if ($user->id === Auth::id()) {
            return redirect()->back()->with('toast', [
                'type' => 'warning',
                'title' => 'Aksi Ditolak',
                'message' => 'Anda tidak dapat menangguhkan akun Anda sendiri.',
            ]);
        }

        $nextStatus = strtoupper($user->status) === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        $user->update(['status' => $nextStatus]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Status Akun Diperbarui',
            'message' => "Akun {$user->name} sekarang berstatus {$nextStatus}.",
        ]);
    }

    protected function syncRoleGrant(User $user, string $roleName, Assignment $assignment): void
    {
        $role = Role::where('name', $roleName)->first();
        if (! $role) {
            return;
        }

        $isProvinceRole = in_array($roleName, ['super_admin', 'pimpinan_provinsi', 'admin_provinsi', 'auditor'], true);

        $scope = $isProvinceRole
            ? AccessScope::where('scope_type', 'PROVINCE')->first()
            : AccessScope::firstOrCreate(
                ['scope_type' => 'OFFICE', 'office_id' => $assignment->office_id],
                ['name' => 'Kantor '.($assignment->office?->name ?? $assignment->office_id), 'include_descendants' => false]
            );

        if ($scope) {
            RoleGrant::where('user_id', $user->id)->delete();
            RoleGrant::create([
                'user_id' => $user->id,
                'role_id' => $role->id,
                'assignment_id' => $assignment->id,
                'access_scope_id' => $scope->id,
                'valid_from' => now(),
            ]);
        }
    }

    protected function authorizeManage(): void
    {
        /** @var User|null $user */
        $user = Auth::user();
        if (! $user || ! $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola pengguna.');
        }
    }

    protected function authorizeRoleAssignment(string $roleName): void
    {
        /** @var User|null $actor */
        $actor = Auth::user();
        if (! $actor) {
            abort(403);
        }

        if ($roleName === 'super_admin' && ! $actor->hasRole('super_admin')) {
            abort(403, 'Hanya Super Admin yang dapat memberikan peran Super Admin.');
        }

        if (in_array($roleName, ['admin_provinsi', 'pimpinan_provinsi', 'auditor'], true)
            && ! $actor->hasRole(['super_admin', 'admin_provinsi'])) {
            abort(403, 'Anda tidak berwenang memberikan peran tingkat provinsi.');
        }
    }

    protected function authorizeTargetUser(User $target): void
    {
        /** @var User|null $actor */
        $actor = Auth::user();
        if (! $actor) {
            abort(403);
        }

        if ($target->hasRole('super_admin') && ! $actor->hasRole('super_admin')) {
            abort(403, 'Hanya Super Admin yang dapat mengubah akun Super Admin.');
        }

        if ($target->hasRole(['admin_provinsi', 'pimpinan_provinsi', 'auditor'])
            && ! $actor->hasRole(['super_admin', 'admin_provinsi'])) {
            abort(403, 'Anda tidak berwenang mengubah akun tingkat provinsi.');
        }
    }
}
