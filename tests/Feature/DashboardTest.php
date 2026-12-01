<?php

declare(strict_types=1);

use App\Models\User;

test('guest diarahkan ke login saat mengakses dashboard', function () {
    $response = $this->get('/dashboard');

    $response->assertRedirect('/login');
});

test('pengguna terautentikasi dapat melihat dashboard dengan metrik KPI', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/dashboard');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Dashboard/Index')
        ->has('metrics')
        ->has('trends')
        ->has('category_breakdown')
        ->has('recent_tickets')
    );
});
