<?php

declare(strict_types=1);

use App\Models\AuditLog;
use App\Models\Escalation;
use App\Models\Faq;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Position;
use App\Models\Region;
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

test('admin dapat menambah dan mengubah kantor samsat serta unit kerja', function () {
    $admin = User::where('login_id', 'admin')->first();
    $region = Region::first();
    $org = Organization::first();

    $createOffice = $this->actingAs($admin)->post('/organization/offices', [
        'region_id' => $region->id,
        'code' => 'SBY-UJI-'.uniqid(),
        'name' => 'Samsat Uji Coba',
        'address' => 'Jl. Uji Coba No. 1',
        'is_active' => true,
    ]);
    $createOffice->assertRedirect();
    $createOffice->assertSessionHasNoErrors();

    $office = Office::where('name', 'Samsat Uji Coba')->latest('created_at')->first();
    expect($office)->not->toBeNull();

    $updateOffice = $this->actingAs($admin)->put("/organization/offices/{$office->id}", [
        'region_id' => $region->id,
        'code' => $office->code,
        'name' => 'Samsat Uji Coba Diperbarui',
        'address' => 'Jl. Uji Coba No. 2',
        'is_active' => true,
    ]);
    $updateOffice->assertRedirect();
    expect($office->fresh()->name)->toBe('Samsat Uji Coba Diperbarui');

    $createUnit = $this->actingAs($admin)->post('/organization/units', [
        'organization_id' => $org->id,
        'code' => 'UNIT-UJI-'.uniqid(),
        'name' => 'Unit Loket Uji',
        'is_active' => true,
    ]);
    $createUnit->assertRedirect();
    $unit = OrgUnit::where('name', 'Unit Loket Uji')->latest('created_at')->first();
    expect($unit)->not->toBeNull();
});

test('admin dapat menambah, mengubah, dan menangguhkan pengguna', function () {
    $admin = User::where('login_id', 'admin')->first();
    $org = Organization::first();
    $office = Office::first();
    $unit = OrgUnit::first();
    $pos = Position::first();
    $unique = uniqid();

    $createUser = $this->actingAs($admin)->post('/admin/users', [
        'name' => 'Petugas Baru Uji',
        'login_id' => 'petugas.uji.'.$unique,
        'email' => "petugas.{$unique}@samsat.jatimprov.go.id",
        'password' => 'password123',
        'employee_ref' => 'NIP-'.$unique,
        'organization_id' => $org->id,
        'office_id' => $office->id,
        'org_unit_id' => $unit->id,
        'position_id' => $pos->id,
        'role' => 'cso',
    ]);
    $createUser->assertRedirect();
    $createUser->assertSessionHasNoErrors();

    $created = User::where('login_id', 'petugas.uji.'.$unique)->first();
    expect($created)->not->toBeNull();
    expect($created->hasRole('cso'))->toBeTrue();

    $toggle = $this->actingAs($admin)->patch("/admin/users/{$created->id}/toggle-status");
    $toggle->assertRedirect();
    expect($created->fresh()->status)->toBe('SUSPENDED');
});

test('admin dapat mengelola master faq dan tampil di halaman faq publik', function () {
    $admin = User::where('login_id', 'admin')->first();

    $index = $this->actingAs($admin)->get('/admin/faqs');
    $index->assertStatus(200);
    $index->assertInertia(fn ($page) => $page
        ->component('Admin/Faqs/Index')
        ->has('faqs')
        ->has('stats')
    );

    $create = $this->actingAs($admin)->post('/admin/faqs', [
        'category' => 'Umum',
        'question' => 'Apakah bisa bayar pajak secara online?',
        'answer' => 'Ya, dapat menggunakan aplikasi SIGNAL atau e-Samsat Jawa Timur.',
        'sort_order' => 10,
        'is_active' => true,
    ]);
    $create->assertRedirect();
    $create->assertSessionHasNoErrors();

    $faq = Faq::where('question', 'Apakah bisa bayar pajak secara online?')->first();
    expect($faq)->not->toBeNull();

    $update = $this->actingAs($admin)->put("/admin/faqs/{$faq->id}", [
        'category' => 'Pajak & PKB',
        'question' => 'Apakah bisa bayar pajak secara online?',
        'answer' => 'Ya, gunakan aplikasi resmi SIGNAL atau Samsat Jatim.',
        'sort_order' => 10,
        'is_active' => true,
    ]);
    $update->assertRedirect();
    expect($faq->fresh()->category)->toBe('Pajak & PKB');

    $publicFaq = $this->get('/public/faq');
    $publicFaq->assertStatus(200);
    $publicFaq->assertSee('Apakah bisa bayar pajak secara online?');
});
