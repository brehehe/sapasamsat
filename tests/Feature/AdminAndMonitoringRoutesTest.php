<?php

declare(strict_types=1);

use App\Models\AuditLog;
use App\Models\Escalation;
use App\Models\Ticket;
use App\Models\User;

test('guest ditolak saat mengakses rute monitoring dan admin', function () {
    $this->get('/tasks')->assertRedirect('/login');
    $this->get('/escalations')->assertRedirect('/login');
    $this->get('/organization')->assertRedirect('/login');
    $this->get('/admin/users')->assertRedirect('/login');
    $this->get('/admin/audit-logs')->assertRedirect('/login');
});

test('pengguna terautentikasi dapat mengakses antrean tugas PIC', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/tasks');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Tasks/Index')
        ->has('tasks')
    );
});

test('pengguna terautentikasi dapat mengakses monitoring eskalasi SLA', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/escalations');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Escalations/Index')
        ->has('escalations')
        ->has('stats')
        ->has('filters')
    );
});

test('pimpinan dapat memberikan atensi terhadap eskalasi', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $ticket = Ticket::first();
    $assignment = $user->assignments()->first();

    $escalation = Escalation::create([
        'ticket_id' => $ticket->id,
        'target_assignment_id' => $assignment->id,
        'level' => 1,
        'trigger_type' => 'THRESHOLD_75',
        'reason' => 'Uji coba eskalasi SLA 75%',
        'status' => 'PENDING',
        'dedup_key' => 'TEST-ESC-'.uniqid(),
        'triggered_at' => now(),
    ]);

    $response = $this->actingAs($user)->post("/escalations/{$escalation->id}/acknowledge");

    $response->assertRedirect();
    $response->assertSessionHas('toast.type', 'success');

    expect($escalation->fresh()->status)->toBe('ACKNOWLEDGED');
});

test('pengguna terautentikasi dapat mengakses master organisasi dan kantor samsat', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/organization');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Organization/Index')
        ->has('organizations')
        ->has('offices')
        ->has('units')
    );
});

test('pengguna terautentikasi dapat mengakses manajemen pengguna', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/admin/users');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Admin/Users/Index')
        ->has('users')
        ->has('stats')
        ->has('filters')
    );
});

test('pengguna terautentikasi dapat mengakses jejak audit log sistem', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    // Buat audit log dummy
    AuditLog::create([
        'actor_user_id' => $user->id,
        'action' => 'TEST_AUDIT_ACCESS',
        'resource_type' => 'TICKET',
        'outcome' => 'SUCCESS',
        'ip_address' => '127.0.0.1',
        'created_at' => now(),
    ]);

    $response = $this->actingAs($user)->get('/admin/audit-logs');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Admin/AuditLogs/Index')
        ->has('logs')
        ->has('stats')
        ->has('filters')
    );
});
