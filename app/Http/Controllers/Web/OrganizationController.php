<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Region;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    /**
     * Tampilkan master struktur organisasi, kantor Samsat, dan unit kerja.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();

        $organizations = Organization::query()
            ->withCount(['units', 'employees'])
            ->orderBy('code')
            ->get()
            ->map(fn (Organization $org) => [
                'id' => $org->id,
                'code' => $org->code,
                'name' => $org->name,
                'type' => $org->type,
                'is_active' => $org->is_active,
                'units_count' => $org->units_count,
                'employees_count' => $org->employees_count,
            ]);

        $offices = Office::query()
            ->with(['region', 'organizations'])
            ->withCount('assignments')
            ->orderBy('name')
            ->get()
            ->map(fn (Office $office) => [
                'id' => $office->id,
                'region_id' => $office->region_id,
                'code' => $office->code,
                'name' => $office->name,
                'region_name' => $office->region?->name ?? 'Jawa Timur',
                'address' => $office->address,
                'timezone' => $office->timezone,
                'service_hours' => $office->service_hours,
                'is_active' => $office->is_active,
                'assignments_count' => $office->assignments_count,
                'organizations' => $office->organizations->map(fn ($o) => [
                    'id' => $o->id,
                    'code' => $o->code,
                    'name' => $o->name,
                ]),
            ]);

        $units = OrgUnit::query()
            ->with(['organization', 'parent'])
            ->withCount('assignments')
            ->orderBy('name')
            ->get()
            ->map(fn (OrgUnit $unit) => [
                'id' => $unit->id,
                'organization_id' => $unit->organization_id,
                'parent_id' => $unit->parent_id,
                'code' => $unit->code,
                'name' => $unit->name,
                'organization_name' => $unit->organization?->name ?? '-',
                'organization_code' => $unit->organization?->code ?? '-',
                'parent_name' => $unit->parent?->name ?? 'Unit Utama',
                'is_active' => $unit->is_active,
                'assignments_count' => $unit->assignments_count,
            ]);

        $regions = Region::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name', 'level']);
        $canManage = $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat']);

        return Inertia::render('Organization/Index', [
            'organizations' => $organizations,
            'offices' => $offices,
            'units' => $units,
            'regions' => $regions,
            'canManage' => $canManage,
        ]);
    }

    /**
     * Tambah Kantor Samsat baru.
     */
    public function storeOffice(Request $request): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'region_id' => ['required', 'uuid', 'exists:regions,id'],
            'code' => ['required', 'string', 'max:32', 'unique:offices,code'],
            'name' => ['required', 'string', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ], [
            'code.unique' => 'Kode kantor sudah digunakan.',
            'name.required' => 'Nama kantor Samsat wajib diisi.',
        ]);

        DB::transaction(function () use ($validated) {
            $office = Office::create([
                'region_id' => $validated['region_id'],
                'code' => strtoupper(trim($validated['code'])),
                'name' => trim($validated['name']),
                'address' => ! empty($validated['address']) ? trim($validated['address']) : null,
                'timezone' => 'Asia/Jakarta',
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $orgIds = Organization::where('is_active', true)->pluck('id');
            foreach ($orgIds as $orgId) {
                $office->organizations()->attach($orgId, [
                    'id' => (string) Str::uuid(),
                    'effective_from' => now()->toDateString(),
                ]);
            }
        });

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Kantor Ditambahkan',
            'message' => 'Data Kantor Samsat baru berhasil disimpan.',
        ]);
    }

    /**
     * Perbarui data Kantor Samsat.
     */
    public function updateOffice(Request $request, Office $office): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'region_id' => ['required', 'uuid', 'exists:regions,id'],
            'code' => ['required', 'string', 'max:32', 'unique:offices,code,'.$office->id],
            'name' => ['required', 'string', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ]);

        $office->update([
            'region_id' => $validated['region_id'],
            'code' => strtoupper(trim($validated['code'])),
            'name' => trim($validated['name']),
            'address' => ! empty($validated['address']) ? trim($validated['address']) : null,
            'is_active' => $validated['is_active'] ?? $office->is_active,
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Kantor Diperbarui',
            'message' => 'Perubahan data Kantor Samsat berhasil disimpan.',
        ]);
    }

    /**
     * Tambah Unit Kerja / Loket baru.
     */
    public function storeUnit(Request $request): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'organization_id' => ['required', 'uuid', 'exists:organizations,id'],
            'parent_id' => ['nullable', 'uuid', 'exists:org_units,id'],
            'code' => ['required', 'string', 'max:32'],
            'name' => ['required', 'string', 'max:150'],
            'is_active' => ['boolean'],
        ]);

        OrgUnit::create([
            'organization_id' => $validated['organization_id'],
            'parent_id' => $validated['parent_id'] ?? null,
            'code' => strtoupper(trim($validated['code'])),
            'name' => trim($validated['name']),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Unit Kerja Ditambahkan',
            'message' => 'Unit kerja loket baru berhasil disimpan.',
        ]);
    }

    /**
     * Perbarui data Unit Kerja / Loket.
     */
    public function updateUnit(Request $request, OrgUnit $unit): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'organization_id' => ['required', 'uuid', 'exists:organizations,id'],
            'parent_id' => ['nullable', 'uuid', 'exists:org_units,id'],
            'code' => ['required', 'string', 'max:32'],
            'name' => ['required', 'string', 'max:150'],
            'is_active' => ['boolean'],
        ]);

        if (($validated['parent_id'] ?? null) === $unit->id) {
            return redirect()->back()->withErrors(['parent_id' => 'Unit atasan tidak boleh menunjuk ke diri sendiri.']);
        }

        $unit->update([
            'organization_id' => $validated['organization_id'],
            'parent_id' => $validated['parent_id'] ?? null,
            'code' => strtoupper(trim($validated['code'])),
            'name' => trim($validated['name']),
            'is_active' => $validated['is_active'] ?? $unit->is_active,
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Unit Kerja Diperbarui',
            'message' => 'Perubahan unit kerja berhasil disimpan.',
        ]);
    }

    protected function authorizeManage(): void
    {
        /** @var User|null $user */
        $user = Auth::user();
        if (! $user || ! $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola data organisasi.');
        }
    }
}
