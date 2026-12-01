<?php

declare(strict_types=1);

use App\Models\User;

test('guest dapat melihat halaman login', function () {
    $response = $this->get('/login');

    $response->assertStatus(200);
});

test('pengguna dapat login menggunakan login_id dan password yang benar', function () {
    $response = $this->post('/login', [
        'login' => 'ahmad.fauzi',
        'password' => 'password123',
    ]);

    $response->assertRedirect('/dashboard');
    $this->assertAuthenticated();
});

test('login gagal jika password salah', function () {
    $response = $this->post('/login', [
        'login' => 'ahmad.fauzi',
        'password' => 'passwordsalah',
    ]);

    $response->assertSessionHasErrors('login');
    $this->assertGuest();
});

test('pengguna dapat logout dengan sukses', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->post('/logout');

    $response->assertRedirect('/login');
    $this->assertGuest();
});
