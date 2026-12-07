<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\User;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('login_id', 'admin')->first() ?? User::first();

        $items = [
            [
                'category' => 'Pajak & PKB',
                'question' => 'Syarat bayar pajak tahunan?',
                'answer' => "Syarat bayar pajak tahunan (pengesahan STNK) adalah:\n• STNK asli dan fotokopi.\n• KTP asli pemilik sesuai STNK dan fotokopi.\n• Bukti pembayaran tahun sebelumnya (jika ada).",
                'sort_order' => 1,
            ],
            [
                'category' => 'Pengaduan & Tracking',
                'question' => 'Cara cek status aduan?',
                'answer' => 'Gunakan menu Cek Status Aduan di aplikasi SAPA Samsat, lalu masukkan nomor tiket (contoh: SAPA-SBYTIMUR-20261207-0001) atau 4 digit terakhir nomor HP yang terdaftar saat membuat aduan untuk melihat progres penanganan secara real-time.',
                'sort_order' => 2,
            ],
            [
                'category' => 'Pelayanan & Jam Kerja',
                'question' => 'Jam layanan Samsat?',
                'answer' => "Jam operasional loket Samsat Induk:\n• Senin - Kamis: pukul 08.00 - 15.00 WIB\n• Jumat: pukul 08.00 - 14.30 WIB\n• Sabtu: pukul 08.00 - 12.00 WIB\nLayanan Samsat Drive Thru & Corner mengikuti jadwal masing-masing wilayah.",
                'sort_order' => 3,
            ],
            [
                'category' => 'STNK & BPKB',
                'question' => 'Dokumen untuk balik nama kendaraan bermotor?',
                'answer' => "Persyaratan Balik Nama (BBN-KB):\n• BPKB asli dan fotokopi.\n• STNK asli dan fotokopi.\n• KTP asli pemilik baru dan fotokopi.\n• Kuitansi jual beli bermeterai Rp10.000.\n• Hasil cek fisik kendaraan bermotor dari Samsat.",
                'sort_order' => 4,
            ],
            [
                'category' => 'STNK & BPKB',
                'question' => 'Bagaimana prosedur pengurusan STNK hilang atau rusak?',
                'answer' => "Syarat penggantian STNK hilang/rusak:\n• Surat Keterangan Kehilangan dari Polsek/Polres setempat.\n• KTP asli pemilik kendaraan sesuai data BPKB.\n• BPKB asli (atau surat keterangan leasing jika masih dalam pembiayaan).\n• Cek fisik kendaraan bermotor di Samsat Induk.",
                'sort_order' => 5,
            ],
        ];

        foreach ($items as $item) {
            Faq::firstOrCreate(
                ['question' => $item['question']],
                [
                    'category' => $item['category'],
                    'answer' => $item['answer'],
                    'sort_order' => $item['sort_order'],
                    'is_active' => true,
                    'created_by' => $admin?->id,
                ]
            );
        }
    }
}
