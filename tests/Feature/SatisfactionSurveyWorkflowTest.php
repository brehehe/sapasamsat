<?php

declare(strict_types=1);

use App\Domain\Workflow\Actions\TransitionTicketAction;
use App\Models\Category;
use App\Models\Office;
use App\Models\OutboxEvent;
use App\Models\SatisfactionSurvey;
use App\Models\Ticket;
use App\Models\User;

test('saat tiket berstatus RESOLVED atau CLOSED, survei kepuasan otomatis dibuat dan dicatat di outbox', function () {
    $supervisor = User::whereIn('login_id', ['admin', 'budi.winarno'])->first() ?? User::first();
    $office = Office::first();
    $category = Category::first();
    $cso = User::first();

    $ticket = Ticket::create([
        'public_number' => 'SAPA-SURVEY-'.uniqid(),
        'origin_office_id' => $office->id,
        'category_id' => $category->id,
        'created_by' => $cso->id,
        'owner_assignment_id' => $cso->assignments()->first()?->id ?? $office->assignments()->first()->id,
        'subject' => 'Tiket Uji Survei IKM',
        'description' => 'Menguji pembuatan survei saat status tiket berubah menjadi RESOLVED.',
        'service_type' => 'COMPLAINT',
        'channel' => 'WALK_IN',
        'status' => 'IN_PROGRESS',
        'priority' => 'NORMAL',
        'version' => 1,
        'opened_at' => now(),
    ]);

    $action = app(TransitionTicketAction::class);
    $action->execute(
        ticket: $ticket,
        targetStatus: 'RESOLVED',
        actor: $supervisor,
        notes: 'Solusi telah diserahkan ke wajib pajak.',
        resolutionNotes: 'Berkas dan registrasi telah tuntas diproses.'
    );

    // Verifikasi record survei kepuasan dibuat
    $survey = SatisfactionSurvey::where('ticket_id', $ticket->id)->first();
    expect($survey)->not->toBeNull();
    expect($survey->token)->not->toBeNull();

    // Verifikasi pesan tercatat di Outbox WhatsApp
    $outbox = OutboxEvent::where('event_type', 'WHATSAPP_SURVEY_INVITATION')
        ->where('payload->ticket_id', $ticket->id)
        ->first();

    expect($outbox)->not->toBeNull();
    expect($outbox->payload['survey_token'])->toBe($survey->token);
});

test('masyarakat dapat mengakses formulir survei kepuasan via token unik', function () {
    $ticket = Ticket::first();
    $office = Office::first();
    $token = 'SURVEY-TEST-'.uniqid();

    $survey = SatisfactionSurvey::create([
        'ticket_id' => $ticket->id,
        'office_id' => $office->id,
        'token' => $token,
        'is_submitted' => false,
    ]);

    $response = $this->get("/public/surveys/{$token}");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Survey')
        ->has('survey')
        ->where('survey.token', $token)
        ->where('survey.is_submitted', false)
    );
});

test('masyarakat dapat mengisi dan mengirimkan penilaian 5 dimensi IKM', function () {
    $ticket = Ticket::first();
    $office = Office::first();
    $token = 'SURVEY-SUBMIT-'.uniqid();

    $survey = SatisfactionSurvey::create([
        'ticket_id' => $ticket->id,
        'office_id' => $office->id,
        'token' => $token,
        'is_submitted' => false,
    ]);

    $response = $this->post("/public/surveys/{$token}", [
        'speed_score' => 5,
        'access_score' => 5,
        'hospitality_score' => 5,
        'clarity_score' => 5,
        'quality_score' => 5,
        'feedback' => 'Pelayanan Samsat sangat ramah, cepat, dan transparan.',
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertSessionHas('toast');

    $survey->refresh();
    expect($survey->is_submitted)->toBeTrue();
    expect((float) $survey->ikm_index)->toBe(100.0);
    expect($survey->feedback)->toBe('Pelayanan Samsat sangat ramah, cepat, dan transparan.');
});
