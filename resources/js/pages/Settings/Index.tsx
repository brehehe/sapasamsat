import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Settings,
  Clock,
  Shield,
  Bell,
  Lock,
  Save,
  CheckCircle2,
  Calendar,
  Building2,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Badge } from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface SettingsProps {
  settings: {
    app_name: string;
    app_version: string;
    operating_hours: {
      start: string;
      end: string;
      timezone: string;
      work_days: string;
    };
    sla_thresholds: {
      level_1_percent: number;
      level_2_percent: number;
      escalation_target: string;
    };
    notifications: {
      whatsapp_enabled: boolean;
      email_enabled: boolean;
      in_app_enabled: boolean;
    };
    privacy_security: {
      masking_nik: boolean;
      masking_phone: boolean;
      audit_retention_years: number;
      pdp_compliance: string;
    };
  };
}

export default function SettingsIndex({ settings }: SettingsProps) {
  const { success } = useToast();
  const [formData, setFormData] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    router.post(
      '/settings',
      formData as any,
      {
        preserveScroll: true,
        onSuccess: () => {
          setSaving(false);
          success('Konfigurasi parameter operasional sistem berhasil disimpan.', 'Pengaturan Diperbarui');
        },
        onError: () => {
          setSaving(false);
        },
      }
    );
  };

  return (
    <AppShellLayout title="Pengaturan Sistem Operasional">
      <Head title="Pengaturan Sistem - SAPA Samsat" />

      <div className="w-full max-w-5xl mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002B5B] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-500/30 text-slate-200 border border-slate-400/30">
                Konfigurasi Master Sistem
              </span>
              <span className="text-xs text-blue-200">Samsat Terpadu Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-slate-300" />
              Pengaturan Sistem & Parameter Operasional
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Konfigurasi kalender kerja SLA Asia/Jakarta, ambang batas eskalasi pimpinan, kanal notifikasi, dan kepatuhan privasi PDP.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. Jam Layanan Kantor Samsat */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Jam Layanan Operasional & Kalender Kerja (SLA Engine)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="text-zinc-600 font-semibold block mb-1">Jam Buka Loket:</label>
                <input
                  type="text"
                  value={formData.operating_hours.start}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      operating_hours: { ...formData.operating_hours, start: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 font-mono text-zinc-800"
                />
              </div>

              <div>
                <label className="text-zinc-600 font-semibold block mb-1">Jam Tutup Loket:</label>
                <input
                  type="text"
                  value={formData.operating_hours.end}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      operating_hours: { ...formData.operating_hours, end: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 font-mono text-zinc-800"
                />
              </div>

              <div>
                <label className="text-zinc-600 font-semibold block mb-1">Zona Waktu Resmi:</label>
                <input
                  type="text"
                  disabled
                  value={formData.operating_hours.timezone}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 font-semibold text-zinc-600 cursor-not-allowed"
                />
              </div>
            </div>
            <p className="text-[11px] text-zinc-500">
              * Perhitungan batas waktu SLA hanya berjalan pada jam operasional dan melompati akhir pekan serta hari libur resmi nasional.
            </p>
          </div>

          {/* 2. Ambang Batas Peringatan Eskalasi SLA */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-500" />
              Ambang Batas Peringatan & Jalur Eskalasi SLA
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-zinc-600 font-semibold block mb-1">Peringatan Level 1 (% SLA):</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={formData.sla_thresholds.level_1_percent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sla_thresholds: {
                          ...formData.sla_thresholds,
                          level_1_percent: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 font-mono font-bold text-zinc-800"
                  />
                  <span className="font-bold text-zinc-600">%</span>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1 block">Notifikasi dikirimkan ke PIC penanggung jawab tiket.</span>
              </div>

              <div>
                <label className="text-zinc-600 font-semibold block mb-1">Peringatan Level 2 (% SLA):</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={formData.sla_thresholds.level_2_percent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sla_thresholds: {
                          ...formData.sla_thresholds,
                          level_2_percent: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 font-mono font-bold text-zinc-800"
                  />
                  <span className="font-bold text-zinc-600">%</span>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1 block">Eskalasi langsung ke Supervisor loket & Pimpinan Kantor.</span>
              </div>
            </div>
          </div>

          {/* 3. Saluran Notifikasi Resmi */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-600" />
              <span>Saluran Notifikasi &amp; Outbox</span>
            </h3>

            <div className="space-y-3 text-xs">
              <label className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.notifications.whatsapp_enabled}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notifications: { ...formData.notifications, whatsapp_enabled: e.target.checked },
                    })
                  }
                  className="rounded text-blue-600 w-4 h-4"
                />
                <div>
                  <span className="font-bold text-zinc-800 block">Notifikasi WhatsApp Resmi (WABA)</span>
                  <span className="text-[11px] text-zinc-500">Kirim nomor tiket dan update penyelesaian otomatis ke HP pelapor.</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.notifications.email_enabled}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notifications: { ...formData.notifications, email_enabled: e.target.checked },
                    })
                  }
                  className="rounded text-blue-600 w-4 h-4"
                />
                <div>
                  <span className="font-bold text-zinc-800 block">Notifikasi Email Pengingat</span>
                  <span className="text-[11px] text-zinc-500">Kirim surat tanda bukti aduan dan tautan survei kepuasan IKM.</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.notifications.in_app_enabled}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notifications: { ...formData.notifications, in_app_enabled: e.target.checked },
                    })
                  }
                  className="rounded text-blue-600 w-4 h-4"
                />
                <div>
                  <span className="font-bold text-zinc-800 block">Notifikasi Lonceng In-App Petugas</span>
                  <span className="text-[11px] text-zinc-500">Notifikasi internal sistem untuk tugas PIC dan disposisi sub-task baru.</span>
                </div>
              </label>
            </div>
          </div>

          {/* 4. Kebijakan Privasi & Masking PII UU PDP */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>Kepatuhan Privasi Data Pribadi ({formData.privacy_security.pdp_compliance})</span>
            </h3>

            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-950 space-y-2">
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Masking Data PII Aktif Secara Bawaan (Default On)</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                NIK pelapor dimasking menjadi <code>3578********0001</code> dan nomor HP menjadi <code>0812****7890</code> pada seluruh tampilan publik, log audit, dan ekspor CSV/XLSX.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 font-semibold text-emerald-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.privacy_security.masking_nik}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        privacy_security: { ...formData.privacy_security, masking_nik: e.target.checked },
                      })
                    }
                    className="rounded text-emerald-600"
                  />
                  <span>Aktifkan Masking NIK</span>
                </label>
                <label className="flex items-center gap-2 font-semibold text-emerald-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.privacy_security.masking_phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        privacy_security: { ...formData.privacy_security, masking_phone: e.target.checked },
                      })
                    }
                    className="rounded text-emerald-600"
                  />
                  <span>Aktifkan Masking Nomor HP</span>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#0074CC] hover:bg-blue-700 text-white font-bold text-xs h-10 px-6 flex items-center gap-2 shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Pengaturan'}</span>
            </Button>
          </div>
        </form>
      </div>
    </AppShellLayout>
  );
}
