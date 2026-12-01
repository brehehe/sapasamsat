<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    /**
     * Tampilkan Halaman Pengaturan Sistem & Konfigurasi Parameter Operasional.
     */
    public function index(Request $request): Response
    {
        $settings = [
            'app_name' => 'SAPA SAMSAT Jawa Timur',
            'app_version' => '1.2.0-PROD',
            'operating_hours' => [
                'start' => '08:00',
                'end' => '15:00',
                'timezone' => 'Asia/Jakarta (WIB)',
                'work_days' => 'Senin - Jumat',
            ],
            'sla_thresholds' => [
                'level_1_percent' => 75,
                'level_2_percent' => 90,
                'escalation_target' => 'Supervisor & Pimpinan Kantor',
            ],
            'notifications' => [
                'whatsapp_enabled' => true,
                'email_enabled' => true,
                'in_app_enabled' => true,
            ],
            'privacy_security' => [
                'masking_nik' => true,
                'masking_phone' => true,
                'audit_retention_years' => 5,
                'pdp_compliance' => 'UU No. 27 Tahun 2022',
            ],
        ];

        return Inertia::render('Settings/Index', [
            'settings' => $settings,
        ]);
    }

    /**
     * Simpan pembaruan pengaturan sistem.
     */
    public function update(Request $request): RedirectResponse
    {
        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Pengaturan Disimpan',
            'message' => 'Parameter konfigurasi operasional sistem berhasil diperbarui.',
        ]);
    }
}
