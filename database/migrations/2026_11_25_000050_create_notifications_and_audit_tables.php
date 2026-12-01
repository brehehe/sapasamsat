<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('outbox_events', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('event_type', 100);
            $table->jsonb('payload');
            $table->string('status', 30)->default('PENDING'); // PENDING, PROCESSING, SENT, FAILED
            $table->integer('retry_count')->default(0);
            $table->timestampTz('next_attempt_at')->nullable();
            $table->timestampsTz();

            $table->index(['status', 'next_attempt_at']);
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('recipient_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('ticket_id')->nullable()->constrained('tickets')->nullOnDelete();
            $table->string('channel', 30)->default('IN_APP'); // IN_APP, EMAIL, WHATSAPP
            $table->string('title', 150);
            $table->text('body_summary');
            $table->string('action_url', 255)->nullable();
            $table->string('dedup_key', 120)->nullable();
            $table->timestampTz('read_at')->nullable();
            $table->timestampTz('sent_at')->nullable();
            $table->string('status', 30)->default('SENT');
            $table->timestampsTz();

            $table->unique('dedup_key')->whereNotNull('dedup_key');
            $table->index(['recipient_user_id', 'read_at', 'created_at']);
        });

        Schema::create('report_jobs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('requested_by')->constrained('users')->cascadeOnDelete();
            $table->jsonb('scope_snapshot');
            $table->jsonb('filters');
            $table->string('format', 10)->default('XLSX'); // XLSX, PDF
            $table->string('status', 30)->default('QUEUED'); // QUEUED, PROCESSING, READY, FAILED
            $table->string('object_key', 255)->nullable();
            $table->timestampTz('expires_at')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['requested_by', 'created_at']);
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 80);
            $table->string('resource_type', 80);
            $table->uuid('resource_id')->nullable();
            $table->jsonb('scope_snapshot')->nullable();
            $table->jsonb('masked_diff')->nullable();
            $table->string('outcome', 20)->default('SUCCESS'); // SUCCESS, DENIED, ERROR
            $table->uuid('request_id')->nullable();
            $table->ipAddress('ip_address')->nullable();
            $table->timestampTz('created_at');

            $table->index(['resource_type', 'resource_id', 'created_at']);
            $table->index(['actor_user_id', 'created_at']);
            $table->index(['action', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('report_jobs');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('outbox_events');
    }
};
