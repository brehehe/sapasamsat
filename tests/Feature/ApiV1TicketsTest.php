<?php

declare(strict_types=1);

use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;

test('petugas dapat membuat tiket baru melalui API v1 sesuai kontrak perencanaan', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $category = Category::first();

    $response = $this->actingAs($user)->postJson('/api/v1/tickets', [
        'service_type' => 'COMPLAINT',
        'channel' => 'WALK_IN',
        'category_id' => $category->id,
        'subject' => 'Kendala verifikasi berkas mutasi masuk API test',
        'description' => 'Pelapor membawa berkas fiskal, namun data blokir belum sinkron di loket.',
        'priority' => 'NORMAL',
        'complainant' => [
            'name' => 'Pelapor Contoh API',
            'phone' => '081200000000',
            'consent_given' => true,
        ],
    ]);

    $response->assertStatus(201);
    $response->assertJsonStructure([
        'data' => [
            'id',
            'public_number',
            'status',
            'priority',
            'version',
            'opened_at',
            'sla' => [
                'response_due_at',
                'resolution_due_at',
            ],
        ],
    ]);

    $data = $response->json('data');
    expect($data['status'])->toBe('OPEN');
    expect($data['version'])->toBe(1);
    expect($data['public_number'])->toContain('SAPA-');
});

test('API v1 mengembalikan 409 VERSION_CONFLICT jika versi tiket tidak cocok', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $ticket = Ticket::first();

    // Kirim version = 999 padahal version aktual tiket adalah 1
    $response = $this->actingAs($user)->postJson("/api/v1/tickets/{$ticket->id}/transition", [
        'target_status' => 'IN_PROGRESS',
        'version' => 999,
        'notes' => 'Mencoba transisi dengan stale version',
    ]);

    $response->assertStatus(409);
    $response->assertJson([
        'error' => [
            'code' => 'VERSION_CONFLICT',
            'current_version' => $ticket->version,
        ],
    ]);
});

test('API v1 dapat melakukan transisi status tiket dengan version yang valid', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $category = Category::first();

    // Buat tiket baru untuk uji transisi
    $createResponse = $this->actingAs($user)->postJson('/api/v1/tickets', [
        'service_type' => 'COMPLAINT',
        'channel' => 'WALK_IN',
        'category_id' => $category->id,
        'subject' => 'Tiket Uji Transisi API',
        'description' => 'Deskripsi tiket pengujian transisi REST API v1.',
        'priority' => 'NORMAL',
        'complainant' => [
            'name' => 'Warga Uji',
            'phone' => '081234567890',
            'consent_given' => true,
        ],
    ]);

    $ticketId = $createResponse->json('data.id');
    $currentVersion = $createResponse->json('data.version');

    $transitionResponse = $this->actingAs($user)->postJson("/api/v1/tickets/{$ticketId}/transition", [
        'target_status' => 'IN_PROGRESS',
        'version' => $currentVersion,
        'notes' => 'Petugas mulai menangani aduan via API.',
    ]);

    $transitionResponse->assertStatus(200);
    $transitionResponse->assertJson([
        'data' => [
            'id' => $ticketId,
            'status' => 'IN_PROGRESS',
        ],
    ]);

    expect($transitionResponse->json('data.version'))->toBe($currentVersion + 1);
});

test('API v1 dapat mengambil detail tiket lengkap', function () {
    $user = User::where('login_id', 'ahmad.fauzi')->first();
    $ticket = Ticket::first();

    $response = $this->actingAs($user)->getJson("/api/v1/tickets/{$ticket->id}");

    $response->assertStatus(200);
    $response->assertJsonStructure([
        'data' => [
            'id',
            'public_number',
            'status',
            'priority',
            'subject',
            'description',
            'version',
            'complainant',
            'category',
            'office',
            'tasks',
        ],
    ]);
});
