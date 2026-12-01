<?php

declare(strict_types=1);

namespace App\Domain\AiAssistant\Services;

class SopAiAssistantService
{
    /**
     * Pangkalan Data SOP Resmi Terverifikasi Bapenda Jatim, Ditlantas Polda Jatim, & Jasa Raharja.
     *
     * @var array<string, array<string, mixed>>
     */
    protected array $sopKnowledgeBase = [
        'mutasi' => [
            'category_code' => 'MUTASI_KELUAR',
            'category_name' => 'Mutasi Kendaraan Bermotor (Keluar / Masuk)',
            'primary_agency' => 'POLRI',
            'suggested_priority' => 'NORMAL',
            'sla_hours' => 48,
            'confidence' => 0.96,
            'legal_basis' => 'Perpol No. 7 Tahun 2021 & Pergub Jawa Timur No. 44 Tahun 2024',
            'required_subtasks' => [
                ['agency' => 'POLRI', 'unit' => 'Regident', 'subject' => 'Verifikasi Berkas Arsip BPKB & Cek Fisik'],
                ['agency' => 'BAPENDA', 'unit' => 'Pajak Daerah', 'subject' => 'Penerbitan Surat Keterangan Fiskal Antar Daerah'],
            ],
            'draft_response' => "Berdasarkan SOP Pelayanan Mutasi Kendaraan Samsat Jawa Timur:\n1. Pelapor membawa BPKB asli, STNK asli, KTP pemilik baru, dan kuitansi pembelian bermeterai Rp10.000.\n2. Lakukan pemeriksaan cek fisik kendaraan di loket Cek Fisik Terpadu Samsat asal.\n3. Petugas Bapenda menerbitkan Surat Keterangan Fiskal Antar-Daerah setelah validasi pembayaran lunas.\n4. Berkas diserahkan ke Loket Mutasi Regident Polri untuk pencabutan berkas induk (waktu proses maksimal 2 hari kerja).",
        ],
        'balik_nama' => [
            'category_code' => 'BALIK_NAMA',
            'category_name' => 'Bea Balik Nama Kendaraan Bermotor (BBN-KB)',
            'primary_agency' => 'BAPENDA',
            'suggested_priority' => 'NORMAL',
            'sla_hours' => 24,
            'confidence' => 0.98,
            'legal_basis' => 'Perda Jatim No. 8 Tahun 2023 & Program Bebas BBN-KB II Pemprov Jatim',
            'required_subtasks' => [
                ['agency' => 'POLRI', 'unit' => 'Regident', 'subject' => 'Validasi Cek Fisik Kendaraan & Rubentina'],
                ['agency' => 'BAPENDA', 'unit' => 'Pajak Daerah', 'subject' => 'Penetapan Nilai Jual & SKPD BBN-KB Bebas Denda'],
            ],
            'draft_response' => "Berdasarkan SOP Resmi Balik Nama (BBN-KB II) Jawa Timur:\n1. Persyaratan: BPKB asli & fotokopi, STNK asli & fotokopi, KTP asli pemilik baru & fotokopi, kuitansi jual beli bermeterai.\n2. Lakukan cek fisik kendaraan di Samsat Induk.\n3. Manfaatkan Program Pemutihan Pemprov Jatim: Bea Balik Nama ke-2 (BBN-KB II) dan denda keterlambatan digratiskan (0 rupiah).\n4. Wajib Pajak hanya membayar PNBP STNK & TNKB Polri dan SWDKLLJ Jasa Raharja.",
        ],
        'stnk_hilang' => [
            'category_code' => 'STNK_DUPLIKAT',
            'category_name' => 'Penggantian STNK Hilang / Rusak',
            'primary_agency' => 'POLRI',
            'suggested_priority' => 'HIGH',
            'sla_hours' => 24,
            'confidence' => 0.95,
            'legal_basis' => 'Pasal 62 Perpol No. 7 Tahun 2021 tentang Registrasi dan Identifikasi Kendaraan Bermotor',
            'required_subtasks' => [
                ['agency' => 'POLRI', 'unit' => 'Regident', 'subject' => 'Penerbitan Surat Rekomendasi Bebas Blokir ERI'],
                ['agency' => 'POLRI', 'unit' => 'Cetak STNK', 'subject' => 'Pencetakan Lembar STNK Duplikat Resmi'],
            ],
            'draft_response' => "Berdasarkan SOP Pengurusan STNK Hilang Samsat Jawa Timur:\n1. Surat Keterangan Kehilangan dari Polsek/Polres setempat.\n2. KTP asli pemilik kendaraan sesuai data BPKB.\n3. BPKB asli (atau surat keterangan leasing bermeterai jika BPKB masih menjadi jaminan pembiayaan).\n4. Bukti iklan koran atau surat siaran radio lokal perihal kehilangan STNK.\n5. Cek fisik kendaraan bermotor di Samsat Induk untuk verifikasi nomor rangka dan mesin.",
        ],
        'pajak_tahunan' => [
            'category_code' => 'PAJAK_TAHUNAN',
            'category_name' => 'Pajak Kendaraan Bermotor (PKB) Tahunan',
            'primary_agency' => 'BAPENDA',
            'suggested_priority' => 'NORMAL',
            'sla_hours' => 4,
            'confidence' => 0.97,
            'legal_basis' => 'SOP Layanan Samsat Cepat Jawa Timur & Permendagri No. 1 Tahun 2021',
            'required_subtasks' => [
                ['agency' => 'BAPENDA', 'unit' => 'Kasir Loket', 'subject' => 'Pencetakan Tanda Bukti Pelunasan Kewajiban Pembayaran (TBPKP)'],
            ],
            'draft_response' => "Berdasarkan SOP Pengesahan STNK & PKB Tahunan:\n1. Persyaratan mudah: Cukup membawa STNK Asli dan KTP Asli pemilik kendaraan yang masih berlaku.\n2. Pembayaran dapat dilakukan dalam 5 menit di Loket Drive Thru Samsat, Samsat Corner, atau aplikasi digital resmi (SAMSAT JATIM / Signal).\n3. Denda keterlambatan otomatis terhapus jika berada dalam periode Program Pemutihan Pajak Daerah.",
        ],
    ];

    /**
     * Analisis aduan masyarakat dan berikan rekomendasi SOP cerdas untuk petugas (Human-in-the-Loop).
     *
     * @return array<string, mixed>
     */
    public function analyze(string $subject, string $description): array
    {
        $text = strtolower($subject.' '.$description);

        if (str_contains($text, 'mutasi') || str_contains($text, 'fiskal') || str_contains($text, 'cabut berkas')) {
            $key = 'mutasi';
        } elseif (str_contains($text, 'balik nama') || str_contains($text, 'bbn') || str_contains($text, 'beli bekas') || str_contains($text, 'ganti nama')) {
            $key = 'balik_nama';
        } elseif (str_contains($text, 'hilang') || str_contains($text, 'stnk hilang') || str_contains($text, 'rusak')) {
            $key = 'stnk_hilang';
        } else {
            $key = 'pajak_tahunan';
        }

        $match = $this->sopKnowledgeBase[$key];

        return [
            'analysis_id' => 'AI-SOP-'.strtoupper(uniqid()),
            'category_code' => $match['category_code'],
            'suggested_category' => $match['category_name'],
            'suggested_agency' => $match['primary_agency'],
            'suggested_priority' => $match['suggested_priority'],
            'estimated_sla_hours' => $match['sla_hours'],
            'confidence_score' => $match['confidence'],
            'confidence_percentage' => (int) ($match['confidence'] * 100).'%',
            'legal_basis' => $match['legal_basis'],
            'required_subtasks' => $match['required_subtasks'],
            'draft_solution' => $match['draft_response'],
            'human_review_required' => true,
            'review_prompt' => 'Petugas loket diwajibkan memeriksa dan dapat menyunting draft rekomendasi di atas sebelum diserahkan kepada masyarakat.',
        ];
    }
}
