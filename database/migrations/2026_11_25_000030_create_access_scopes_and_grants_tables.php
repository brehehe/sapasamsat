<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('access_scopes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100);
            $table->string('scope_type', 32); // SYSTEM, PROVINCE, REGION, OFFICE, ORGANIZATION, ORG_UNIT, OWN_TICKETS
            $table->foreignUuid('region_id')->nullable()->constrained('regions')->nullOnDelete();
            $table->foreignUuid('office_id')->nullable()->constrained('offices')->nullOnDelete();
            $table->foreignUuid('organization_id')->nullable()->constrained('organizations')->nullOnDelete();
            $table->foreignUuid('org_unit_id')->nullable()->constrained('org_units')->nullOnDelete();
            $table->boolean('include_descendants')->default(false);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['scope_type', 'office_id', 'organization_id']);
        });

        Schema::create('role_grants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('role_id')->constrained('roles')->cascadeOnDelete();
            $table->foreignUuid('assignment_id')->nullable()->constrained('assignments')->nullOnDelete();
            $table->foreignUuid('access_scope_id')->constrained('access_scopes')->cascadeOnDelete();
            $table->foreignUuid('granted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('valid_from');
            $table->timestampTz('valid_until')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['user_id', 'valid_from', 'valid_until']);
            $table->index(['assignment_id', 'role_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('role_grants');
        Schema::dropIfExists('access_scopes');
    }
};
