<?php

declare(strict_types=1);

use App\Models\User;

test('halaman utama menampilkan portal resmi layanan publik sapa samsat', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Welcome')
        ->where('isAuthenticated', false)
        ->has('stats')
        ->has('offices')
        ->has('categories')
    );
});

test('pengguna terautentikasi yang membuka beranda publik melihat status terautentikasi', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Welcome')
        ->where('isAuthenticated', true)
    );
});

test('halaman faq publik tidak menggunakan layout admin dan dapat mengirim survei publik', function () {
    $response = $this->get('/public/faq');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Public/FaqSurvei')
        ->where('isPublic', true)
        ->has('faqs')
    );

    $surveyResponse = $this->post('/public/faq/survey', [
        'rating' => 5,
        'feedback' => 'Pelayanan publik sangat informatif.',
    ]);

    $surveyResponse->assertRedirect();
    $surveyResponse->assertSessionHas('toast');
});
