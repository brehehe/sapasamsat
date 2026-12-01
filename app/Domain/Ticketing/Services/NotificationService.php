<?php

declare(strict_types=1);

namespace App\Domain\Ticketing\Services;

use App\Models\Notification;
use App\Models\OutboxEvent;
use App\Models\SatisfactionSurvey;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Str;

class NotificationService
{
    /**
     * Kirim notifikasi tiket baru masuk ke pelapor (via Outbox WhatsApp/Email) dan petugas loket.
     */
    public function notifyTicketCreated(Ticket $ticket): void
    {
        $trackingUrl = url('/public/track?ticket='.$ticket->public_number);

        // 1. Catat ke Outbox untuk WhatsApp Gateway Resmi
        OutboxEvent::create([
            'event_type' => 'WHATSAPP_TICKET_REGISTERED',
            'payload' => [
                'ticket_id' => $ticket->id,
                'public_number' => $ticket->public_number,
                'recipient_name' => $ticket->complainant?->name ?? 'Masyarakat Pelapor',
                'phone' => $ticket->complainant?->phone,
                'message' => "Halo Bapak/Ibu, aduan/konsultasi Anda dengan nomor {$ticket->public_number} telah terdaftar di SAPA Samsat Jawa Timur. Anda dapat memantau proses penanganan secara berkala melalui tautan: {$trackingUrl}",
                'tracking_url' => $trackingUrl,
            ],
            'status' => 'PENDING',
        ]);

        // 2. Notifikasi In-App untuk pembuat / owner tiket
        if ($ticket->created_by) {
            Notification::firstOrCreate(
                ['dedup_key' => "ticket_created:{$ticket->id}:{$ticket->created_by}"],
                [
                    'recipient_user_id' => $ticket->created_by,
                    'ticket_id' => $ticket->id,
                    'channel' => 'IN_APP',
                    'title' => 'Tiket Baru Berhasil Didaftarkan',
                    'body_summary' => "Tiket #{$ticket->public_number} ({$ticket->title}) berhasil dicatat.",
                    'action_url' => "/tickets/{$ticket->id}",
                    'sent_at' => now(),
                    'status' => 'SENT',
                ]
            );
        }
    }

    /**
     * Kirim notifikasi penyelesaian tiket ke pelapor beserta token survei kepuasan (IKM).
     */
    public function notifyTicketResolved(Ticket $ticket): string
    {
        // 1. Buat atau ambil survei dengan token unik
        $survey = SatisfactionSurvey::firstOrCreate(
            ['ticket_id' => $ticket->id],
            [
                'office_id' => $ticket->origin_office_id ?? $ticket->office_id,
                'token' => Str::random(32),
                'is_submitted' => false,
                'respondent_name_masked' => $ticket->complainant?->name ? Str::limit($ticket->complainant->name, 20) : 'Masyarakat',
            ]
        );

        $surveyUrl = url('/public/surveys/'.$survey->token);

        // 2. Outbox WhatsApp Survei
        OutboxEvent::create([
            'event_type' => 'WHATSAPP_SURVEY_INVITATION',
            'payload' => [
                'ticket_id' => $ticket->id,
                'public_number' => $ticket->public_number,
                'survey_token' => $survey->token,
                'survey_url' => $surveyUrl,
                'phone' => $ticket->complainant?->phone,
                'message' => "Aduan Anda nomor #{$ticket->public_number} telah diselesaikan oleh Tim SAPA Samsat Jawa Timur. Mohon kesediaan Bapak/Ibu memberikan penilaian pada Survei Kepuasan Masyarakat melalui link berikut: {$surveyUrl}. Masukan Anda sangat berarti bagi perbaikan layanan kami.",
            ],
            'status' => 'PENDING',
        ]);

        // 3. Notifikasi In-App untuk PIC / CSO
        if ($ticket->created_by) {
            Notification::firstOrCreate(
                ['dedup_key' => "ticket_resolved:{$ticket->id}:{$ticket->created_by}"],
                [
                    'recipient_user_id' => $ticket->created_by,
                    'ticket_id' => $ticket->id,
                    'channel' => 'IN_APP',
                    'title' => 'Solusi Tiket Telah Diajukan',
                    'body_summary' => "Tiket #{$ticket->public_number} berstatus {$ticket->status}. Undangan survei IKM telah diteruskan ke pelapor.",
                    'action_url' => "/tickets/{$ticket->id}",
                    'sent_at' => now(),
                    'status' => 'SENT',
                ]
            );
        }

        return $survey->token;
    }

    /**
     * Kirim notifikasi eskalasi SLA ke supervisor/pimpinan.
     */
    public function notifyTicketEscalated(
        Ticket $ticket,
        int $level,
        string $reason,
        User $recipient
    ): void {
        Notification::firstOrCreate(
            ['dedup_key' => "escalation:{$ticket->id}:lvl_{$level}:user_{$recipient->id}"],
            [
                'recipient_user_id' => $recipient->id,
                'ticket_id' => $ticket->id,
                'channel' => 'IN_APP',
                'title' => "Peringatan Eskalasi Tingkat {$level}",
                'body_summary' => "Tiket #{$ticket->public_number} dieskalasi. Alasan: {$reason}",
                'action_url' => "/tickets/{$ticket->id}",
                'sent_at' => now(),
                'status' => 'SENT',
            ]
        );
    }
}
