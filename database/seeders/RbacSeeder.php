<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\AccessScope;
use App\Models\Office;
use App\Models\Permission;
use App\Models\Region;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Tickets
            ['name' => 'tickets.create', 'module' => 'tickets', 'description' => 'Membuat tiket aduan/konsultasi baru'],
            ['name' => 'tickets.read', 'module' => 'tickets', 'description' => 'Melihat daftar dan detail tiket dalam scope'],
            ['name' => 'tickets.read_sensitive', 'module' => 'tickets', 'description' => 'Melihat tiket berlabel sensitif/restricted'],
            ['name' => 'tickets.assign', 'module' => 'tickets', 'description' => 'Mendisposisikan tiket atau tugas ke PIC'],
            ['name' => 'tickets.comment_internal', 'module' => 'tickets', 'description' => 'Menulis catatan internal/instansi'],
            ['name' => 'tickets.comment_public', 'module' => 'tickets', 'description' => 'Menulis komentar untuk pelapor'],
            ['name' => 'tickets.resolve', 'module' => 'tickets', 'description' => 'Mengajukan solusi penyelesaian tiket'],
            ['name' => 'tickets.verify', 'module' => 'tickets', 'description' => 'Memverifikasi keabsahan solusi sebelum close'],
            ['name' => 'tickets.close', 'module' => 'tickets', 'description' => 'Menutup tiket secara resmi'],
            ['name' => 'tickets.reopen', 'module' => 'tickets', 'description' => 'Membuka kembali tiket yang sudah ditutup'],
            ['name' => 'tickets.cancel', 'module' => 'tickets', 'description' => 'Membatalkan tiket salah input atau duplikat'],
            ['name' => 'tickets.escalate', 'module' => 'tickets', 'description' => 'Memicu eskalasi manual'],
            ['name' => 'tickets.export', 'module' => 'tickets', 'description' => 'Membuat job ekspor tiket'],

            // Tasks
            ['name' => 'tasks.create', 'module' => 'tasks', 'description' => 'Membuat sub-task lintas instansi'],
            ['name' => 'tasks.assign', 'module' => 'tasks', 'description' => 'Menugaskan atau mengalihkan sub-task'],
            ['name' => 'tasks.update_progress', 'module' => 'tasks', 'description' => 'Memperbarui status atau catatan penanganan'],
            ['name' => 'tasks.resolve', 'module' => 'tasks', 'description' => 'Mengajukan solusi penyelesaian sub-task'],

            // Dashboard & Reports
            ['name' => 'dashboard.view_executive', 'module' => 'dashboard', 'description' => 'Melihat KPI strategis agregat'],
            ['name' => 'dashboard.view_operational', 'module' => 'dashboard', 'description' => 'Melihat antrean kerja harian loket'],
            ['name' => 'reports.read', 'module' => 'reports', 'description' => 'Melihat dan mengunduh laporan'],

            // Organization & Admin
            ['name' => 'org.manage', 'module' => 'organization', 'description' => 'Mengelola hierarki master data'],
            ['name' => 'placements.manage', 'module' => 'organization', 'description' => 'Mengelola mutasi dan penempatan'],
            ['name' => 'users.manage', 'module' => 'admin', 'description' => 'Mengelola akun pengguna lokal'],
            ['name' => 'roles.assign', 'module' => 'admin', 'description' => 'Memberikan role dan scope'],
            ['name' => 'audit.read', 'module' => 'audit', 'description' => 'Membaca log audit sistem'],
            ['name' => 'pii.read', 'module' => 'security', 'description' => 'Melihat NIK dan telepon pelapor tanpa masking'],
            ['name' => 'system.configure', 'module' => 'admin', 'description' => 'Mengubah konfigurasi teknis aplikasi'],
        ];

        foreach ($permissions as $p) {
            Permission::firstOrCreate(['name' => $p['name'], 'guard_name' => 'web'], $p);
        }

        // Role definition
        $roles = [
            'super_admin' => ['name' => 'Super Admin Teknis', 'desc' => 'Konfigurasi teknis dan audit sistem'],
            'pimpinan_provinsi' => ['name' => 'Pimpinan Provinsi', 'desc' => 'Dashboard agregat dan eskalasi strategis'],
            'pimpinan_instansi' => ['name' => 'Pimpinan Instansi', 'desc' => 'Evaluasi kinerja instansi bersangkutan'],
            'admin_provinsi' => ['name' => 'Admin Provinsi', 'desc' => 'Master data dan provisioning admin kantor'],
            'koordinator_wilayah' => ['name' => 'Koordinator Wilayah', 'desc' => 'Koordinasi dan monitoring kantor wilayah'],
            'kepala_samsat' => ['name' => 'Kepala / Koordinator Samsat', 'desc' => 'Pengawasan operasional kantor Samsat'],
            'admin_samsat' => ['name' => 'Admin Samsat', 'desc' => 'Pengelolaan akun CSO dan jadwal lokal'],
            'supervisor_cso' => ['name' => 'Supervisor CSO', 'desc' => 'Supervisi antrean loket, routing, dan verifikasi close'],
            'cso' => ['name' => 'CSO (Customer Service Officer)', 'desc' => 'Penerimaan aduan, open ticket, follow up, close'],
            'pic' => ['name' => 'PIC Instansi', 'desc' => 'Penanganan teknis disposisi dan sub-task instansi'],
            'auditor' => ['name' => 'Auditor', 'desc' => 'Audit log dan laporan bertopeng PII'],
            'masyarakat' => ['name' => 'Masyarakat', 'desc' => 'Tracking publik dan pengisian survei'],
        ];

        foreach ($roles as $code => $r) {
            $role = Role::firstOrCreate(
                ['name' => $code, 'guard_name' => 'web'],
                ['code' => $code, 'description' => $r['name']]
            );

            // Assign permission sets
            match ($code) {
                'super_admin' => $role->syncPermissions([
                    'system.configure', 'audit.read', 'org.manage', 'placements.manage', 'users.manage', 'roles.assign', 'dashboard.view_executive',
                ]),
                'pimpinan_provinsi' => $role->syncPermissions([
                    'dashboard.view_executive', 'reports.read', 'tickets.read', 'tickets.escalate',
                ]),
                'supervisor_cso' => $role->syncPermissions([
                    'dashboard.view_operational', 'dashboard.view_executive', 'tickets.create', 'tickets.read', 'tickets.assign',
                    'tickets.comment_internal', 'tickets.comment_public', 'tickets.verify', 'tickets.close', 'tickets.reopen',
                    'tickets.cancel', 'tickets.escalate', 'tickets.export', 'tasks.create', 'tasks.assign', 'reports.read',
                ]),
                'cso' => $role->syncPermissions([
                    'dashboard.view_operational', 'tickets.create', 'tickets.read', 'tickets.assign', 'tickets.comment_internal',
                    'tickets.comment_public', 'tickets.resolve', 'tickets.verify', 'tickets.close', 'tickets.reopen', 'tickets.escalate',
                    'tasks.create', 'tasks.assign',
                ]),
                'pic' => $role->syncPermissions([
                    'dashboard.view_operational', 'tickets.read', 'tasks.update_progress', 'tasks.resolve', 'tickets.comment_internal',
                ]),
                'auditor' => $role->syncPermissions([
                    'audit.read', 'reports.read', 'tickets.read',
                ]),
                default => null,
            };
        }

        // Access Scopes Bawaan
        $jatim = Region::where('code', 'JATIM')->first();
        $sbyTimur = Office::where('code', 'SBY-TIMUR')->first();

        AccessScope::firstOrCreate([
            'name' => 'Seluruh Jawa Timur',
            'scope_type' => 'PROVINCE',
            'region_id' => $jatim?->id,
            'include_descendants' => true,
        ]);

        if ($sbyTimur) {
            AccessScope::firstOrCreate([
                'name' => 'Kantor Samsat Surabaya Timur',
                'scope_type' => 'OFFICE',
                'office_id' => $sbyTimur->id,
                'include_descendants' => false,
            ]);
        }
    }
}
