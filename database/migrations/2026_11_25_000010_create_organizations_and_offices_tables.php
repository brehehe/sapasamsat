<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('code', 32);
            $table->string('name', 150);
            $table->string('type', 32); // POLRI, BAPENDA, JASA_RAHARJA, PEMPROV
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique('code')->whereNull('deleted_at');
        });

        Schema::create('regions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('parent_id')->nullable();
            $table->string('code', 32);
            $table->string('name', 150);
            $table->string('level', 32); // PROVINCE, KOORWIL, KAB_KOTA
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique('code')->whereNull('deleted_at');
            $table->index(['parent_id', 'is_active']);
        });

        Schema::table('regions', function (Blueprint $table) {
            $table->foreign('parent_id')->references('id')->on('regions')->nullOnDelete();
        });

        Schema::create('offices', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('region_id')->constrained('regions')->cascadeOnDelete();
            $table->string('code', 32);
            $table->string('name', 150);
            $table->text('address')->nullable();
            $table->string('timezone', 50)->default('Asia/Jakarta');
            $table->jsonb('service_hours')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique('code')->whereNull('deleted_at');
            $table->index(['region_id', 'is_active']);
        });

        Schema::create('office_organizations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('office_id')->constrained('offices')->cascadeOnDelete();
            $table->foreignUuid('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['office_id', 'organization_id', 'effective_to']);
        });

        Schema::create('org_units', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->uuid('parent_id')->nullable();
            $table->string('code', 32);
            $table->string('name', 150);
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique(['organization_id', 'code'])->whereNull('deleted_at');
            $table->index(['organization_id', 'parent_id', 'is_active']);
        });

        Schema::table('org_units', function (Blueprint $table) {
            $table->foreign('parent_id')->references('id')->on('org_units')->nullOnDelete();
        });

        Schema::create('positions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('name', 150);
            $table->string('type', 32); // STRUCTURAL, FUNCTIONAL
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['organization_id', 'is_active']);
        });

        Schema::create('ranks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('code', 32);
            $table->string('name', 150);
            $table->integer('sort_order')->default(0);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['organization_id', 'sort_order']);
        });

        Schema::create('employees', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignUuid('rank_id')->nullable()->constrained('ranks')->nullOnDelete();
            $table->text('employee_ref'); // encrypted NIP / NRP
            $table->char('employee_ref_hash', 64);
            $table->string('full_name', 150);
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique(['organization_id', 'employee_ref_hash'])->whereNull('deleted_at');
            $table->index(['organization_id', 'is_active']);
        });

        Schema::create('assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignUuid('office_id')->constrained('offices')->cascadeOnDelete();
            $table->foreignUuid('org_unit_id')->constrained('org_units')->cascadeOnDelete();
            $table->foreignUuid('position_id')->constrained('positions')->cascadeOnDelete();
            $table->uuid('supervisor_assignment_id')->nullable();
            $table->boolean('is_primary')->default(true);
            $table->timestampTz('effective_from');
            $table->timestampTz('effective_to')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['employee_id', 'effective_from', 'effective_to']);
            $table->index(['office_id', 'org_unit_id']);
            $table->index('supervisor_assignment_id');
        });

        Schema::table('assignments', function (Blueprint $table) {
            $table->foreign('supervisor_assignment_id')->references('id')->on('assignments')->nullOnDelete();
        });

        Schema::create('coordination_links', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('from_unit_id')->constrained('org_units')->cascadeOnDelete();
            $table->foreignUuid('to_unit_id')->constrained('org_units')->cascadeOnDelete();
            $table->string('purpose', 150);
            $table->timestampTz('effective_from');
            $table->timestampTz('effective_to')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['from_unit_id', 'to_unit_id']);
        });

        Schema::create('delegations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('grantor_assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->foreignUuid('delegate_assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->uuid('scope_id')->nullable();
            $table->jsonb('permission_subset')->nullable();
            $table->timestampTz('starts_at');
            $table->timestampTz('ends_at');
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status', 32)->default('ACTIVE'); // PENDING, ACTIVE, REVOKED, EXPIRED
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['delegate_assignment_id', 'status', 'starts_at', 'ends_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delegations');
        Schema::dropIfExists('coordination_links');
        Schema::dropIfExists('assignments');
        Schema::dropIfExists('employees');
        Schema::dropIfExists('ranks');
        Schema::dropIfExists('positions');
        Schema::dropIfExists('org_units');
        Schema::dropIfExists('office_organizations');
        Schema::dropIfExists('offices');
        Schema::dropIfExists('regions');
        Schema::dropIfExists('organizations');
    }
};
