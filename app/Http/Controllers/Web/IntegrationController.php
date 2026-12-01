<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Integration\Services\TripartiteIntegrationService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IntegrationController extends Controller
{
    public function __construct(
        protected TripartiteIntegrationService $tripartiteService
    ) {}

    /**
     * Tampilkan Halaman Integrasi Data Samsat (Dashboard Gateway Terpadu).
     */
    public function index(Request $request): Response
    {
        $gateways = [
            [
                'id' => 'polri_eri',
                'agency' => 'Polri (Ditlantas Polda Jatim)',
                'name' => 'Electronic Registration & Identification (ERI)',
                'endpoint' => 'https://eri.korlantas.polri.go.id/api/v2/vehicle',
                'status' => 'CONNECTED',
                'latency_ms' => 42,
                'uptime_percent' => 99.8,
                'last_sync' => now('Asia/Jakarta')->subMinutes(2)->isoFormat('HH:mm:ss'),
                'description' => 'Validasi nomor rangka, nomor mesin, kepemilikan BPKB, masa berlaku STNK, dan status blokir pidana/tilang ETLE.',
            ],
            [
                'id' => 'bapenda_simbada',
                'agency' => 'Bapenda Provinsi Jawa Timur',
                'name' => 'Sistem Informasi Manajemen Pajak Daerah (SIMBADA)',
                'endpoint' => 'https://simbada.bapenda.jatimprov.go.id/api/v1/pkb',
                'status' => 'CONNECTED',
                'latency_ms' => 28,
                'uptime_percent' => 99.9,
                'last_sync' => now('Asia/Jakarta')->subMinutes(1)->isoFormat('HH:mm:ss'),
                'description' => 'Penetapan Nilai Jual Kendaraan Bermotor (NJKB), Pajak Kendaraan Bermotor (PKB), Bea Balik Nama (BBN-KB), dan program pemutihan denda.',
            ],
            [
                'id' => 'jasaraharja_dasi',
                'agency' => 'PT Jasa Raharja Cabang Jawa Timur',
                'name' => 'DASI-JR Integrasi Santunan & SWDKLLJ',
                'endpoint' => 'https://dasi.jasaraharja.co.id/api/v3/swdkllj',
                'status' => 'CONNECTED',
                'latency_ms' => 35,
                'uptime_percent' => 99.7,
                'last_sync' => now('Asia/Jakarta')->subMinutes(3)->isoFormat('HH:mm:ss'),
                'description' => 'Pengelolaan iuran wajib SWDKLLJ, riwayat klaim asuransi kecelakaan, dan validasi premi asuransi perlindungan masyarakat.',
            ],
            [
                'id' => 'whatsapp_gateway',
                'agency' => 'Kanal Publik Resmi',
                'name' => 'WhatsApp Notification Gateway (Official WABA)',
                'endpoint' => 'https://graph.facebook.com/v19.0/messages',
                'status' => 'CONNECTED',
                'latency_ms' => 110,
                'uptime_percent' => 99.5,
                'last_sync' => now('Asia/Jakarta')->subMinutes(5)->isoFormat('HH:mm:ss'),
                'description' => 'Pengiriman notifikasi otomatis nomor tiket aduan, pembaruan status penyelesaian, dan link survei kepuasan IKM.',
            ],
        ];

        // Riwayat Log Integrasi Terakhir
        $recentQueries = [
            [
                'nopol' => 'L 1945 SS',
                'service' => 'ERI Korlantas',
                'response_time' => '38 ms',
                'result' => 'MATCH_FOUND',
                'status' => 'SUCCESS',
                'timestamp' => now('Asia/Jakarta')->subMinutes(4)->isoFormat('HH:mm:ss'),
            ],
            [
                'nopol' => 'W 2024 NA',
                'service' => 'SIMBADA Bapenda',
                'response_time' => '24 ms',
                'result' => 'PKB_CALCULATED',
                'status' => 'SUCCESS',
                'timestamp' => now('Asia/Jakarta')->subMinutes(8)->isoFormat('HH:mm:ss'),
            ],
            [
                'nopol' => 'N 8888 XX',
                'service' => 'DASI Jasa Raharja',
                'response_time' => '31 ms',
                'result' => 'PREMI_ACTIVE',
                'status' => 'SUCCESS',
                'timestamp' => now('Asia/Jakarta')->subMinutes(12)->isoFormat('HH:mm:ss'),
            ],
            [
                'nopol' => 'L 9999 ZZ',
                'service' => 'All Gateway',
                'response_time' => '65 ms',
                'result' => 'VERIFIED',
                'status' => 'SUCCESS',
                'timestamp' => now('Asia/Jakarta')->subMinutes(18)->isoFormat('HH:mm:ss'),
            ],
        ];

        return Inertia::render('Integration/Index', [
            'gateways' => $gateways,
            'recentQueries' => $recentQueries,
            'stats' => [
                'total_queries_today' => 4820,
                'success_rate' => 99.8,
                'avg_latency' => '35 ms',
                'active_endpoints' => 4,
            ],
        ]);
    }

    /**
     * AJAX endpoint untuk live cek data nomor polisi ke 3 instansi.
     */
    public function check(Request $request): JsonResponse
    {
        $nopol = $request->query('nopol', 'L 1945 SS');
        $forceOffline = $request->boolean('force_offline', false);

        $polri = $this->tripartiteService->checkRegidentPolri((string) $nopol, $forceOffline);
        $bapenda = $this->tripartiteService->checkBapendaPkb((string) $nopol, $forceOffline);
        $jasaRaharja = $this->tripartiteService->checkJasaRaharja((string) $nopol, $forceOffline);

        $isAllOnline = ($polri['status'] ?? '') === 'ONLINE' &&
            ($bapenda['status'] ?? '') === 'ONLINE' &&
            ($jasaRaharja['status'] ?? '') === 'ONLINE';

        $data = [
            'nopol' => strtoupper(trim((string) $nopol)),
            'timestamp' => now('Asia/Jakarta')->toIso8601String(),
            'polri' => $polri,
            'bapenda' => $bapenda,
            'jasa_raharja' => $jasaRaharja,
            'is_all_online' => $isAllOnline,
        ];

        return response()->json([
            'success' => true,
            'data' => $data,
            'nopol' => $data['nopol'],
            'timestamp' => $data['timestamp'],
            'polri' => $polri,
            'bapenda' => $bapenda,
            'jasa_raharja' => $jasaRaharja,
            'is_all_online' => $isAllOnline,
        ]);
    }
}
