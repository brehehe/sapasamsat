<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\EGuideline;
use App\Models\Office;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EGuidelineSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('login_id', 'admin')->first() ?? User::first();
        $sbyTimur = Office::where('code', 'SBY-TIMUR')->first();
        $sbySelatan = Office::where('code', 'SBY-SELATAN')->first();
        $polri = Organization::where('code', 'POLRI')->first();
        $bapenda = Organization::where('code', 'BAPENDA')->first();
        $jr = Organization::where('code', 'JASA_RAHARJA')->first();

        $samples = [
            [
                'title' => 'Pedoman Operasional Pelayanan Samsat Surabaya Timur (Manyar)',
                'category' => 'SAMSAT',
                'office_id' => $sbyTimur?->id,
                'organization_id' => null,
                'version' => 'v2.1',
                'description' => 'Buku pedoman alur loket, cek fisik, Drive Thru, serta standar penanganan pengaduan masyarakat di Kantor Bersama Samsat Surabaya Timur.',
                'filename' => 'pedoman-samsat-surabaya-timur.pdf',
                'pages' => [
                    ['SAPA SAMSAT JAWA TIMUR', 'BUKU PEDOMAN OPERASIONAL PELAYANAN', 'Kantor Bersama Samsat Surabaya Timur (Manyar)', 'Edisi Resmi v2.1 - Tahun 2026'],
                    ['BAB 1: STANDAR LAYANAN LOKET', '1. Jam Layanan: Senin - Kamis 08.00 - 15.00 WIB.', '2. Jam Layanan Jumat: 08.00 - 14.30 WIB.', '3. Jam Layanan Sabtu: 08.00 - 12.00 WIB.'],
                    ['BAB 2: ALUR CEK FISIK & PENGESAHAN', '1. Wajib pajak menuju loket Cek Fisik Terpadu.', '2. Verifikasi berkas STNK, BPKB, dan KTP asli.', '3. Pengesahan dan pencetakan SKPD di loket kasir.'],
                    ['BAB 3: PENANGANAN ADUAN & SLA', '1. Setiap kendala dicatat ke sistem SAPA Samsat.', '2. Target respon pertama maksimal 2 jam kerja.', '3. Eskalasi otomatis bila mendekati batas SLA.'],
                ],
            ],
            [
                'title' => 'Pedoman Pelayanan Terpadu Samsat Surabaya Selatan (Ketintang)',
                'category' => 'SAMSAT',
                'office_id' => $sbySelatan?->id,
                'organization_id' => null,
                'version' => 'v1.4',
                'description' => 'Panduan teknis operasional loket pelayanan cepat, antrean prioritas lansia/disabilitas, dan koordinasi tripartit Samsat Ketintang.',
                'filename' => 'pedoman-samsat-surabaya-selatan.pdf',
                'pages' => [
                    ['SAPA SAMSAT JAWA TIMUR', 'BUKU PEDOMAN PELAYANAN TERPADU', 'Kantor Bersama Samsat Surabaya Selatan (Ketintang)', 'Edisi Resmi v1.4 - Tahun 2026'],
                    ['BAB 1: LAYANAN PRIORITAS & FAST-TRACK', '1. Loket khusus lansia, ibu hamil, dan disabilitas.', '2. Layanan Drive Thru pembayaran PKB tahunan.', '3. Estimasi penyelesaian loket cepat 5 - 15 menit.'],
                    ['BAB 2: KOORDINASI TRIPARTIT LOKAL', '1. Polri menangani Regident STNK & BPKB.', '2. Bapenda menangani penetapan PKB & BBN-KB.', '3. Jasa Raharja menangani premi SWDKLLJ.'],
                    ['BAB 3: KEPUASAN MASYARAKAT (IKM)', '1. Pelapor menerima tautan survei pasca layanan.', '2. Evaluasi mutu dilakukan setiap bulan.', '3. Standar target mutu minimal Predikat A.'],
                ],
            ],
            [
                'title' => 'Buku Saku Regident Polri: STNK, BPKB, Mutasi & Blokir ETLE',
                'category' => 'POLRI_REGIDENT',
                'office_id' => null,
                'organization_id' => $polri?->id,
                'version' => 'v3.0',
                'description' => 'Pedoman teknis Ditlantas Polda Jawa Timur mengenai persyaratan registrasi kendaraan bermotor, penggantian STNK hilang, dan buka blokir.',
                'filename' => 'buku-saku-regident-polri.pdf',
                'pages' => [
                    ['DITLANTAS POLDA JAWA TIMUR', 'BUKU SAKU REGISTRASI & IDENTIFIKASI (REGIDENT)', 'Pedoman Teknis STNK, BPKB, Mutasi & Blokir', 'Berdasarkan Perpol No. 7 Tahun 2021'],
                    ['BAB 1: PENGGANTIAN STNK HILANG', '1. Surat Keterangan Kehilangan dari Polsek/Polres.', '2. KTP Asli pemilik kendaraan sesuai BPKB.', '3. BPKB Asli dan hasil cek fisik kendaraan.'],
                    ['BAB 2: MUTASI KELUAR & MASUK DAERAH', '1. Pemeriksaan arsip BPKB & cek fisik kendaraan.', '2. Pencabutan berkas induk di Samsat asal.', '3. Penerbitan Surat Keterangan Fiskal antar daerah.'],
                    ['BAB 3: VALIDASI BLOKIR ERI & ETLE', '1. Pengecekan status kendaraan via sistem ERI.', '2. Penyelesaian konfirmasi tilang elektronik ETLE.', '3. Buka blokir otomatis setelah pembayaran sah.'],
                ],
            ],
            [
                'title' => 'Pedoman Pengelolaan Pajak Daerah (PKB & BBN-KB) Bapenda Jatim',
                'category' => 'BAPENDA_PAJAK',
                'office_id' => null,
                'organization_id' => $bapenda?->id,
                'version' => 'v2.0',
                'description' => 'Panduan perhitungan Pajak Kendaraan Bermotor, Bea Balik Nama ke-2, pajak progresif, dan ketentuan program pemutihan Pemprov Jatim.',
                'filename' => 'pedoman-pkb-bbnkb-bapenda.pdf',
                'pages' => [
                    ['BAPENDA PROVINSI JAWA TIMUR', 'PEDOMAN PENGELOLAAN PAJAK DAERAH', 'Pajak Kendaraan Bermotor (PKB) & BBN-KB', 'Perda Provinsi Jawa Timur No. 8 Tahun 2023'],
                    ['BAB 1: PERHITUNGAN PKB & PROGRESIF', '1. Dasar pengenaan pajak merujuk NJKB resmi.', '2. Tarif progresif berlaku untuk kepemilikan ke-2+.', '3. Wajib pajak dapat melakukan blokir jual beli.'],
                    ['BAB 2: BEA BALIK NAMA (BBN-KB II)', '1. BBN-KB II berlaku untuk penyerahan kendaraan bekas.', '2. Lampirkan kuitansi jual beli bermeterai Rp10.000.', '3. Manfaatkan program pembebasan BBN-KB II Jatim.'],
                    ['BAB 3: KOREKSI DATA & REKONSILIASI', '1. Selisih penetapan PKB diverifikasi via SIMBADA.', '2. Petugas Bapenda memproses sub-task maksimal 1 hari.', '3. TBPKP dicetak sah sebagai bukti pelunasan.'],
                ],
            ],
            [
                'title' => 'Buku Pedoman SWDKLLJ & Santunan PT Jasa Raharja Jatim',
                'category' => 'JASA_RAHARJA',
                'office_id' => null,
                'organization_id' => $jr?->id,
                'version' => 'v1.2',
                'description' => 'Pedoman tarif Sumbangan Wajib Dana Kecelakaan Lalu Lintas Jalan (SWDKLLJ), validasi premi, dan prosedur pengajuan santunan.',
                'filename' => 'pedoman-swdkllj-jasa-raharja.pdf',
                'pages' => [
                    ['PT JASA RAHARJA CABANG JAWA TIMUR', 'PEDOMAN SWDKLLJ & LAYANAN SANTUNAN', 'Perlindungan Dasar Kecelakaan Lalu Lintas Jalan', 'Integrasi Sistem DASI-JR & Samsat Jatim'],
                    ['BAB 1: KEPESERTAAN & TARIF SWDKLLJ', '1. SWDKLLJ dibayarkan bersamaan dengan PKB.', '2. Tarif disesuaikan golongan dan cc kendaraan.', '3. Termasuk biaya penggantian kartu/administrasi.'],
                    ['BAB 2: HAK SANTUNAN KORBAN KECELAKAAN', '1. Biaya perawatan luka-luka di rumah sakit.', '2. Santunan cacat tetap dan meninggal dunia.', '3. Pengajuan terintegrasi dengan laporan Polri.'],
                    ['BAB 3: KOREKSI GOLONGAN PREMI', '1. Kendala tarif SWDKLLJ diteruskan ke PIC JR.', '2. Validasi dilakukan melalui gateway DASI-JR.', '3. Penyelesaian aduan maksimal 1 hari kerja.'],
                ],
            ],
        ];

        foreach ($samples as $item) {
            $path = 'pedoman/'.$item['filename'];
            $pdfBinary = $this->buildMultiPagePdf($item['pages']);
            Storage::disk('local')->put($path, $pdfBinary);

            EGuideline::updateOrCreate(
                ['slug' => Str::slug($item['title'])],
                [
                    'title' => $item['title'],
                    'category' => $item['category'],
                    'office_id' => $item['office_id'],
                    'organization_id' => $item['organization_id'],
                    'version' => $item['version'],
                    'description' => $item['description'],
                    'file_path' => $path,
                    'file_name' => $item['filename'],
                    'file_size' => strlen($pdfBinary),
                    'is_active' => true,
                    'uploaded_by' => $admin?->id,
                ]
            );
        }
    }

    /**
     * Hasilkan dokumen PDF 1.4 multi-halaman yang valid untuk Flipbook Viewer.
     *
     * @param  array<int, array<int, string>>  $pages
     */
    protected function buildMultiPagePdf(array $pages): string
    {
        $objects = [];
        $pageObjectIds = [];
        $nextId = 4;

        // Font object id = 3
        $objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

        foreach ($pages as $idx => $lines) {
            $pageNum = $idx + 1;
            $streamLines = [
                'BT',
                '/F1 15 Tf',
                '50 760 Td',
                '('.$this->escapePdfText($lines[0] ?? 'SAPA SAMSAT').') Tj',
                '/F1 12 Tf',
                '0 -28 Td',
                '('.$this->escapePdfText($lines[1] ?? '').') Tj',
                '/F1 10 Tf',
                '0 -28 Td',
                '('.$this->escapePdfText($lines[2] ?? '').') Tj',
                '0 -20 Td',
                '('.$this->escapePdfText($lines[3] ?? '').') Tj',
                '0 -560 Td',
                '/F1 9 Tf',
                '('.$this->escapePdfText("Dokumen Resmi SAPA Samsat Jawa Timur - Halaman {$pageNum}").') Tj',
                'ET',
            ];
            $stream = implode("\n", $streamLines);

            $contentId = $nextId++;
            $pageId = $nextId++;

            $objects[$contentId] = '<< /Length '.strlen($stream)." >>\nstream\n{$stream}\nendstream";
            $objects[$pageId] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents {$contentId} 0 R >>";
            $pageObjectIds[] = "{$pageId} 0 R";
        }

        $objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        $objects[2] = '<< /Type /Pages /Kids ['.implode(' ', $pageObjectIds).'] /Count '.count($pageObjectIds).' >>';

        ksort($objects);

        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $id => $body) {
            $offsets[$id] = strlen($pdf);
            $pdf .= "{$id} 0 obj\n{$body}\nendobj\n";
        }

        $xrefOffset = strlen($pdf);
        $totalObjects = count($objects) + 1;
        $pdf .= "xref\n0 {$totalObjects}\n";
        $pdf .= "0000000000 65535 f \n";
        for ($i = 1; $i < $totalObjects; $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }
        $pdf .= "trailer\n<< /Size {$totalObjects} /Root 1 0 R >>\nstartxref\n{$xrefOffset}\n%%EOF";

        return $pdf;
    }

    protected function escapePdfText(string $text): string
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    }
}
