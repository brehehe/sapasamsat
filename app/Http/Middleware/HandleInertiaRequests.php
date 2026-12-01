<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Domain\IdentityAccess\Services\ScopeResolver;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        /** @var User|null $user */
        $user = $request->user();
        $authData = null;

        if ($user) {
            $scopeResolver = app(ScopeResolver::class);
            $sessionAssignmentId = $request->session()->get('active_assignment_id');
            $activeAssignment = $scopeResolver->getActiveAssignment($user, $sessionAssignmentId);

            $availableAssignments = $user->employee ? $user->employee->assignments()
                ->with(['office', 'position', 'orgUnit'])
                ->active()
                ->get()
                ->map(fn ($asg) => [
                    'id' => $asg->id,
                    'office_name' => $asg->office?->name,
                    'position_name' => $asg->position?->name,
                    'org_unit_name' => $asg->orgUnit?->name,
                    'is_primary' => $asg->is_primary,
                ])
                ->all() : [];

            $roles = $user->getRoleNames()->all();
            $permissions = $user->getAllPermissions()->pluck('name')->all();

            $authData = [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'login_id' => $user->login_id,
                    'email' => $user->email,
                    'status' => $user->status,
                ],
                'active_assignment' => $activeAssignment ? [
                    'id' => $activeAssignment->id,
                    'office_id' => $activeAssignment->office_id,
                    'office_code' => $activeAssignment->office?->code,
                    'office_name' => $activeAssignment->office?->name,
                    'organization_code' => $activeAssignment->employee?->organization?->code,
                    'organization_name' => $activeAssignment->employee?->organization?->name,
                    'org_unit_id' => $activeAssignment->org_unit_id,
                    'org_unit_name' => $activeAssignment->orgUnit?->name,
                    'position_name' => $activeAssignment->position?->name,
                ] : null,
                'available_assignments' => $availableAssignments,
                'roles' => $roles,
                'permissions' => $permissions,
            ];
        }

        return [
            ...parent::share($request),
            'auth' => $authData,
            'flash' => [
                'toast' => fn () => $request->session()->get('toast'),
            ],
            'integration_statuses' => [
                ['key' => 'regident', 'label' => 'Regident (Polri)', 'status' => 'SANDBOX'],
                ['key' => 'bapenda', 'label' => 'Pajak Daerah (Bapenda)', 'status' => 'CONNECTED'],
                ['key' => 'jasa_raharja', 'label' => 'Jasa Raharja', 'status' => 'CONNECTED'],
                ['key' => 'whatsapp', 'label' => 'Notifikasi WhatsApp', 'status' => 'NOT_ACTIVE'],
            ],
            'features' => [
                'public_portal' => true,
                'survey' => false, // P1
                'merit' => false, // P1
                'ai_assistant' => false, // P2
            ],
        ];
    }
}
