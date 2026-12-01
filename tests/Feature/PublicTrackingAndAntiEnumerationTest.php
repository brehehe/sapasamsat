<?php

declare(strict_types=1);

use App\Models\Ticket;
use Illuminate\Support\Facades\RateLimiter;

test('portal tracking publik dapat diakses oleh publik tanpa login', function () {
    $response = $this->get('/public/track');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Public/Track'));
});

test('pelacakan dengan nomor tiket valid menampilkan detail status dan timeline', function () {
    $ticket = Ticket::first();

    $response = $this->get('/public/track?ticket_number='.$ticket->public_number);

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Track')
        ->has('ticket')
        ->where('ticket.public_number', $ticket->public_number)
        ->where('errorMessage', null)
    );
});

test('anti-enumeration: nomor tiket yang tidak ada menghasilkan pesan generik aman', function () {
    $response = $this->get('/public/track?ticket_number=NONEXISTENT-99999');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Track')
        ->where('ticket', null)
        ->where('errorMessage', 'Data tiket aduan tidak ditemukan atau nomor verifikasi tidak cocok. Pastikan nomor tiket terdaftar dengan benar.')
    );
});

test('anti-enumeration: nomor tiket valid dengan 4 digit HP salah menghasilkan pesan generik yang sama', function () {
    $ticket = Ticket::first();

    // Berikan nomor HP verifikasi yang salah (9999)
    $response = $this->get("/public/track?ticket_number={$ticket->public_number}&phone_last4=9999");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Track')
        ->where('ticket', null)
        ->where('errorMessage', 'Data tiket aduan tidak ditemukan atau nomor verifikasi tidak cocok. Pastikan nomor tiket terdaftar dengan benar.')
    );
});

test('rate limiting membatasi brute force pelacakan publik setelah 10 kali percobaan per menit', function () {
    RateLimiter::clear('public-track:127.0.0.1:TEST-THROTTLE');

    // Buat 10 request awal
    for ($i = 0; $i < 10; $i++) {
        $this->get('/public/track?ticket_number=TEST-THROTTLE');
    }

    // Request ke-11 harus dibatasi rate limiter
    $response = $this->get('/public/track?ticket_number=TEST-THROTTLE');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Track')
        ->where('ticket', null)
        ->where('errorMessage', fn ($msg) => str_contains((string) $msg, 'Terlalu banyak permintaan pengecekan status'))
    );
});
