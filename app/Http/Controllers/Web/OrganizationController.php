<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    /**
     * Tampilkan master struktur organisasi, kantor Samsat, dan unit kerja.
     */
    public function index(Request $request): Response
    {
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
                'code' => $office->code,
                'name' => $office->name,
                'region_name' => $office->region?->name ?? 'Jawa Timur',
                'address' => $office->address,
                'timezone' => $office->timezone,
                'service_hours' => $office->service_hours,
                'is_active' => $office->is_active,
                'assignments_count' => $office->assignments_count,
                'organizations' => $office->organizations->map(fn ($o) => [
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
                'code' => $unit->code,
                'name' => $unit->name,
                'organization_name' => $unit->organization?->name ?? '-',
                'organization_code' => $unit->organization?->code ?? '-',
                'parent_name' => $unit->parent?->name ?? 'Unit Utama',
                'is_active' => $unit->is_active,
                'assignments_count' => $unit->assignments_count,
            ]);

        return Inertia::render('Organization/Index', [
            'organizations' => $organizations,
            'offices' => $offices,
            'units' => $units,
        ]);
    }
}
