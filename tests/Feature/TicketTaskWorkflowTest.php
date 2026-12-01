<?php

declare(strict_types=1);

use App\Models\Category;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Ticket;
use App\Models\TicketTask;
use App\Models\User;

test('petugas dapat mendelegasikan sub-task lintas instansi pada tiket', function () {
    $supervisor = User::whereIn('login_id', ['admin', 'budi.winarno'])->first();
    $ticket = Ticket::latest()->first();
    $polri = Organization::where('code', 'POLRI')->first();

    $response = $this->actingAs($supervisor)->post("/tickets/{$ticket->id}/tasks", [
        'organization_id' => $polri->id,
        'title' => 'Verifikasi Cek Fisik Khusus Korlantas',
        'instructions' => 'Periksa nomor rangka dan nomor mesin sesuai berkas fisik.',
    ]);

    $response->assertSessionHasNoErrors();

    $task = TicketTask::where('ticket_id', $ticket->id)
        ->where('subject', 'Verifikasi Cek Fisik Khusus Korlantas')
        ->first();

    expect($task)->not->toBeNull();
    expect(strtoupper($task->status))->toBe('PENDING');
});

test('tiket ditolak menuju status resolved atau closed jika memiliki sub-task wajib yang belum selesai', function () {
    $supervisor = User::whereIn('login_id', ['admin', 'budi.winarno'])->first();
    $cso = User::where('login_id', 'ahmad.fauzi')->first();
    $office = Office::first();
    $category = Category::first();
    $bapenda = Organization::where('code', 'BAPENDA')->first();
    $orgUnit = OrgUnit::where('organization_id', $bapenda->id)->first() ?? OrgUnit::first();

    // Buat tiket uji
    $ticket = Ticket::create([
        'public_number' => 'SAPA-TASK-'.uniqid(),
        'origin_office_id' => $office->id,
        'category_id' => $category->id,
        'created_by' => $cso->id,
        'owner_assignment_id' => $cso->assignments()->first()?->id ?? $office->assignments()->first()->id,
        'subject' => 'Tiket Uji Penutupan dengan Sub-Task Wajib',
        'description' => 'Menguji aturan ketergantungan sub-task sebelum tiket ditutup.',
        'service_type' => 'COMPLAINT',
        'channel' => 'WALK_IN',
        'status' => 'IN_PROGRESS',
        'priority' => 'NORMAL',
        'opened_at' => now(),
    ]);

    // Buat sub-task wajib yang masih pending
    $requiredTask = TicketTask::create([
        'ticket_id' => $ticket->id,
        'target_organization_id' => $bapenda->id,
        'target_org_unit_id' => $orgUnit->id,
        'subject' => 'Validasi SKPD Bapenda Wajib',
        'status' => 'PENDING',
        'is_required' => true,
    ]);

    // Coba transisi tiket ke RESOLVED -> harus ditolak oleh SOP State Machine
    $response = $this->actingAs($supervisor)->post("/tickets/{$ticket->id}/transition", [
        'target_status' => 'RESOLVED',
        'notes' => 'Mencoba menyelesaikan langsung sebelum sub-task rampung.',
    ]);

    // Transisi harus gagal dialihkan
    expect($ticket->fresh()->status)->toBe('IN_PROGRESS');

    // Selesaikan sub-task terlebih dahulu
    $requiredTask->update(['status' => 'RESOLVED']);

    // Coba transisi kembali ke RESOLVED -> sekarang harus berhasil
    $successResponse = $this->actingAs($supervisor)->post("/tickets/{$ticket->id}/transition", [
        'target_status' => 'RESOLVED',
        'resolution_notes' => 'Seluruh sub-task wajib telah terverifikasi dan diselesaikan.',
    ]);

    $successResponse->assertSessionHasNoErrors();
    expect($ticket->fresh()->status)->toBe('RESOLVED');
});
