<?php

declare(strict_types=1);

namespace App\Domain\IdentityAccess\Services;

use App\Models\Assignment;
use App\Models\Office;
use App\Models\RoleGrant;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ScopeResolver
{
    /**
     * Get user active assignment for session
     */
    public function getActiveAssignment(User $user, ?string $preferredAssignmentId = null): ?Assignment
    {
        $query = Assignment::with(['office', 'employee.organization', 'orgUnit', 'position'])
            ->where('employee_id', $user->employee_id)
            ->active();

        if ($preferredAssignmentId) {
            $assignment = (clone $query)->where('id', $preferredAssignmentId)->first();
            if ($assignment) {
                return $assignment;
            }
        }

        return $query->orderByDesc('is_primary')->first();
    }

    /**
     * Get all active role grants for user
     */
    public function getActiveRoleGrants(User $user): Collection
    {
        return RoleGrant::with(['role', 'accessScope'])
            ->where('user_id', $user->id)
            ->active()
            ->get();
    }

    /**
     * Apply scope filter to tickets query builder based on user role grants and active assignment
     */
    public function applyTicketScope(Builder $query, User $user, ?Assignment $activeAssignment = null): Builder
    {
        // Super Admin gets access to all non-restricted tickets unless explicit
        if ($user->hasRole('super_admin')) {
            return $query->where('sensitivity', '!=', 'RESTRICTED');
        }

        $grants = $this->getActiveRoleGrants($user);
        if ($grants->isEmpty() && ! $activeAssignment) {
            // Default to own non-restricted tickets if no grants and no active assignment
            return $query
                ->where('sensitivity', '!=', 'RESTRICTED')
                ->where('created_by', $user->id);
        }

        $hasProvinceScope = false;
        $officeIds = [];
        $regionIds = [];
        $orgUnitIds = [];
        $organizationIds = [];

        foreach ($grants as $grant) {
            $scope = $grant->accessScope;
            if (! $scope) {
                continue;
            }

            match ($scope->scope_type) {
                'SYSTEM', 'PROVINCE' => $hasProvinceScope = true,
                'REGION' => $scope->region_id ? $regionIds[] = $scope->region_id : null,
                'OFFICE' => $scope->office_id ? $officeIds[] = $scope->office_id : null,
                'ORGANIZATION' => $scope->organization_id ? $organizationIds[] = $scope->organization_id : null,
                'ORG_UNIT' => $scope->org_unit_id ? $orgUnitIds[] = $scope->org_unit_id : null,
                default => null,
            };
        }

        if ($hasProvinceScope) {
            return $query->where('sensitivity', '!=', 'RESTRICTED');
        }

        if ($activeAssignment) {
            $officeIds[] = $activeAssignment->office_id;
            $orgUnitIds[] = $activeAssignment->org_unit_id;
            if ($activeAssignment->employee?->organization_id) {
                $organizationIds[] = $activeAssignment->employee->organization_id;
            }
        }

        $regionIds = array_unique(array_filter($regionIds));
        if (! empty($regionIds)) {
            $regionOfficeIds = Office::whereIn('region_id', $regionIds)->pluck('id')->all();
            $officeIds = array_merge($officeIds, $regionOfficeIds);
        }

        $officeIds = array_unique(array_filter($officeIds));
        $orgUnitIds = array_unique(array_filter($orgUnitIds));
        $organizationIds = array_unique(array_filter($organizationIds));

        return $query
            ->where('sensitivity', '!=', 'RESTRICTED')
            ->where(function (Builder $q) use ($user, $officeIds, $orgUnitIds, $organizationIds) {
                // CSO or office scope
                if (! empty($officeIds)) {
                    $q->orWhereIn('origin_office_id', $officeIds);
                }

                // PIC sub-tasks scope
                if (! empty($orgUnitIds) || ! empty($organizationIds)) {
                    $q->orWhereHas('tasks', function (Builder $tq) use ($orgUnitIds, $organizationIds) {
                        $tq->where(function (Builder $sub) use ($orgUnitIds, $organizationIds) {
                            if (! empty($orgUnitIds)) {
                                $sub->orWhereIn('target_org_unit_id', $orgUnitIds);
                            }
                            if (! empty($organizationIds)) {
                                $sub->orWhereIn('target_organization_id', $organizationIds);
                            }
                        });
                    });
                }

                // Creator or direct owner
                $q->orWhere('created_by', $user->id);
            });
    }
}
