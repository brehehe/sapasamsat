<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    private const SETTINGS_FILE = 'system_settings.json';

    /**
     * Tampilkan Halaman Pengaturan Sistem & Konfigurasi Parameter Operasional.
     */
    public function index(Request $request): Response
    {
        $this->authorizeManage();

        return Inertia::render('Settings/Index', [
            'settings' => $this->loadSettings(),
        ]);
    }

    /**
     * Simpan pembaruan pengaturan sistem secara persisten.
     */
    public function update(Request $request): RedirectResponse
    {
        $this->authorizeManage();
        $validated = $request->validate([
            'operating_hours.start' => ['required', 'string', 'max:10'],
            'operating_hours.end' => ['required', 'string', 'max:10'],
            'operating_hours.work_days' => ['nullable', 'string', 'max:60'],
            'sla_thresholds.level_1_percent' => ['required', 'integer', 'min:10', 'max:95'],
            'sla_thresholds.level_2_percent' => ['required', 'integer', 'min:20', 'max:100'],
            'sla_thresholds.escalation_target' => ['nullable', 'string', 'max:150'],
            'notifications.whatsapp_enabled' => ['nullable', 'boolean'],
            'notifications.email_enabled' => ['nullable', 'boolean'],
            'notifications.in_app_enabled' => ['nullable', 'boolean'],
            'privacy_security.masking_nik' => ['nullable', 'boolean'],
            'privacy_security.masking_phone' => ['nullable', 'boolean'],
            'privacy_security.audit_retention_years' => ['nullable', 'integer', 'min:1', 'max:20'],
        ]);

        $current = $this->loadSettings();
        $merged = array_replace_recursive($current, $validated);

        Storage::disk('local')->put(
            self::SETTINGS_FILE,
            json_encode($merged, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
        );

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Pengaturan Disimpan',
            'message' => 'Parameter konfigurasi operasional sistem berhasil diperbarui dan disimpan.',
        ]);
    }

    /**
     * Muat konfigurasi sistem dari berkas lokal atau nilai bawaan.
     *
     * @return array<string, mixed>
     */
    protected function loadSettings(): array
    {
        $defaults = [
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

        if (! Storage::disk('local')->exists(self::SETTINGS_FILE)) {
            return $defaults;
        }

        $decoded = json_decode((string) Storage::disk('local')->get(self::SETTINGS_FILE), true);

        return is_array($decoded) ? array_replace_recursive($defaults, $decoded) : $defaults;
    }

    protected function authorizeManage(): void
    {
        /** @var User|null $user */
        $user = Auth::user();
        if (! $user || ! $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola pengaturan sistem.');
        }
    }
}
