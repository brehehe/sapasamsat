<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\BusinessCalendar;
use App\Models\Category;
use App\Models\Organization;
use App\Models\SlaPolicy;
use Illuminate\Database\Seeder;

class CategoryAndSlaSeeder extends Seeder
{
    public function run(): void
    {
        $polri = Organization::where('code', 'POLRI')->first();
        $bapenda = Organization::where('code', 'BAPENDA')->first();
        $jr = Organization::where('code', 'JASA_RAHARJA')->first();

        // 1. Kategori
        $categories = [
            [
                'code' => 'BALIK-NAMA',
                'name' => 'Balik Nama Kendaraan Bermotor (BBNKB)',
                'default_organization_id' => $bapenda?->id,
                'default_sensitivity' => 'NORMAL',
            ],
            [
                'code' => 'MUTASI-KENDARAAN',
                'name' => 'Mutasi Kendaraan (Masuk / Keluar)',
                'default_organization_id' => $polri?->id,
                'default_sensitivity' => 'NORMAL',
            ],
            [
                'code' => 'PAJAK-TAHUNAN',
                'name' => 'Pajak Kendaraan Bermotor (PKB) Tahunan',
                'default_organization_id' => $bapenda?->id,
                'default_sensitivity' => 'NORMAL',
            ],
            [
                'code' => 'STNK-HILANG',
                'name' => 'STNK Hilang atau Rusak',
                'default_organization_id' => $polri?->id,
                'default_sensitivity' => 'NORMAL',
            ],
            [
                'code' => 'BPKB',
                'name' => 'Layanan BPKB & Cek Fisik Khusus',
                'default_organization_id' => $polri?->id,
                'default_sensitivity' => 'NORMAL',
            ],
            [
                'code' => 'SWDKLLJ-KLAIM',
                'name' => 'Kendala SWDKLLJ & Asuransi Jasa Raharja',
                'default_organization_id' => $jr?->id,
                'default_sensitivity' => 'NORMAL',
            ],
            [
                'code' => 'KELUHAN-LAYANAN',
                'name' => 'Keluhan Perilaku Petugas / Fasilitas Loket',
                'default_organization_id' => $bapenda?->id,
                'default_sensitivity' => 'RESTRICTED',
            ],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['code' => $cat['code']], $cat);
        }

        // 2. Business Calendar
        $calendar = BusinessCalendar::firstOrCreate(
            ['name' => 'Kalender Kerja Samsat Jawa Timur'],
            [
                'timezone' => 'Asia/Jakarta',
                'working_hours' => [
                    'monday' => ['start' => '08:00', 'end' => '15:00'],
                    'tuesday' => ['start' => '08:00', 'end' => '15:00'],
                    'wednesday' => ['start' => '08:00', 'end' => '15:00'],
                    'thursday' => ['start' => '08:00', 'end' => '15:00'],
                    'friday' => ['start' => '08:00', 'end' => '14:00'],
                    'saturday' => ['start' => '08:00', 'end' => '12:00'],
                ],
                'holiday_dates' => [
                    '2026-01-01',
                    '2026-08-17',
                    '2026-12-25',
                ],
                'is_default' => true,
            ]
        );

        // 3. Kebijakan SLA
        SlaPolicy::firstOrCreate(
            ['name' => 'SLA Standar Pelayanan Aduan Samsat', 'version' => 1],
            [
                'response_target_minutes' => 60, // 1 jam kerja
                'resolution_target_minutes' => 1440, // 24 jam kerja (3 hari kerja @ 7-8 jam)
                'business_calendar_id' => $calendar->id,
                'pause_rules' => [
                    'allow_pause_for_complainant_document' => true,
                    'allow_pause_for_third_party_inspection' => true,
                ],
                'effective_from' => '2026-01-01 00:00:00+07',
                'is_active' => true,
            ]
        );
    }
}
