<?php

declare(strict_types=1);

use App\Models\Category;
use App\Models\Office;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\DB;

test('halaman formulir pengaduan mandiri masyarakat dapat diakses tanpa login', function () {
    $response = $this->get('/public/tickets/create');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Public/CreateTicket')
        ->has('offices')
        ->has('categories')
    );
});

test('masyarakat dapat mengirimkan aduan mandiri dan menghasilkan tiket berstatus OPEN', function () {
    $office = Office::first();
    $category = Category::first();

    $response = $this->post('/public/tickets', [
        'complainant_name' => 'Budi Santoso Warga',
        'complainant_phone' => '081298765432',
        'complainant_nik' => '3578012345670001',
        'office_id' => $office->id,
        'category_id' => $category->id,
        'nopol' => 'L 9999 ZZ',
        'subject' => 'Kendala Loket Cek Fisik Pagi Hari',
        'description' => 'Antrean loket cek fisik menumpuk dan petugas loket belum membuka pelayanan pada pukul 08.00 WIB.',
        'consent' => true,
    ]);

    $response->assertSessionHasNoErrors();

    $ticket = Ticket::where('subject', 'ILIKE', '%Kendala Loket Cek Fisik Pagi Hari%')->latest('created_at')->first();
    expect($ticket)->not->toBeNull();
    expect($ticket->channel)->toBe('PORTAL');
    expect($ticket->status)->toBe('OPEN');
    expect($ticket->public_number)->not->toBeEmpty();

    // Verifikasi NIK & Nomor HP tersimpan dalam bentuk terenkripsi (bukan plaintext) di database
    $rawComplainant = DB::table('complainants')
        ->where('id', $ticket->complainant_id)
        ->first();
    expect($rawComplainant)->not->toBeNull();
    expect($rawComplainant->nik_encrypted)->not->toBe('3578012345670001');
    expect($rawComplainant->phone_encrypted)->not->toBe('081298765432');
    expect($rawComplainant->nik_hash)->toBe(hash('sha256', '3578012345670001'));

    $response->assertRedirect('/public/track?ticket_number='.$ticket->public_number);
});

test('pengaduan mandiri ke kantor yang belum memiliki PIC penempatan tetap berhasil dengan fallback owner', function () {
    $officeWithoutAssignment = Office::where('code', 'SBY-SELATAN')->first() ?? Office::orderByDesc('code')->first();
    $category = Category::first();

    $response = $this->post('/public/tickets', [
        'complainant_name' => 'Totiyono Nugroho',
        'complainant_phone' => '085656629097',
        'office_id' => $officeWithoutAssignment->id,
        'category_id' => $category->id,
        'nopol' => 'L13123',
        'subject' => 'DSD',
        'description' => 'DASD',
        'consent' => true,
    ]);

    $response->assertSessionHasNoErrors();
    $ticket = Ticket::where('subject', '[L13123] DSD')->latest('created_at')->first();
    expect($ticket)->not->toBeNull();
    expect($ticket->owner_assignment_id)->not->toBeNull();
    $response->assertRedirect('/public/track?ticket_number='.$ticket->public_number);
});

test('honeypot bot trap: bot yang mengisi field website di-redirect tanpa membuat tiket', function () {
    $initialCount = Ticket::count();
    $office = Office::first();
    $category = Category::first();

    $response = $this->post('/public/tickets', [
        'complainant_name' => 'Spam Bot',
        'complainant_phone' => '081200000000',
        'office_id' => $office->id,
        'category_id' => $category->id,
        'subject' => 'Buy cheap loans now',
        'description' => 'Visit my spam site for free money and spam content.',
        'consent' => true,
        'website' => 'http://spam-link-bot.com', // Bot honeypot trap
    ]);

    $response->assertRedirect('/public/track');
    expect(Ticket::count())->toBe($initialCount);
});

test('endpoint internal AI Assistant mengembalikan rekomendasi SOP dalam format JSON', function () {
    $user = User::first();

    $response = $this->actingAs($user)->postJson('/ai/assist', [
        'subject' => 'Balik nama motor bekas',
        'description' => 'Ingin tahu alur balik nama BBN-KB II motor second.',
    ]);

    $response->assertOk();
    $response->assertJsonStructure([
        'success',
        'data' => [
            'analysis_id',
            'category_code',
            'suggested_category',
            'suggested_agency',
            'confidence_score',
            'draft_solution',
        ],
    ]);
});

test('endpoint internal integrasi nopol mengembalikan data gabungan 3 gateway', function () {
    $user = User::first();

    $response = $this->actingAs($user)->getJson('/integration/check?nopol=L1234AB');

    $response->assertOk();
    $response->assertJsonStructure([
        'success',
        'data' => [
            'nopol',
            'polri',
            'bapenda',
            'jasa_raharja',
            'is_all_online',
        ],
    ]);
});
