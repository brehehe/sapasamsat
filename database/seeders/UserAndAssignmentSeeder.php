<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\AccessScope;
use App\Models\Assignment;
use App\Models\Employee;
use App\Models\Office;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Position;
use App\Models\Rank;
use App\Models\Role;
use App\Models\RoleGrant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserAndAssignmentSeeder extends Seeder
{
    public function run(): void
    {
        $polri = Organization::where('code', 'POLRI')->first();
        $bapenda = Organization::where('code', 'BAPENDA')->first();
        $jr = Organization::where('code', 'JASA_RAHARJA')->first();

        $sbyTimur = Office::where('code', 'SBY-TIMUR')->first();

        $csoUnit = OrgUnit::where('code', 'CSO-FRONT')->first();
        $polriUnit = OrgUnit::where('code', 'POL-REGIDENT')->first();
        $bapendaUnit = OrgUnit::where('code', 'BAP-PKB')->first();
        $jrUnit = OrgUnit::where('code', 'JR-SWDKLLJ')->first();

        $csoPos = Position::where('name', 'Petugas Customer Service Officer (CSO)')->first();
        $supPos = Position::where('name', 'Supervisor Layanan CSO')->first();
        $polriPos = Position::where('name', 'Petugas Teknis Regident / PIC Polri')->first();
        $bapendaPos = Position::where('name', 'Petugas Verifikator Pajak / PIC Bapenda')->first();
        $jrPos = Position::where('name', 'Petugas SWDKLLJ / PIC Jasa Raharja')->first();
        $adminPos = Position::where('name', 'Kepala UPT Pengelolaan Pendapatan')->first();

        $pns3a = Rank::where('code', 'PNS-3A')->first();
        $bripda = Rank::where('code', 'BRIPDA')->first();

        $scopeJatim = AccessScope::where('scope_type', 'PROVINCE')->first();
        $scopeSbyTimur = AccessScope::where('scope_type', 'OFFICE')->where('office_id', $sbyTimur?->id)->first();

        // 1. Admin Pusat (Super Admin & Admin Pusat)
        $empBudi = Employee::create([
            'organization_id' => $polri->id,
            'rank_id' => $bripda?->id,
            'employee_ref' => 'POL-198005122001',
            'employee_ref_hash' => hash('sha256', 'POL-198005122001'),
            'full_name' => 'Admin Pusat',
            'is_active' => true,
        ]);

        $userBudi = User::create([
            'employee_id' => $empBudi->id,
            'login_id' => 'admin',
            'name' => 'Admin Pusat',
            'email' => 'admin.pusat@samsat.jatimprov.go.id',
            'password' => Hash::make('password123'),
            'status' => 'ACTIVE',
        ]);
        $userBudi->assignRole(['super_admin', 'pimpinan_provinsi']);

        $asgBudi = Assignment::create([
            'employee_id' => $empBudi->id,
            'office_id' => $sbyTimur->id,
            'org_unit_id' => $polriUnit->id,
            'position_id' => $adminPos->id,
            'is_primary' => true,
            'effective_from' => '2026-01-01 00:00:00+07',
        ]);

        if ($scopeJatim) {
            RoleGrant::create([
                'user_id' => $userBudi->id,
                'role_id' => Role::where('name', 'super_admin')->first()->id,
                'assignment_id' => $asgBudi->id,
                'access_scope_id' => $scopeJatim->id,
                'valid_from' => '2026-01-01 00:00:00+07',
            ]);
        }

        // 2. Supervisor CSO
        $empSup = Employee::create([
            'organization_id' => $bapenda->id,
            'rank_id' => $pns3a?->id,
            'employee_ref' => 'BAP-198501012010',
            'employee_ref_hash' => hash('sha256', 'BAP-198501012010'),
            'full_name' => 'Ahmad Fauzi, S.AP',
            'is_active' => true,
        ]);

        $userSup = User::create([
            'employee_id' => $empSup->id,
            'login_id' => 'ahmad.fauzi',
            'name' => 'Ahmad Fauzi, S.AP',
            'email' => 'fauzi@bapenda.jatimprov.go.id',
            'password' => Hash::make('password123'),
            'status' => 'ACTIVE',
        ]);
        $userSup->assignRole('supervisor_cso');

        $asgSup = Assignment::create([
            'employee_id' => $empSup->id,
            'office_id' => $sbyTimur->id,
            'org_unit_id' => $csoUnit->id,
            'position_id' => $supPos->id,
            'is_primary' => true,
            'effective_from' => '2026-01-01 00:00:00+07',
        ]);

        // 3. CSO (Sdr. Rina S. - seperti di mockup)
        $empRina = Employee::create([
            'organization_id' => $bapenda->id,
            'rank_id' => $pns3a?->id,
            'employee_ref' => 'BAP-199503152019',
            'employee_ref_hash' => hash('sha256', 'BAP-199503152019'),
            'full_name' => 'Sdr. Rina S.',
            'is_active' => true,
        ]);

        $userRina = User::create([
            'employee_id' => $empRina->id,
            'login_id' => 'rina.sari',
            'name' => 'Sdr. Rina S.',
            'email' => 'rina.s@samsat.jatimprov.go.id',
            'password' => Hash::make('password123'),
            'status' => 'ACTIVE',
        ]);
        $userRina->assignRole('cso');

        $asgRina = Assignment::create([
            'employee_id' => $empRina->id,
            'office_id' => $sbyTimur->id,
            'org_unit_id' => $csoUnit->id,
            'position_id' => $csoPos->id,
            'supervisor_assignment_id' => $asgSup->id,
            'is_primary' => true,
            'effective_from' => '2026-01-01 00:00:00+07',
        ]);

        if ($scopeSbyTimur) {
            RoleGrant::create([
                'user_id' => $userRina->id,
                'role_id' => Role::where('name', 'cso')->first()->id,
                'assignment_id' => $asgRina->id,
                'access_scope_id' => $scopeSbyTimur->id,
                'valid_from' => '2026-01-01 00:00:00+07',
            ]);
        }

        // 4. PIC Polri (Bripda Andi P. - seperti di mockup)
        $empAndi = Employee::create([
            'organization_id' => $polri->id,
            'rank_id' => $bripda?->id,
            'employee_ref' => 'POL-199708212018',
            'employee_ref_hash' => hash('sha256', 'POL-199708212018'),
            'full_name' => 'Bripda Andi P.',
            'is_active' => true,
        ]);

        $userAndi = User::create([
            'employee_id' => $empAndi->id,
            'login_id' => 'andi.pratama',
            'name' => 'Bripda Andi P.',
            'email' => 'andi.p@polri.go.id',
            'password' => Hash::make('password123'),
            'status' => 'ACTIVE',
        ]);
        $userAndi->assignRole('pic');

        Assignment::create([
            'employee_id' => $empAndi->id,
            'office_id' => $sbyTimur->id,
            'org_unit_id' => $polriUnit->id,
            'position_id' => $polriPos->id,
            'is_primary' => true,
            'effective_from' => '2026-01-01 00:00:00+07',
        ]);

        // 5. PIC Bapenda (Sdr. Yoga A. - seperti di mockup)
        $empYoga = Employee::create([
            'organization_id' => $bapenda->id,
            'rank_id' => $pns3a?->id,
            'employee_ref' => 'BAP-199404122017',
            'employee_ref_hash' => hash('sha256', 'BAP-199404122017'),
            'full_name' => 'Sdr. Yoga A.',
            'is_active' => true,
        ]);

        $userYoga = User::create([
            'employee_id' => $empYoga->id,
            'login_id' => 'yoga.ananda',
            'name' => 'Sdr. Yoga A.',
            'email' => 'yoga.a@bapenda.jatimprov.go.id',
            'password' => Hash::make('password123'),
            'status' => 'ACTIVE',
        ]);
        $userYoga->assignRole('pic');

        Assignment::create([
            'employee_id' => $empYoga->id,
            'office_id' => $sbyTimur->id,
            'org_unit_id' => $bapendaUnit->id,
            'position_id' => $bapendaPos->id,
            'is_primary' => true,
            'effective_from' => '2026-01-01 00:00:00+07',
        ]);

        // 6. PIC Jasa Raharja
        $empJr = Employee::create([
            'organization_id' => $jr->id,
            'employee_ref' => 'JR-199209102016',
            'employee_ref_hash' => hash('sha256', 'JR-199209102016'),
            'full_name' => 'Dewi Lestari, S.E.',
            'is_active' => true,
        ]);

        $userJr = User::create([
            'employee_id' => $empJr->id,
            'login_id' => 'dewi.lestari',
            'name' => 'Dewi Lestari, S.E.',
            'email' => 'dewi.l@jasaraharja.co.id',
            'password' => Hash::make('password123'),
            'status' => 'ACTIVE',
        ]);
        $userJr->assignRole('pic');

        Assignment::create([
            'employee_id' => $empJr->id,
            'office_id' => $sbyTimur->id,
            'org_unit_id' => $jrUnit->id,
            'position_id' => $jrPos->id,
            'is_primary' => true,
            'effective_from' => '2026-01-01 00:00:00+07',
        ]);
    }
}
