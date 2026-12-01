<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Ticketing\Services\TicketNumberGenerator;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Complainant;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\SlaCycle;
use App\Models\SlaPolicy;
use App\Models\TaskAssignment;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\TicketEvent;
use App\Models\TicketTask;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoTicketSeeder extends Seeder
{
    public function run(): void
    {
        $office = Office::where('code', 'SBY-TIMUR')->first();
        $csoUser = User::where('login_id', 'rina.sari')->first();
        $csoAssignment = Assignment::where('employee_id', $csoUser?->employee_id)->first();
        $polriUser = User::where('login_id', 'andi.pratama')->first();
        $polriAssignment = Assignment::where('employee_id', $polriUser?->employee_id)->first();
        $bapendaUser = User::where('login_id', 'yoga.ananda')->first();
        $bapendaAssignment = Assignment::where('employee_id', $bapendaUser?->employee_id)->first();

        $polriOrg = Organization::where('code', 'POLRI')->first();
        $bapendaOrg = Organization::where('code', 'BAPENDA')->first();
        $jrOrg = Organization::where('code', 'JASA_RAHARJA')->first();

        $polriUnit = OrgUnit::where('code', 'POL-REGIDENT')->first();
        $bapendaUnit = OrgUnit::where('code', 'BAP-PKB')->first();
        $jrUnit = OrgUnit::where('code', 'JR-SWDKLLJ')->first();

        $catBalikNama = Category::where('code', 'BALIK-NAMA')->first();
        $catPkb = Category::where('code', 'PAJAK-TAHUNAN')->first();
        $catStnk = Category::where('code', 'STNK-HILANG')->first();

        $slaPolicy = SlaPolicy::first();
        $generator = new TicketNumberGenerator;

        // Complainant 1
        $complainant1 = Complainant::create([
            'name' => 'Bambang Sudarsono',
            'phone_encrypted' => '081234567890',
            'phone_hash' => hash('sha256', '081234567890'),
            'nik_encrypted' => '3578012345670001',
            'nik_hash' => hash('sha256', '3578012345670001'),
            'consent_given_at' => now(),
        ]);

        // Tiket 1: Multi-Instansi Balik Nama (Status: IN_PROGRESS)
        $ticket1 = Ticket::create([
            'public_number' => $generator->generate($office, now()->subDays(2)),
            'origin_office_id' => $office->id,
            'complainant_id' => $complainant1->id,
            'created_by' => $csoUser->id,
            'owner_assignment_id' => $csoAssignment->id,
            'category_id' => $catBalikNama->id,
            'service_type' => 'COMPLAINT',
            'channel' => 'WALK_IN',
            'subject' => 'Kendala Pembayaran Pajak & Balik Nama Kendaraan',
            'description' => 'Pelapor mengajukan permohonan balik nama kendaraan roda 4, namun data blokir tilang elektronik belum sinkron antara Samsat asal dan tujuan.',
            'priority' => 'HIGH',
            'status' => 'IN_PROGRESS',
            'version' => 2,
            'opened_at' => now()->subDays(2),
            'first_responded_at' => now()->subDays(2)->addMinutes(30),
        ]);

        TicketEvent::create([
            'ticket_id' => $ticket1->id,
            'actor_user_id' => $csoUser->id,
            'event_type' => 'TICKET_OPENED',
            'from_status' => null,
            'to_status' => 'OPEN',
            'visibility' => 'PUBLIC',
            'metadata' => ['note' => 'Tiket dibuka di loket CSO 1'],
            'created_at' => now()->subDays(2),
        ]);

        TicketEvent::create([
            'ticket_id' => $ticket1->id,
            'actor_user_id' => $csoUser->id,
            'event_type' => 'DISPOSED',
            'from_status' => 'OPEN',
            'to_status' => 'IN_PROGRESS',
            'visibility' => 'PUBLIC',
            'metadata' => ['note' => 'Didisposisikan ke PIC Regident dan Verifikator Pajak'],
            'created_at' => now()->subDays(2)->addMinutes(30),
        ]);

        // Sub-task 1: Polri
        $taskPolri = TicketTask::create([
            'ticket_id' => $ticket1->id,
            'target_organization_id' => $polriOrg->id,
            'target_org_unit_id' => $polriUnit->id,
            'subject' => 'Verifikasi keabsahan berkas cek fisik dan status blokir BPKB',
            'instruction' => 'Mohon cek status E-Tilang dan sinkronisasi data BPKB di database Korlantas.',
            'is_required' => true,
            'status' => 'IN_PROGRESS',
        ]);

        TaskAssignment::create([
            'task_id' => $taskPolri->id,
            'assignee_assignment_id' => $polriAssignment->id,
            'assigned_by' => $csoUser->id,
            'assigned_at' => now()->subDays(2)->addMinutes(35),
        ]);

        // Sub-task 2: Bapenda
        $taskBapenda = TicketTask::create([
            'ticket_id' => $ticket1->id,
            'target_organization_id' => $bapendaOrg->id,
            'target_org_unit_id' => $bapendaUnit->id,
            'subject' => 'Penetapan ulang tarif bea balik nama (BBN-II)',
            'instruction' => 'Penyesuaian NJKB dan penerbitan SKPD baru.',
            'is_required' => true,
            'status' => 'ASSIGNED',
        ]);

        TaskAssignment::create([
            'task_id' => $taskBapenda->id,
            'assignee_assignment_id' => $bapendaAssignment->id,
            'assigned_by' => $csoUser->id,
            'assigned_at' => now()->subDays(2)->addMinutes(40),
        ]);

        TicketComment::create([
            'ticket_id' => $ticket1->id,
            'author_user_id' => $polriUser->id,
            'body' => 'Sedang dilakukan pengecekan status berkas fisik di arsip Ditlantas Polda Jatim.',
            'visibility' => 'INTERNAL',
        ]);

        if ($slaPolicy) {
            SlaCycle::create([
                'ticket_id' => $ticket1->id,
                'sla_policy_id' => $slaPolicy->id,
                'policy_version' => 1,
                'cycle_no' => 1,
                'started_at' => now()->subDays(2),
                'response_due_at' => now()->subDays(2)->addHours(2),
                'resolution_due_at' => now()->addDay(),
                'first_response_at' => now()->subDays(2)->addMinutes(30),
            ]);
        }

        // Tiket 2: Pajak Tahunan (Status: RESOLVED)
        $complainant2 = Complainant::create([
            'name' => 'Siti Aminah',
            'phone_encrypted' => '085712345678',
            'phone_hash' => hash('sha256', '085712345678'),
            'consent_given_at' => now(),
        ]);

        $ticket2 = Ticket::create([
            'public_number' => $generator->generate($office, now()->subDay()),
            'origin_office_id' => $office->id,
            'complainant_id' => $complainant2->id,
            'created_by' => $csoUser->id,
            'owner_assignment_id' => $csoAssignment->id,
            'category_id' => $catPkb->id,
            'service_type' => 'CONSULTATION',
            'channel' => 'WALK_IN',
            'subject' => 'Konsultasi Perhitungan Denda Pajak Keterlambatan 2 Tahun',
            'description' => 'Wajib pajak menanyakan rincian program pemutihan denda pajak daerah Pemprov Jatim tahun berjalan.',
            'priority' => 'NORMAL',
            'status' => 'RESOLVED',
            'resolution_summary' => 'Petugas telah mencetak simulasi SKPD pemutihan denda pajak sesuai Pergub Jatim, wajib pajak diarahkan ke loket kasir Bapenda.',
            'version' => 2,
            'opened_at' => now()->subDay(),
            'first_responded_at' => now()->subDay()->addMinutes(10),
            'resolved_at' => now()->subDay()->addMinutes(45),
        ]);

        // Tiket 3: STNK Hilang (Status: CLOSED)
        $ticket3 = Ticket::create([
            'public_number' => $generator->generate($office, now()->subDays(5)),
            'origin_office_id' => $office->id,
            'created_by' => $csoUser->id,
            'owner_assignment_id' => $csoAssignment->id,
            'category_id' => $catStnk->id,
            'service_type' => 'ASSISTANCE',
            'channel' => 'WALK_IN',
            'subject' => 'Bantuan Penerbitan Duplikat STNK Hilang',
            'description' => 'Pelapor telah melengkapi surat kehilangan Polsek dan surat kabar.',
            'priority' => 'NORMAL',
            'status' => 'CLOSED',
            'resolution_summary' => 'Duplikat STNK telah dicetak dan diserahkan kepada pemohon secara langsung.',
            'version' => 3,
            'opened_at' => now()->subDays(5),
            'first_responded_at' => now()->subDays(5)->addMinutes(15),
            'resolved_at' => now()->subDays(4),
            'closed_at' => now()->subDays(4)->addHours(2),
        ]);

        // Tiket 4: Overdue Demo (Status: IN_PROGRESS, is_overdue = true)
        Ticket::create([
            'public_number' => $generator->generate($office, now()->subDays(7)),
            'origin_office_id' => $office->id,
            'created_by' => $csoUser->id,
            'owner_assignment_id' => $csoAssignment->id,
            'category_id' => $catBalikNama->id,
            'service_type' => 'COMPLAINT',
            'channel' => 'PHONE',
            'subject' => 'Kendala Sinkronisasi BPKB Mutasi Antar-Kabupaten',
            'description' => 'Berkas dari Samsat Pamekasan belum terinput di sistem pusat Ditlantas.',
            'priority' => 'URGENT',
            'status' => 'IN_PROGRESS',
            'is_overdue' => true,
            'version' => 1,
            'opened_at' => now()->subDays(7),
            'first_responded_at' => now()->subDays(7)->addHours(1),
        ]);
    }
}
