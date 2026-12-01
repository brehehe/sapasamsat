<?php

declare(strict_types=1);

use App\Models\ReportJob;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

test('tamu diarahkan ke login saat mencoba mengakses /reports', function () {
    $response = $this->get('/reports');

    $response->assertRedirect('/login');
});

test('user terotentikasi dapat melihat halaman pusat laporan dan analitik', function () {
    $user = User::whereIn('login_id', ['admin', 'budi.winarno'])->first() ?? User::first();

    $response = $this->actingAs($user)->get('/reports');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Reports/Index')
        ->has('metrics')
        ->has('reportJobs')
        ->has('categories')
    );
});

test('user dapat membuat permintaan job ekspor data laporan dan menghasilkan status READY', function () {
    Storage::fake('local');
    $user = User::whereIn('login_id', ['admin', 'budi.winarno'])->first() ?? User::first();

    $response = $this->actingAs($user)->post('/reports', [
        'period_type' => 'bulanan',
        'format' => 'CSV',
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertSessionHas('toast');

    $job = ReportJob::where('requested_by', $user->id)->latest()->first();

    expect($job)->not->toBeNull();
    expect($job->status)->toBe('READY');
    expect($job->object_key)->not->toBeNull();
    expect(Storage::disk('local')->exists($job->object_key))->toBeTrue();
});

test('user dapat mengunduh berkas hasil job ekspor yang sudah READY', function () {
    Storage::fake('local');
    $user = User::whereIn('login_id', ['admin', 'budi.winarno'])->first() ?? User::first();

    // Buat file fake di storage
    $fakePath = 'reports/test-export.csv';
    Storage::disk('local')->put($fakePath, "No;Nomor Tiket;Pelapor\n1;SAPA-001;Ahmad S.");

    $job = ReportJob::create([
        'requested_by' => $user->id,
        'scope_snapshot' => [],
        'filters' => ['format' => 'CSV'],
        'format' => 'CSV',
        'status' => 'READY',
        'object_key' => $fakePath,
    ]);

    $response = $this->actingAs($user)->get("/reports/{$job->id}/download");

    $response->assertOk();
    $response->assertHeader('content-disposition');
});

test('user dilarang mengunduh berkas job milik user lain kecuali super_admin', function () {
    Storage::fake('local');
    $userA = User::where('login_id', 'ahmad.fauzi')->first();
    $userB = User::where('login_id', 'rina.sari')->first();

    $fakePath = 'reports/secret-user-a.csv';
    Storage::disk('local')->put($fakePath, 'secret content');

    $job = ReportJob::create([
        'requested_by' => $userA->id,
        'scope_snapshot' => [],
        'filters' => ['format' => 'CSV'],
        'format' => 'CSV',
        'status' => 'READY',
        'object_key' => $fakePath,
    ]);

    // User B mencoba mengunduh job milik User A
    $response = $this->actingAs($userB)->get("/reports/{$job->id}/download");

    $response->assertForbidden();
});

test('user dapat mengunduh laporan periodik resmi instan format dokumen dan CSV', function () {
    $user = User::whereIn('login_id', ['admin', 'budi.winarno'])->first() ?? User::first();

    // Unduh HTML printable report
    $htmlResponse = $this->actingAs($user)->get('/reports/download/mingguan');
    $htmlResponse->assertOk();
    $htmlResponse->assertSee('Tim Pembina Samsat Terpadu Jawa Timur');

    // Unduh CSV stream
    $csvResponse = $this->actingAs($user)->get('/reports/download/bulanan?format=csv');
    $csvResponse->assertOk();
    $csvResponse->assertHeader('content-type', 'text/csv; charset=UTF-8');
});
