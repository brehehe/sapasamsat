<?php

declare(strict_types=1);

use App\Models\Category;
use App\Models\Office;
use App\Models\Ticket;
use App\Models\User;

test('pengguna dapat melihat daftar tiket aduan', function () {
    $user = User::whereIn('login_id', ['admin', 'budi.winarno'])->first();

    $response = $this->actingAs($user)->get('/tickets');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Tickets/Index')
        ->has('tickets.data')
    );
});

test('cso dapat membuka halaman formulir buat tiket baru', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();

    $response = $this->actingAs($user)->get('/tickets/create');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Tickets/Create')
        ->has('categories')
        ->has('offices')
    );
});

test('cso dapat membuat tiket baru melalui intake form', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $category = Category::where('is_active', true)->first();
    $office = Office::where('is_active', true)->first();

    $payload = [
        'complainant' => [
            'name' => 'Bambang Pamungkas',
            'phone' => '081234567899',
            'nik' => '3578010101900009',
            'email' => 'bambang@example.com',
            'address' => 'Jl. Gubeng Kertajaya No. 10, Surabaya',
        ],
        'category_id' => $category->id,
        'office_id' => $office->id,
        'channel' => 'WALK_IN',
        'service_type' => 'COMPLAINT',
        'priority' => 'HIGH',
        'title' => 'Keterlambatan Penerbitan STNK Baru',
        'description' => 'Warga mengeluhkan STNK yang belum selesai dicetak setelah 14 hari pengajuan di loket.',
    ];

    $response = $this->actingAs($user)->post('/tickets', $payload);
    if ($response->getStatusCode() >= 400) {
        throw $response->exception ?? new Exception('Failed with '.$response->getStatusCode());
    }
    expect($response->getStatusCode())->toBe(302);
    $response->assertSessionHasNoErrors();

    $ticket = Ticket::where('subject', 'Keterlambatan Penerbitan STNK Baru')->latest()->first();
    expect($ticket)->not->toBeNull();
    expect(strtoupper($ticket->status))->toBe('OPEN');
    expect($ticket->public_number)->toStartWith('SAPA-');

    $response->assertRedirect('/tickets/'.$ticket->id);
});

test('detail tiket dapat ditampilkan dengan relasi lengkap', function () {
    $user = User::whereIn('login_id', ['admin', 'budi.winarno'])->first();
    $ticket = Ticket::latest()->first();

    $response = $this->actingAs($user)->get('/tickets/'.$ticket->id);

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Tickets/Show')
        ->has('ticket.id')
        ->has('ticket.tasks')
        ->has('ticket.events')
        ->has('ticket.comments')
    );
});

test('supervisor dapat melakukan transisi status tiket', function () {
    $supervisor = User::whereIn('login_id', ['admin', 'budi.winarno'])->first();
    $ticket = Ticket::where('status', 'OPEN')->first() ?? Ticket::latest()->first();

    $response = $this->actingAs($supervisor)->post('/tickets/'.$ticket->id.'/transition', [
        'target_status' => 'IN_PROGRESS',
        'notes' => 'Dokumen kelengkapan identitas dan nopol telah diverifikasi sesuai ketentuan.',
    ]);

    $response->assertRedirect();
});

test('petugas dapat mencari status tiket berdasarkan nomor tiket atau hash hp', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $ticket = Ticket::latest()->first();

    $response = $this->actingAs($user)->get('/tickets/status?search='.$ticket->public_number);
    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Tickets/Status')
        ->where('ticket.ticket_number', $ticket->ticket_number)
    );
});

test('petugas dapat mengirim catatan internal dan balasan warga pada tiket', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $officeId = $user->assignments()->first()?->office_id;
    $ticket = Ticket::where('origin_office_id', $officeId)->latest()->first() ?? Ticket::latest()->first();

    $response = $this->actingAs($user)->post("/tickets/{$ticket->id}/comments", [
        'type' => 'internal',
        'body' => 'Catatan tindak lanjut koordinasi loket.',
    ]);

    $response->assertRedirect();
    $response->assertSessionHasNoErrors();
    expect($ticket->comments()->where('visibility', 'INTERNAL')->where('body', 'Catatan tindak lanjut koordinasi loket.')->exists())->toBeTrue();
});
