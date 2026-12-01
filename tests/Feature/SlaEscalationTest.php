<?php

declare(strict_types=1);

use App\Domain\Sla\SlaCycleManager;
use App\Models\Category;
use App\Models\Escalation;
use App\Models\Office;
use App\Models\SlaCycle;
use App\Models\SlaPolicy;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Artisan;

test('pembuatan tiket baru otomatis menginisialisasi siklus sla dengan target jatuh tempo', function () {
    $cso = User::where('login_id', 'ahmad.fauzi')->first();
    $category = Category::where('is_active', true)->first();
    $office = Office::where('is_active', true)->first();

    $response = $this->actingAs($cso)->post('/tickets', [
        'complainant' => [
            'name' => 'Kusuma Wardani',
            'phone' => '081299887766',
        ],
        'category_id' => $category->id,
        'office_id' => $office->id,
        'channel' => 'WALK_IN',
        'service_type' => 'COMPLAINT',
        'priority' => 'HIGH',
        'title' => 'Pengurusan Mutasi Berkas Terkendala',
        'description' => 'Warga mengajukan permohonan mutasi berkas namun nomor registrasi belum terverifikasi.',
    ]);

    $response->assertSessionHasNoErrors();
    $ticket = Ticket::where('subject', 'Pengurusan Mutasi Berkas Terkendala')->latest()->first();

    expect($ticket)->not->toBeNull();
    $cycle = SlaCycle::where('ticket_id', $ticket->id)->first();
    expect($cycle)->not->toBeNull();
    expect($cycle->response_due_at)->not->toBeNull();
    expect($cycle->resolution_due_at)->not->toBeNull();
    expect($cycle->ended_at)->toBeNull();
});

test('scheduler eskalasi mendeteksi pelanggaran breach dan bersifat idempotent tanpa duplikasi', function () {
    $cso = User::where('login_id', 'ahmad.fauzi')->first();
    $office = Office::first();
    $category = Category::first();

    // Buat tiket uji yang sengaja dibuka lampau sehingga resolution_due_at sudah lewat (breach)
    $ticket = Ticket::create([
        'public_number' => 'SAPA-TEST-'.uniqid(),
        'origin_office_id' => $office->id,
        'category_id' => $category->id,
        'created_by' => $cso->id,
        'owner_assignment_id' => $cso->assignments()->first()?->id ?? $office->assignments()->first()->id,
        'subject' => 'Tiket Uji Coba SLA Breach',
        'description' => 'Pengujian otomatis eskalasi SLA.',
        'service_type' => 'COMPLAINT',
        'channel' => 'WALK_IN',
        'status' => 'IN_PROGRESS',
        'priority' => 'HIGH',
        'opened_at' => Carbon::now()->subDays(5),
    ]);

    $policy = SlaPolicy::first();

    // Buat siklus SLA dengan resolution_due_at 2 hari yang lalu
    $cycle = SlaCycle::create([
        'ticket_id' => $ticket->id,
        'sla_policy_id' => $policy->id,
        'policy_version' => 1,
        'cycle_no' => 1,
        'started_at' => Carbon::now()->subDays(5),
        'response_due_at' => Carbon::now()->subDays(4),
        'resolution_due_at' => Carbon::now()->subDays(2),
        'paused_total_seconds' => 0,
    ]);

    // Jalankan scheduler pertama kali
    Artisan::call('sapa:check-sla-escalations');

    $ticket->refresh();
    $cycle->refresh();

    expect($ticket->is_overdue)->toBeTrue();
    expect($cycle->breach_at)->not->toBeNull();

    $escalationCount = Escalation::where('sla_cycle_id', $cycle->id)
        ->where('trigger_type', 'BREACH')
        ->count();
    expect($escalationCount)->toBe(1);

    // Jalankan scheduler kedua kali untuk menguji idempotensi (anti-duplikasi)
    Artisan::call('sapa:check-sla-escalations');

    $escalationCountSecondRun = Escalation::where('sla_cycle_id', $cycle->id)
        ->where('trigger_type', 'BREACH')
        ->count();
    expect($escalationCountSecondRun)->toBe(1); // Tetap 1, tidak boleh bertambah
});

test('siklus sla dapat dijeda saat pending dan dilanjutkan saat in progress', function () {
    $cso = User::where('login_id', 'ahmad.fauzi')->first();
    $ticket = Ticket::where('status', 'OPEN')->first() ?? Ticket::latest()->first();

    $slaManager = app(SlaCycleManager::class);
    $cycle = $slaManager->getActiveCycle($ticket) ?? $slaManager->startCycle($ticket);

    // 1. Jeda SLA saat PENDING
    $pause = $slaManager->pauseSla($ticket, 'Menunggu KTP Asli dari Pemohon');
    expect($pause)->not->toBeNull();
    expect($pause->ended_at)->toBeNull();

    // 2. Lanjutkan SLA saat IN_PROGRESS
    $slaManager->resumeSla($ticket);
    $pause->refresh();
    expect($pause->ended_at)->not->toBeNull();
    expect($cycle->fresh()->paused_total_seconds)->toBeGreaterThanOrEqual(0);
});
