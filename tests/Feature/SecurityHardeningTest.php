<?php

declare(strict_types=1);

use App\Models\Category;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Position;
use App\Models\SatisfactionSurvey;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;

test('login menolak password backdoor demo dan menerapkan rate limiting', function () {
    $throttleKey = 'login:127.0.0.1:admin';
    RateLimiter::clear($throttleKey);

    $this->post('/login', [
        'login' => 'admin',
        'password' => 'password',
    ])->assertSessionHasErrors('login');
    $this->assertGuest();

    for ($i = 0; $i < 4; $i++) {
        $this->post('/login', [
            'login' => 'admin',
            'password' => 'salah',
        ]);
    }

    $response = $this->post('/login', [
        'login' => 'admin',
        'password' => 'password123',
    ]);

    $response->assertSessionHasErrors('login');
    $this->assertGuest();

    RateLimiter::clear($throttleKey);
});

test('pengguna non-admin ditolak mengakses pengaturan sistem dan audit log', function () {
    $cso = User::where('login_id', 'rina.sari')->first();

    $this->actingAs($cso)->get('/settings')->assertForbidden();
    $this->actingAs($cso)->post('/settings', [
        'operating_hours' => ['start' => '08:00', 'end' => '15:00'],
        'sla_thresholds' => ['level_1_percent' => 75, 'level_2_percent' => 90],
    ])->assertForbidden();
    $this->actingAs($cso)->get('/admin/audit-logs')->assertForbidden();
});

test('admin tingkat kantor tidak dapat membuat pengguna dengan role super_admin', function () {
    $supervisor = User::where('login_id', 'ahmad.fauzi')->first();
    $supervisor->assignRole('admin_samsat');

    $org = Organization::first();
    $office = Office::first();
    $unit = OrgUnit::first();
    $position = Position::first();

    $response = $this->actingAs($supervisor)->post('/admin/users', [
        'name' => 'Percobaan Eskalasi',
        'login_id' => 'eskalasi.test.'.uniqid(),
        'email' => 'eskalasi.'.uniqid().'@example.com',
        'password' => 'password123',
        'employee_ref' => 'EMP-'.uniqid(),
        'organization_id' => $org->id,
        'office_id' => $office->id,
        'org_unit_id' => $unit->id,
        'position_id' => $position->id,
        'role' => 'super_admin',
    ]);

    $response->assertForbidden();
});

test('survei IKM yang sudah dikirim tidak dapat ditimpa ulang', function () {
    $ticket = Ticket::first();
    $office = Office::first();
    $token = 'SURVEY-LOCK-'.uniqid();

    $survey = SatisfactionSurvey::create([
        'ticket_id' => $ticket->id,
        'office_id' => $office->id,
        'token' => $token,
        'speed_score' => 5,
        'access_score' => 5,
        'hospitality_score' => 5,
        'clarity_score' => 5,
        'quality_score' => 5,
        'overall_rating' => 5,
        'ikm_index' => 100.0,
        'feedback' => 'Sudah sangat baik.',
        'is_submitted' => true,
        'submitted_at' => now(),
    ]);

    $response = $this->post("/public/surveys/{$token}", [
        'speed_score' => 1,
        'access_score' => 1,
        'hospitality_score' => 1,
        'clarity_score' => 1,
        'quality_score' => 1,
        'feedback' => 'Ditulis ulang oleh pihak lain',
    ]);

    $response->assertSessionHas('toast.type', 'warning');
    $survey->refresh();
    expect((float) $survey->ikm_index)->toBe(100.0);
    expect($survey->feedback)->toBe('Sudah sangat baik.');
});

test('petugas lintas kantor ditolak mengakses tiket kantor lain via API v1 (anti-IDOR)', function () {
    $cso = User::where('login_id', 'rina.sari')->first();
    $otherOffice = Office::where('code', '!=', 'SBY-TIMUR')->first();
    $category = Category::first();
    $admin = User::where('login_id', 'admin')->first();

    $restrictedOfficeTicket = Ticket::create([
        'public_number' => 'SAPA-OTHER-'.uniqid(),
        'origin_office_id' => $otherOffice->id,
        'category_id' => $category->id,
        'created_by' => $admin->id,
        'owner_assignment_id' => $admin->assignments()->first()->id,
        'service_type' => 'COMPLAINT',
        'channel' => 'WALK_IN',
        'subject' => 'Tiket Kantor Lain',
        'description' => 'Tiket ini berada di luar lingkup kantor CSO Surabaya Timur.',
        'priority' => 'NORMAL',
        'sensitivity' => 'NORMAL',
        'status' => 'OPEN',
        'version' => 1,
        'opened_at' => now(),
    ]);

    $this->actingAs($cso)
        ->getJson("/api/v1/tickets/{$restrictedOfficeTicket->id}")
        ->assertForbidden();
});
