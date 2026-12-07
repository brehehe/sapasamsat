<?php

declare(strict_types=1);

use App\Models\User;

test('guest ditolak saat mengakses rute analitik dan manajemen', function () {
    $this->get('/analytics')->assertRedirect('/login');
    $this->get('/data-mining')->assertRedirect('/login');
    $this->get('/merit-system')->assertRedirect('/login');
    $this->get('/integration')->assertRedirect('/login');
    $this->get('/settings')->assertRedirect('/login');
    $this->get('/service-schedule')->assertRedirect('/login');
    $this->get('/ikm')->assertRedirect('/login');
});

test('pengguna terautentikasi dapat mengakses jadwal layanan dan survei ikm', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $scheduleResponse = $this->actingAs($user)->get('/service-schedule');
    $scheduleResponse->assertStatus(200);
    $scheduleResponse->assertInertia(fn ($page) => $page
        ->component('ServiceSchedule/Index')
        ->has('offices')
        ->has('channels')
        ->has('serviceStandards')
    );

    $ikmResponse = $this->actingAs($user)->get('/ikm');
    $ikmResponse->assertStatus(200);
    $ikmResponse->assertInertia(fn ($page) => $page
        ->component('Ikm/Index')
        ->has('summary')
        ->has('elements')
        ->has('recentFeedbacks')
    );
});

test('pengguna terautentikasi dapat mengakses dashboard analitik terpisah', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/analytics');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Analytics/Index')
        ->has('metrics')
        ->has('trends')
        ->has('categories')
        ->has('offices')
    );
});

test('pengguna terautentikasi dapat mengakses data mining system terpisah', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/data-mining');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('DataMining/Index')
        ->has('insights')
        ->has('topics')
        ->has('totalSample')
        ->has('hourlyDistribution')
        ->has('bottlenecks')
        ->has('recommendations')
    );
});

test('pengguna terautentikasi dapat mengakses merit system petugas terpisah', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/merit-system');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Merit/Index')
        ->has('leaderboard')
        ->has('stats')
        ->has('formulaWeights')
    );
});

test('pengguna terautentikasi dapat mengakses pusat integrasi data samsat terpisah', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/integration');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Integration/Index')
        ->has('gateways')
        ->has('recentQueries')
        ->has('stats')
    );

    // Live AJAX health check endpoint
    $apiResponse = $this->actingAs($user)->getJson('/integration/check?nopol=L1234AB');
    $apiResponse->assertStatus(200);
    $apiResponse->assertJsonStructure([
        'success',
        'nopol',
        'polri',
        'bapenda',
        'jasa_raharja',
    ]);
});

test('pengguna terautentikasi dapat mengakses pengaturan sistem terpisah dan memperbarui setelan', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/settings');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Settings/Index')
        ->has('settings')
    );

    $updateResponse = $this->actingAs($user)->post('/settings', [
        'operating_hours' => [
            'start' => '08:00',
            'end' => '15:00',
        ],
        'sla_thresholds' => [
            'level_1_percent' => 75,
            'level_2_percent' => 90,
        ],
        'notifications' => [
            'whatsapp_enabled' => true,
            'email_enabled' => true,
            'in_app_enabled' => true,
        ],
        'privacy_security' => [
            'masking_nik' => true,
            'masking_phone' => true,
        ],
    ]);

    $updateResponse->assertRedirect();
    $updateResponse->assertSessionHas('toast');
});
