<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Office;
use App\Models\OfficeOrganization;
use App\Models\Organization;
use App\Models\OrgUnit;
use App\Models\Position;
use App\Models\Rank;
use App\Models\Region;
use Illuminate\Database\Seeder;

class OrganizationSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Instansi
        $polri = Organization::create([
            'code' => 'POLRI',
            'name' => 'Kepolisian Daerah Jawa Timur (Ditlantas)',
            'type' => 'POLRI',
            'is_active' => true,
        ]);

        $bapenda = Organization::create([
            'code' => 'BAPENDA',
            'name' => 'Badan Pendapatan Daerah Provinsi Jawa Timur',
            'type' => 'BAPENDA',
            'is_active' => true,
        ]);

        $jr = Organization::create([
            'code' => 'JASA_RAHARJA',
            'name' => 'PT Jasa Raharja Cabang Utama Jawa Timur',
            'type' => 'JASA_RAHARJA',
            'is_active' => true,
        ]);

        $pemprov = Organization::create([
            'code' => 'PEMPROV',
            'name' => 'Pemerintah Provinsi Jawa Timur',
            'type' => 'PEMPROV',
            'is_active' => true,
        ]);

        // 2. Wilayah
        $jatim = Region::create([
            'code' => 'JATIM',
            'name' => 'Provinsi Jawa Timur',
            'level' => 'PROVINCE',
            'is_active' => true,
        ]);

        $sby = Region::create([
            'parent_id' => $jatim->id,
            'code' => 'KOR-SBY',
            'name' => 'Koordinator Wilayah Surabaya Raya',
            'level' => 'KOORWIL',
            'is_active' => true,
        ]);

        $mlg = Region::create([
            'parent_id' => $jatim->id,
            'code' => 'KOR-MLG',
            'name' => 'Koordinator Wilayah Malang Raya',
            'level' => 'KOORWIL',
            'is_active' => true,
        ]);

        // 3. Kantor Samsat
        $sbyTimur = Office::create([
            'region_id' => $sby->id,
            'code' => 'SBY-TIMUR',
            'name' => 'Samsat Surabaya Timur (Manyar)',
            'address' => 'Jl. Manyar Kertoarjo No. 1, Surabaya',
            'timezone' => 'Asia/Jakarta',
            'service_hours' => [
                'monday' => ['open' => '08:00', 'close' => '15:00'],
                'tuesday' => ['open' => '08:00', 'close' => '15:00'],
                'wednesday' => ['open' => '08:00', 'close' => '15:00'],
                'thursday' => ['open' => '08:00', 'close' => '15:00'],
                'friday' => ['open' => '08:00', 'close' => '14:00'],
                'saturday' => ['open' => '08:00', 'close' => '12:00'],
            ],
            'is_active' => true,
        ]);

        $sbySelatan = Office::create([
            'region_id' => $sby->id,
            'code' => 'SBY-SELATAN',
            'name' => 'Samsat Surabaya Selatan (Ketintang)',
            'address' => 'Jl. Ketintang Baru No. 2, Surabaya',
            'timezone' => 'Asia/Jakarta',
            'service_hours' => [
                'monday' => ['open' => '08:00', 'close' => '15:00'],
                'friday' => ['open' => '08:00', 'close' => '14:00'],
            ],
            'is_active' => true,
        ]);

        // Hubungkan instansi ke kantor
        foreach ([$sbyTimur, $sbySelatan] as $office) {
            foreach ([$polri, $bapenda, $jr] as $org) {
                OfficeOrganization::create([
                    'office_id' => $office->id,
                    'organization_id' => $org->id,
                    'effective_from' => '2026-01-01',
                ]);
            }
        }

        // 4. Unit Organisasi
        $unitCso = OrgUnit::create([
            'organization_id' => $bapenda->id,
            'code' => 'CSO-FRONT',
            'name' => 'Unit Pelayanan Customer Service Officer',
            'is_active' => true,
        ]);

        $unitPolriRegident = OrgUnit::create([
            'organization_id' => $polri->id,
            'code' => 'POL-REGIDENT',
            'name' => 'Seksi STNK & Regident Kendaraan Bermotor',
            'is_active' => true,
        ]);

        $unitBapendaPkb = OrgUnit::create([
            'organization_id' => $bapenda->id,
            'code' => 'BAP-PKB',
            'name' => 'Seksi Penetapan Pajak & Retribusi Kendaraan',
            'is_active' => true,
        ]);

        $unitJrSwdkllj = OrgUnit::create([
            'organization_id' => $jr->id,
            'code' => 'JR-SWDKLLJ',
            'name' => 'Unit Layanan Sumbangan Wajib & Asuransi Jasa Raharja',
            'is_active' => true,
        ]);

        // 5. Positions
        Position::create(['organization_id' => $pemprov->id, 'name' => 'Pimpinan Daerah / Pengarah', 'type' => 'STRUCTURAL']);
        Position::create(['organization_id' => $polri->id, 'name' => 'Kepala Seksi Regident', 'type' => 'STRUCTURAL']);
        Position::create(['organization_id' => $bapenda->id, 'name' => 'Kepala UPT Pengelolaan Pendapatan', 'type' => 'STRUCTURAL']);
        Position::create(['organization_id' => $bapenda->id, 'name' => 'Supervisor Layanan CSO', 'type' => 'FUNCTIONAL']);
        Position::create(['organization_id' => $bapenda->id, 'name' => 'Petugas Customer Service Officer (CSO)', 'type' => 'FUNCTIONAL']);
        Position::create(['organization_id' => $polri->id, 'name' => 'Petugas Teknis Regident / PIC Polri', 'type' => 'FUNCTIONAL']);
        Position::create(['organization_id' => $bapenda->id, 'name' => 'Petugas Verifikator Pajak / PIC Bapenda', 'type' => 'FUNCTIONAL']);
        Position::create(['organization_id' => $jr->id, 'name' => 'Petugas SWDKLLJ / PIC Jasa Raharja', 'type' => 'FUNCTIONAL']);
        Position::create(['organization_id' => $pemprov->id, 'name' => 'Auditor Pengawas Pelayanan Publik', 'type' => 'FUNCTIONAL']);

        // 6. Ranks
        Rank::create(['organization_id' => $polri->id, 'code' => 'BRIPDA', 'name' => 'Brigadir Polisi Dua', 'sort_order' => 1]);
        Rank::create(['organization_id' => $polri->id, 'code' => 'BRIPKA', 'name' => 'Brigadir Polisi Kepala', 'sort_order' => 3]);
        Rank::create(['organization_id' => $bapenda->id, 'code' => 'PNS-3A', 'name' => 'Penata Muda / III-a', 'sort_order' => 1]);
        Rank::create(['organization_id' => $bapenda->id, 'code' => 'PNS-3C', 'name' => 'Penata / III-c', 'sort_order' => 3]);
    }
}
