<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Analytics\Services\DataMiningService;
use App\Http\Controllers\Controller;
use App\Models\Office;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DataMiningController extends Controller
{
    public function __construct(
        protected DataMiningService $dataMiningService
    ) {}

    /**
     * Tampilkan Halaman Data Mining System & Analisis Pola Prediktif.
     */
    public function index(Request $request): Response
    {
        $officeFilter = $request->query('office_id');
        $insightsData = $this->dataMiningService->getInsights($officeFilter);

        // Pola Distribusi Waktu Kunjungan Pelapor (Jam Layanan 08.00 - 15.00 WIB)
        $hourlyDistribution = [
            ['hour' => '08:00', 'density' => 45, 'status' => 'Mulai Layanan'],
            ['hour' => '09:00', 'density' => 88, 'status' => 'Padat'],
            ['hour' => '10:00', 'density' => 96, 'status' => 'Puncak (Peak)'],
            ['hour' => '11:00', 'density' => 82, 'status' => 'Padat'],
            ['hour' => '12:00', 'density' => 38, 'status' => 'Istirahat / Bergilir'],
            ['hour' => '13:00', 'density' => 64, 'status' => 'Sedang'],
            ['hour' => '14:00', 'density' => 48, 'status' => 'Melandai'],
            ['hour' => '15:00', 'density' => 20, 'status' => 'Tutup Loket'],
        ];

        // Pola Siklus Tanggal dalam Sebulan (Siklus Pajak)
        $cyclePatterns = [
            ['period' => 'Tgl 1 - 5', 'volume' => 38.2, 'label' => 'Siklus Awal Bulan & Gajian (Tertinggi)'],
            ['period' => 'Tgl 6 - 10', 'volume' => 26.5, 'label' => 'Jatuh Tempo PKB Berjalan'],
            ['period' => 'Tgl 11 - 20', 'volume' => 19.8, 'label' => 'Aktivitas Normal Pelayanan'],
            ['period' => 'Tgl 21 - Akhir', 'volume' => 15.5, 'label' => 'Pemulihan & Penyiapan Rekonsiliasi'],
        ];

        // Analisis Rincian Bottleneck Persyaratan Berkas (19.7% Penundaan)
        $bottlenecks = [
            ['issue' => 'Kuitansi Jual Beli Tanpa Meterai Sah', 'percentage' => 34.5, 'impact' => 'Tinggi', 'category' => 'BBN-KB'],
            ['issue' => 'KTP Asli Pemilik Baru Belum Terbit / e-KTP Buram', 'percentage' => 28.2, 'impact' => 'Tinggi', 'category' => 'Identitas'],
            ['issue' => 'Surat Kuasa Bermeterai Tidak Lengkap (Pihak Ketiga)', 'percentage' => 18.6, 'impact' => 'Sedang', 'category' => 'Regident'],
            ['issue' => 'Fisik Kendaraan Beda Warna / Rangka Tak Terbaca', 'percentage' => 11.4, 'impact' => 'Sedang', 'category' => 'Cek Fisik'],
            ['issue' => 'Keterlambatan Konfirmasi Blokir ETLE Daerah Asal', 'percentage' => 7.3, 'impact' => 'Rendah', 'category' => 'Mutasi'],
        ];

        // Rekomendasi Tindakan AI Terstruktur
        $recommendations = [
            [
                'id' => 'REC-01',
                'title' => 'Terapkan Digital Pre-Screening Berkas di Portal Mandiri',
                'category' => 'Pencegahan Antrean',
                'impact' => 'Reduksi antrean 30%',
                'priority' => 'HIGH',
                'description' => 'Sediakan fitur unggah foto kuitansi dan KTP sebelum masyarakat datang ke loket fisik untuk verifikasi awal otomatis.',
            ],
            [
                'id' => 'REC-02',
                'title' => 'Buka Jalur Khusus Fast-Track Berkas Lengkap Terverifikasi',
                'category' => 'Optimalisasi Loket',
                'impact' => 'Pemangkasan durasi ke 15 menit',
                'priority' => 'HIGH',
                'description' => 'Khusus warga yang telah mengisi formulir online dan berkas lengkap dapat langsung cetak SKPD tanpa antre di loket verifikasi manual.',
            ],
            [
                'id' => 'REC-03',
                'title' => 'Otomasi Notifikasi Pengingat WhatsApp H-30 Sebelum Jatuh Tempo',
                'category' => 'Komunikasi Proaktif',
                'impact' => 'Peningkatan kepatuhan 18%',
                'priority' => 'MEDIUM',
                'description' => 'Kirim pesan pengingat resmi beserta rincian estimasi nominal PKB agar masyarakat tidak menumpuk di awal bulan.',
            ],
        ];

        $officesList = Office::orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('DataMining/Index', [
            'insights' => $insightsData['insights'],
            'topics' => $insightsData['topics'],
            'totalSample' => $insightsData['sample_size'] ?? $insightsData['total_sample'] ?? 0,
            'hourlyDistribution' => $hourlyDistribution,
            'cyclePatterns' => $cyclePatterns,
            'bottlenecks' => $bottlenecks,
            'recommendations' => $recommendations,
            'offices' => $officesList,
            'currentOffice' => $officeFilter,
        ]);
    }
}
