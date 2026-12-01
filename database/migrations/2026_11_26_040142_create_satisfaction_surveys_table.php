<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('satisfaction_surveys', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('ticket_id')->nullable()->constrained('tickets')->nullOnDelete();
            $table->foreignUuid('office_id')->nullable()->constrained('offices')->nullOnDelete();
            $table->string('token', 64)->nullable()->unique();
            $table->smallInteger('overall_rating')->default(5);
            $table->smallInteger('speed_score')->default(5); // Kecepatan Layanan
            $table->smallInteger('access_score')->default(5); // Kemudahan Akses
            $table->smallInteger('hospitality_score')->default(5); // Keramahan Petugas
            $table->smallInteger('clarity_score')->default(5); // Kejelasan Informasi
            $table->smallInteger('quality_score')->default(5); // Kualitas Solusi
            $table->decimal('ikm_index', 5, 2)->default(95.20); // Skala 25 - 100
            $table->text('feedback')->nullable();
            $table->string('respondent_name_masked', 100)->nullable();
            $table->boolean('is_submitted')->default(true);
            $table->timestampTz('submitted_at')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['office_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('satisfaction_surveys');
    }
};
