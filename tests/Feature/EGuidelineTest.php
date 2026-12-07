<?php

declare(strict_types=1);

use App\Models\EGuideline;
use App\Models\Office;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('guest ditolak saat mengakses e-pedoman', function () {
    $this->get('/e-pedoman')->assertRedirect('/login');
});

test('pengguna terautentikasi dapat melihat daftar e-pedoman dan membaca stream pdf', function () {
    $user = User::where('login_id', 'rina.sari')->first();

    $response = $this->actingAs($user)->get('/e-pedoman');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('EPedoman/Index')
        ->has('guidelines')
        ->has('offices')
        ->has('organizations')
        ->where('canManage', false)
    );

    $guideline = EGuideline::first();
    expect($guideline)->not->toBeNull();

    $pdfResponse = $this->actingAs($user)->get("/e-pedoman/{$guideline->id}/pdf");
    $pdfResponse->assertStatus(200);
    expect($pdfResponse->headers->get('content-type'))->toContain('application/pdf');
});

test('supervisor atau admin dapat mengunggah dan menghapus e-pedoman pdf', function () {
    Storage::fake('local');
    $admin = User::where('login_id', 'admin')->first();
    $office = Office::first();

    $file = UploadedFile::fake()->create('pedoman-baru.pdf', 250, 'application/pdf');

    $response = $this->actingAs($admin)->post('/e-pedoman', [
        'title' => 'Pedoman Layanan Uji Coba Samsat',
        'category' => 'SAMSAT',
        'office_id' => $office->id,
        'version' => 'v1.5',
        'description' => 'Dokumen uji coba unggah E-Pedoman PDF.',
        'pdf_file' => $file,
    ]);

    $response->assertRedirect();
    $response->assertSessionHasNoErrors();

    $created = EGuideline::where('title', 'Pedoman Layanan Uji Coba Samsat')->first();
    expect($created)->not->toBeNull();
    Storage::disk('local')->assertExists($created->file_path);

    $deleteResponse = $this->actingAs($admin)->delete("/e-pedoman/{$created->id}");
    $deleteResponse->assertRedirect();
    expect(EGuideline::find($created->id))->toBeNull();
});
