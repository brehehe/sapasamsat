<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Office;
use Inertia\Inertia;
use Inertia\Response;

class ServiceScheduleController extends Controller
{
    /**
     * Tampilkan halaman jadwal operasional loket, daftar kantor Samsat, dan standar layanan.
     */
    public function index(): Response
    {
        $offices = Office::query()
            ->with(['region', 'organizations'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(fn (Office $office) => [
                'id' => $office->id,
                'code' => $office->code,
                'name' => $office->name,
                'region_name' => $office->region?->name ?? 'Jawa Timur',
                'address' => $office->address ?? 'Jawa Timur',
                'timezone' => $office->timezone ?? 'Asia/Jakarta',
                'service_hours' => $office->service_hours,
                'organizations' => $office->organizations->pluck('code')->toArray(),
            ]);

        $channels = [
            [
                'name' => 'Samsat Induk Kabupaten / Kota',
                'hours' => 'Senin - Kamis: 08.00 - 15.00 WIB | Jumat: 08.00 - 14.30 WIB | Sabtu: 08.00 - 12.00 WIB',
                'services' => 'PKB Tahunan, Ganti STNK 5 Tahunan, Cek Fisik, BBN-KB, Mutasi Keluar/Masuk, STNK Hilang',
                'status' => 'Aktif',
            ],
            [
                'name' => 'Samsat Drive Thru & Samsat Corner',
                'hours' => 'Senin - Sabtu: 08.30 - 14.00 WIB (Mengikuti jam operasional mal/pusat layanan)',
                'services' => 'Pengesahan STNK & Pembayaran PKB Tahunan Cepat (5 Menit)',
                'status' => 'Aktif',
            ],
            [
                'name' => 'Samsat Keliling (Samling)',
                'hours' => 'Senin - Sabtu: 08.30 - 13.00 WIB (Jadwal rotasi titik kecamatan)',
                'services' => 'Pengesahan STNK & Pembayaran PKB Tahunan',
                'status' => 'Aktif',
            ],
            [
                'name' => 'Portal Pengaduan Online SAPA Samsat',
                'hours' => '24 Jam / 7 Hari (Respon petugas mengikuti jam kerja WIB)',
                'services' => 'Pengaduan, Aspirasi, Konsultasi Persyaratan, & Pelacakan Tiket Real-Time',
                'status' => 'Online 24/7',
            ],
        ];

        $serviceStandards = [
            [
                'title' => 'Pajak Kendaraan Bermotor (PKB) Tahunan',
                'duration' => '5 - 15 Menit',
                'agency' => 'Bapenda & Polri',
                'requirements' => ['STNK Asli', 'KTP Asli pemilik sesuai STNK'],
            ],
            [
                'title' => 'Perpanjangan STNK 5 Tahunan & Ganti TNKB',
                'duration' => '30 - 60 Menit',
                'agency' => 'Polri, Bapenda, Jasa Raharja',
                'requirements' => ['STNK Asli', 'BPKB Asli', 'KTP Asli Pemilik', 'Hasil Cek Fisik Kendaraan'],
            ],
            [
                'title' => 'Bea Balik Nama Kendaraan (BBN-KB II)',
                'duration' => '1 - 2 Hari Kerja',
                'agency' => 'Polri & Bapenda',
                'requirements' => ['BPKB & STNK Asli', 'KTP Pemilik Baru', 'Kuitansi Jual Beli Bermeterai Rp10.000', 'Cek Fisik'],
            ],
            [
                'title' => 'Mutasi Keluar / Masuk Antar Daerah',
                'duration' => '2 - 5 Hari Kerja',
                'agency' => 'Polri & Bapenda',
                'requirements' => ['BPKB & STNK Asli', 'KTP Pemilik Baru', 'Cek Fisik Kendaraan', 'Surat Keterangan Fiskal'],
            ],
        ];

        return Inertia::render('ServiceSchedule/Index', [
            'offices' => $offices,
            'channels' => $channels,
            'serviceStandards' => $serviceStandards,
        ]);
    }
}
