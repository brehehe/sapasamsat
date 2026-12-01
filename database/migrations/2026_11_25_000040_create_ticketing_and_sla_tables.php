<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('parent_id')->nullable();
            $table->foreignUuid('default_organization_id')->nullable()->constrained('organizations')->nullOnDelete();
            $table->string('code', 50);
            $table->string('name', 150);
            $table->string('default_sensitivity', 20)->default('NORMAL'); // NORMAL, SENSITIVE, RESTRICTED
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique('code')->whereNull('deleted_at');
            $table->index(['parent_id', 'is_active']);
        });

        Schema::table('categories', function (Blueprint $table) {
            $table->foreign('parent_id')->references('id')->on('categories')->nullOnDelete();
        });

        Schema::create('routing_rules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('category_id')->constrained('categories')->cascadeOnDelete();
            $table->foreignUuid('origin_office_id')->nullable()->constrained('offices')->nullOnDelete();
            $table->foreignUuid('target_org_unit_id')->constrained('org_units')->cascadeOnDelete();
            $table->integer('priority')->default(1);
            $table->integer('version')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['category_id', 'origin_office_id', 'is_active', 'priority']);
        });

        Schema::create('complainants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->text('name'); // encrypted
            $table->text('phone_encrypted')->nullable();
            $table->char('phone_hash', 64)->nullable();
            $table->text('nik_encrypted')->nullable();
            $table->char('nik_hash', 64)->nullable();
            $table->timestampTz('consent_given_at')->nullable();
            $table->string('retention_class', 30)->default('STANDARD');
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index('phone_hash');
            $table->index('nik_hash');
        });

        Schema::create('ticket_sequences', function (Blueprint $table) {
            $table->foreignUuid('office_id')->constrained('offices')->cascadeOnDelete();
            $table->date('sequence_date');
            $table->integer('last_value')->default(0);

            $table->primary(['office_id', 'sequence_date']);
        });

        Schema::create('business_calendars', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100);
            $table->string('timezone', 50)->default('Asia/Jakarta');
            $table->jsonb('working_hours'); // e.g. {"mon":{"start":"08:00","end":"15:00"}, ...}
            $table->jsonb('holiday_dates')->nullable(); // array of dates
            $table->boolean('is_default')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();
        });

        Schema::create('sla_policies', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->integer('version')->default(1);
            $table->string('name', 150);
            $table->foreignUuid('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('priority', 20)->nullable(); // LOW, NORMAL, HIGH, URGENT
            $table->integer('response_target_minutes')->default(120); // 2 jam
            $table->integer('resolution_target_minutes')->default(1440); // 24 jam kerja
            $table->foreignUuid('business_calendar_id')->constrained('business_calendars')->cascadeOnDelete();
            $table->jsonb('pause_rules')->nullable();
            $table->timestampTz('effective_from');
            $table->timestampTz('effective_to')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['is_active', 'effective_from', 'effective_to']);
        });

        Schema::create('tickets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('public_number', 40);
            $table->foreignUuid('origin_office_id')->constrained('offices')->cascadeOnDelete();
            $table->foreignUuid('complainant_id')->nullable()->constrained('complainants')->nullOnDelete();
            $table->foreignUuid('created_by')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('owner_assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->foreignUuid('category_id')->constrained('categories')->cascadeOnDelete();
            $table->string('service_type', 30)->default('COMPLAINT'); // COMPLAINT, CONSULTATION, ASSISTANCE
            $table->string('channel', 30)->default('WALK_IN'); // WALK_IN, PHONE, WHATSAPP, PORTAL
            $table->string('subject', 255);
            $table->text('description');
            $table->string('priority', 20)->default('NORMAL'); // LOW, NORMAL, HIGH, URGENT
            $table->string('sensitivity', 20)->default('NORMAL'); // NORMAL, SENSITIVE, RESTRICTED
            $table->string('status', 30)->default('OPEN'); // OPEN, ASSIGNED, IN_PROGRESS, PENDING, RESOLVED, CLOSED, REOPENED, CANCELLED
            $table->boolean('is_overdue')->default(false);
            $table->boolean('is_escalated')->default(false);
            $table->boolean('is_test_data')->default(false);
            $table->integer('version')->default(1);
            $table->text('resolution_summary')->nullable();
            $table->timestampTz('opened_at');
            $table->timestampTz('first_responded_at')->nullable();
            $table->timestampTz('resolved_at')->nullable();
            $table->timestampTz('closed_at')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique('public_number')->whereNull('deleted_at');
            $table->index(['origin_office_id', 'status', 'opened_at']);
            $table->index(['category_id', 'opened_at']);
            $table->index(['owner_assignment_id', 'status']);
        });

        Schema::create('ticket_tasks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignUuid('target_organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignUuid('target_org_unit_id')->constrained('org_units')->cascadeOnDelete();
            $table->string('subject', 255);
            $table->text('instruction')->nullable();
            $table->boolean('is_required')->default(true);
            $table->string('status', 30)->default('OPEN'); // OPEN, ASSIGNED, IN_PROGRESS, PENDING, RESOLVED, CANCELLED
            $table->text('resolution_note')->nullable();
            $table->timestampTz('resolved_at')->nullable();
            $table->integer('version')->default(1);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['ticket_id', 'status', 'is_required']);
            $table->index(['target_org_unit_id', 'status']);
        });

        Schema::create('task_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('task_id')->constrained('ticket_tasks')->cascadeOnDelete();
            $table->foreignUuid('assignee_assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->foreignUuid('assigned_by')->constrained('users')->cascadeOnDelete();
            $table->timestampTz('assigned_at');
            $table->timestampTz('ended_at')->nullable();
            $table->text('reason')->nullable();

            $table->index(['assignee_assignment_id', 'ended_at']);
            $table->index(['task_id', 'assigned_at']);
        });

        Schema::create('ticket_events', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignUuid('task_id')->nullable()->constrained('ticket_tasks')->nullOnDelete();
            $table->foreignUuid('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->jsonb('actor_assignment_snapshot')->nullable();
            $table->string('event_type', 50); // TICKET_OPENED, ASSIGNED, STATUS_CHANGED, etc.
            $table->string('from_status', 30)->nullable();
            $table->string('to_status', 30)->nullable();
            $table->string('visibility', 20)->default('INTERNAL'); // INTERNAL, PUBLIC
            $table->jsonb('metadata')->nullable();
            $table->timestampTz('created_at');

            $table->index(['ticket_id', 'created_at']);
            $table->index(['ticket_id', 'visibility', 'created_at']);
        });

        Schema::create('ticket_comments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignUuid('task_id')->nullable()->constrained('ticket_tasks')->nullOnDelete();
            $table->foreignUuid('author_user_id')->constrained('users')->cascadeOnDelete();
            $table->text('body');
            $table->string('visibility', 20)->default('INTERNAL'); // INTERNAL, AGENCY_ONLY, PUBLIC
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['ticket_id', 'visibility', 'created_at']);
        });

        Schema::create('attachments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignUuid('task_id')->nullable()->constrained('ticket_tasks')->nullOnDelete();
            $table->foreignUuid('comment_id')->nullable()->constrained('ticket_comments')->nullOnDelete();
            $table->foreignUuid('uploader_id')->constrained('users')->cascadeOnDelete();
            $table->string('disk', 30)->default('private');
            $table->string('object_key', 255);
            $table->string('original_name_masked', 150);
            $table->string('mime_type', 100);
            $table->bigInteger('size_bytes');
            $table->char('sha256', 64)->nullable();
            $table->string('scan_status', 20)->default('CLEAN'); // PENDING, CLEAN, QUARANTINED
            $table->string('visibility', 20)->default('INTERNAL');
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['ticket_id', 'scan_status']);
        });

        Schema::create('sla_cycles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->nullable()->constrained('tickets')->cascadeOnDelete();
            $table->foreignUuid('task_id')->nullable()->constrained('ticket_tasks')->cascadeOnDelete();
            $table->foreignUuid('sla_policy_id')->constrained('sla_policies')->cascadeOnDelete();
            $table->integer('policy_version')->default(1);
            $table->integer('cycle_no')->default(1);
            $table->timestampTz('started_at');
            $table->timestampTz('response_due_at');
            $table->timestampTz('resolution_due_at');
            $table->timestampTz('first_response_at')->nullable();
            $table->integer('paused_total_seconds')->default(0);
            $table->timestampTz('breach_at')->nullable();
            $table->timestampTz('ended_at')->nullable();

            $table->index(['resolution_due_at', 'ended_at', 'breach_at']);
            $table->index(['ticket_id', 'cycle_no']);
        });

        Schema::create('sla_pauses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('sla_cycle_id')->constrained('sla_cycles')->cascadeOnDelete();
            $table->timestampTz('started_at');
            $table->timestampTz('ended_at')->nullable();
            $table->string('reason', 150);
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();

            $table->index(['sla_cycle_id', 'ended_at']);
        });

        Schema::create('escalations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignUuid('task_id')->nullable()->constrained('ticket_tasks')->nullOnDelete();
            $table->foreignUuid('sla_cycle_id')->nullable()->constrained('sla_cycles')->nullOnDelete();
            $table->integer('level')->default(1);
            $table->string('trigger_type', 30); // THRESHOLD_75, THRESHOLD_90, BREACH, MANUAL
            $table->foreignUuid('target_assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->text('reason');
            $table->string('status', 30)->default('OPEN'); // OPEN, ACKNOWLEDGED, RESOLVED
            $table->string('dedup_key', 120)->unique();
            $table->timestampTz('triggered_at');

            $table->index(['target_assignment_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('escalations');
        Schema::dropIfExists('sla_pauses');
        Schema::dropIfExists('sla_cycles');
        Schema::dropIfExists('attachments');
        Schema::dropIfExists('ticket_comments');
        Schema::dropIfExists('ticket_events');
        Schema::dropIfExists('task_assignments');
        Schema::dropIfExists('ticket_tasks');
        Schema::dropIfExists('tickets');
        Schema::dropIfExists('sla_policies');
        Schema::dropIfExists('business_calendars');
        Schema::dropIfExists('ticket_sequences');
        Schema::dropIfExists('complainants');
        Schema::dropIfExists('routing_rules');
        Schema::dropIfExists('categories');
    }
};
