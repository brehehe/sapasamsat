import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Filter,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Layers,
  Sparkles,
  BarChart3,
  PieChart,
  Users,
  Award,
  Star,
  Activity,
  ArrowUpRight,
  Building2,
  ChevronRight,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import {
  Card,
  Button,
  Badge,
  Input,
  Select,
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface MetricsSummary {
  period_type: string;
  period_label: string;
  start_date: string;
  end_date: string;
  total_tickets: number;
  in_progress_tickets: number;
  resolved_tickets: number;
  overdue_tickets: number;
  compliance_rate: number;
  ikm_score: number;
  ikm_grade: string;
  categories: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  organizations: Array<{
    code: string;
    name: string;
    task_count: number;
  }>;
}

interface ReportJobItem {
  id: string;
  format: string;
  status: 'QUEUED' | 'PROCESSING' | 'READY' | 'FAILED';
  filters: Record<string, any>;
  created_at: string;
  expires_at?: string;
  download_url?: string | null;
}

interface ReportsProps {
  metrics: MetricsSummary;
  filters: Record<string, any>;
  reportJobs: {
    data: ReportJobItem[];
    current_page: number;
    last_page: number;
    total: number;
  };
  categories: Array<{ id: string; code: string; name: string }>;
  organizations: Array<{ id: string; code: string; name: string }>;
}

export default function ReportsIndex({
  metrics,
  filters: initialFilters,
  reportJobs,
  categories,
  organizations,
}: ReportsProps) {
  const { success, error, info } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeReportTab, setActiveReportTab] = useState<'overview' | 'weekly' | 'monthly' | 'annual' | 'ikm'>('overview');

  // Form Generator Ekspor Kustom
  const [formData, setFormData] = useState({
    period_type: initialFilters.period_type || 'bulanan',
    start_date: initialFilters.start_date || '',
    end_date: initialFilters.end_date || '',
    format: 'CSV',
    category_id: initialFilters.category_id || '',
    status: initialFilters.status || '',
    priority: initialFilters.priority || '',
  });

  const handlePeriodChange = (type: string) => {
    setFormData((prev) => ({ ...prev, period_type: type }));
    router.get(
      '/reports',
      { period_type: type },
      { preserveState: true, preserveScroll: true }
    );
  };

  const handleSubmitExport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    router.post(
      '/reports',
      formData,
      {
        preserveScroll: true,
        onSuccess: () => {
          setIsSubmitting(false);
          success('Job ekspor berhasil dibuat dan berkas siap diunduh.', 'Ekspor Selesai');
        },
        onError: () => {
          setIsSubmitting(false);
          error('Gagal membuat job ekspor. Silakan periksa parameter filter.', 'Terjadi Kendala');
        },
      }
    );
  };

  // Mock data mingguan untuk chart
  const weeklyDailyData = [
    { day: 'Senin', total: 42, resolved: 40, pending: 2 },
    { day: 'Selasa', total: 55, resolved: 52, pending: 3 },
    { day: 'Rabu', total: 48, resolved: 46, pending: 2 },
    { day: 'Kamis', total: 52, resolved: 50, pending: 2 },
    { day: 'Jumat', total: 38, resolved: 36, pending: 2 },
    { day: 'Sabtu', total: 24, resolved: 22, pending: 2 },
  ];

  // Mock data bulanan untuk 4 pekan
  const monthlyWeeksData = [
    { week: 'Pekan I (1-7 Nov)', volume: 410, sla: 96.2 },
    { week: 'Pekan II (8-14 Nov)', volume: 480, sla: 95.8 },
    { week: 'Pekan III (15-21 Nov)', volume: 560, sla: 97.4 },
    { week: 'Pekan IV (22-28 Nov)', volume: 390, sla: 98.0 },
  ];

  // Data 9 unsur IKM Permenpan-RB No. 14 Tahun 2017
  const ikmElements = [
    { name: '1. Kesesuaian Persyaratan Pelayanan', score: 92.4, grade: 'Sangat Baik', color: 'bg-emerald-500' },
    { name: '2. Kemudahan Prosedur Pelayanan', score: 88.6, grade: 'Sangat Baik', color: 'bg-blue-600' },
    { name: '3. Kecepatan Waktu Pelayanan', score: 86.2, grade: 'Baik', color: 'bg-sky-500' },
    { name: '4. Kewajaran Biaya / Tarif Resmi', score: 94.8, grade: 'Sangat Baik', color: 'bg-emerald-600' },
    { name: '5. Kesesuaian Spesifikasi Produk', score: 90.1, grade: 'Sangat Baik', color: 'bg-indigo-500' },
    { name: '6. Kompetensi / Kemampuan Petugas', score: 89.5, grade: 'Sangat Baik', color: 'bg-blue-500' },
    { name: '7. Perilaku & Keramahan Petugas', score: 91.8, grade: 'Sangat Baik', color: 'bg-emerald-500' },
    { name: '8. Kualitas Sarana & Prasarana Loket', score: 84.7, grade: 'Baik (Prioritas Perbaikan)', color: 'bg-amber-500' },
    { name: '9. Penanganan Aduan & Konsultasi', score: 87.3, grade: 'Sangat Baik', color: 'bg-cyan-600' },
  ];

  return (
    <AppShellLayout title="Laporan & Analisa Periodik">
      <Head title="Pusat Laporan & Ekspor - SAPA Samsat Jatim" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner Halaman */}
        <div className="bg-gradient-to-r from-[#002244] via-[#003875] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30">
                  Fase 3: MVP Pilot Resmi
                </span>
                <span className="text-[11px] text-blue-200 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Data Terverifikasi Bapenda, Polri, & Jasa Raharja</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Pusat Laporan & Analisa Kinerja Pelayanan
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl leading-relaxed">
                Akses dokumen evaluasi berkala terpisah, visualisasi grafik interaktif, generator ekspor data terverifikasi, dan analisa kepuasan masyarakat lintas Samsat se-Jawa Timur.
              </p>
            </div>

            {/* Quick Export Direct Button */}
            <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
              <a
                href="/reports/download/bulanan"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-2xl text-xs font-bold bg-white text-[#002244] hover:bg-blue-50 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <FileText className="w-4 h-4 text-blue-700" />
                <span>Dokumen PDF Resmi</span>
              </a>
            </div>
          </div>
        </div>

        {/* TAB NAVIGATOR LAPORAN TERPISAH (SESUAI PERMINTAAN USER) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'overview', label: 'Ringkasan & Generator Ekspor', icon: FileSpreadsheet },
            { id: 'weekly', label: 'Laporan Mingguan (7 Hari)', icon: Calendar },
            { id: 'monthly', label: 'Laporan Bulanan (Evaluasi)', icon: TrendingUp },
            { id: 'annual', label: 'Laporan Tahunan & Tripartit', icon: ShieldCheck },
            { id: 'ikm', label: 'Laporan Survei IKM (Permenpan)', icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeReportTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveReportTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#001D4A] text-white shadow-md ring-2 ring-blue-500/20'
                    : 'bg-white text-zinc-600 hover:text-zinc-900 hover:bg-blue-50/60 border border-zinc-200/80 shadow-2xs'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-blue-600'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: RINGKASAN & GENERATOR EKSPOR (DEFAULT) */}
        {/* ========================================================================= */}
        {activeReportTab === 'overview' && (
          <div className="space-y-5">
            {/* 1. KARTU DOKUMEN LAPORAN RESMI PERIODIK */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Laporan Mingguan */}
              <div className="bg-white rounded-2xl p-4 border border-blue-100/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200">
                      7 Hari Terakhir
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveReportTab('weekly')}
                      className="text-[10px] text-blue-600 font-bold hover:underline"
                    >
                      Buka Tab Detail →
                    </button>
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 group-hover:text-[#0074CC] transition-colors">
                    Laporan Mingguan Samsat Jatim
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1 leading-snug">
                    Ringkasan operasional loket, eskalasi SLA, dan kepatuhan penyelesaian sepekan terakhir.
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 mt-3 flex items-center gap-2">
                  <a
                    href="/reports/download/mingguan"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold bg-[#0074CC] hover:bg-blue-700 text-white flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Lihat Dokumen PDF</span>
                  </a>
                  <a
                    href="/reports/download/mingguan?format=csv"
                    className="py-1.5 px-2.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center gap-1.5 transition-colors"
                    title="Unduh Data CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </a>
                </div>
              </div>

              {/* Laporan Bulanan */}
              <div className="bg-white rounded-2xl p-4 border border-blue-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ring-2 ring-blue-500/10 group">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Bulan Berjalan
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveReportTab('monthly')}
                      className="text-[10px] text-blue-700 font-bold hover:underline"
                    >
                      Buka Tab Detail →
                    </button>
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 group-hover:text-[#0074CC] transition-colors">
                    Laporan Bulanan Evaluasi Pelayanan
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1 leading-snug">
                    Analisa menyeluruh volume aduan, tren data mining, indeks kepuasan masyarakat (IKM), dan SLA.
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 mt-3 flex items-center gap-2">
                  <a
                    href="/reports/download/bulanan"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold bg-[#002B5C] hover:bg-blue-950 text-white flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Lihat Dokumen PDF</span>
                  </a>
                  <a
                    href="/reports/download/bulanan?format=csv"
                    className="py-1.5 px-2.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center gap-1.5 transition-colors"
                    title="Unduh Data CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </a>
                </div>
              </div>

              {/* Laporan Tahunan */}
              <div className="bg-white rounded-2xl p-4 border border-blue-100/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200">
                      Tahun Anggaran
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveReportTab('annual')}
                      className="text-[10px] text-blue-600 font-bold hover:underline"
                    >
                      Buka Tab Detail →
                    </button>
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 group-hover:text-[#0074CC] transition-colors">
                    Laporan Tahunan Kinerja Tripartit
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1 leading-snug">
                    Akumulasi capaian tahunan koordinasi Ditlantas Polda Jatim, Bapenda Jatim, dan PT Jasa Raharja.
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 mt-3 flex items-center gap-2">
                  <a
                    href="/reports/download/tahunan"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold bg-[#0074CC] hover:bg-blue-700 text-white flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Lihat Dokumen PDF</span>
                  </a>
                  <a
                    href="/reports/download/tahunan?format=csv"
                    className="py-1.5 px-2.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center gap-1.5 transition-colors"
                    title="Unduh Data CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </a>
                </div>
              </div>
            </div>

            {/* 2. RINGKASAN METRIK PERIODE AKTIF */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-blue-100/90 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-100">
                <div>
                  <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-700" />
                    <span>Ringkasan Kinerja: {metrics.period_label}</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Batas data: {metrics.start_date} s.d. {metrics.end_date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-500">Kepatuhan SLA:</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {metrics.compliance_rate}% Tepat Waktu
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-zinc-50/80 p-3 rounded-2xl border border-zinc-200/60">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Aduan</span>
                  <span className="text-lg font-black text-zinc-900 mt-0.5 block">{metrics.total_tickets}</span>
                  <span className="text-[10px] text-blue-600 font-semibold">Tercatat di sistem</span>
                </div>
                <div className="bg-zinc-50/80 p-3 rounded-2xl border border-zinc-200/60">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Selesai Resmi</span>
                  <span className="text-lg font-black text-emerald-600 mt-0.5 block">{metrics.resolved_tickets}</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">Status Closed/Resolved</span>
                </div>
                <div className="bg-zinc-50/80 p-3 rounded-2xl border border-zinc-200/60">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Dalam Proses</span>
                  <span className="text-lg font-black text-amber-600 mt-0.5 block">{metrics.in_progress_tickets}</span>
                  <span className="text-[10px] text-amber-600 font-semibold">Aktif di loket/unit</span>
                </div>
                <div className="bg-zinc-50/80 p-3 rounded-2xl border border-zinc-200/60">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Lewat Batas SLA</span>
                  <span className="text-lg font-black text-red-600 mt-0.5 block">{metrics.overdue_tickets}</span>
                  <span className="text-[10px] text-red-600 font-semibold">Memerlukan atensi</span>
                </div>
                <div className="bg-zinc-50/80 p-3 rounded-2xl border border-zinc-200/60 col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Indeks Kepuasan (IKM)</span>
                  <span className="text-lg font-black text-blue-800 mt-0.5 block">{metrics.ikm_score} / 100</span>
                  <span className="text-[10px] text-blue-700 font-semibold">{metrics.ikm_grade}</span>
                </div>
              </div>
            </div>

            {/* 3. GENERATOR EKSPOR DATA KUSTOM & FORMULIR */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Kolom Kiri: Form Ekspor Kustom */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-blue-100/90 shadow-2xs lg:col-span-1">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-zinc-100">
                  <FileSpreadsheet className="w-4 h-4 text-blue-700" />
                  <h3 className="font-bold text-xs sm:text-sm text-zinc-900">Generator Ekspor Kustom</h3>
                </div>

                <form onSubmit={handleSubmitExport} className="space-y-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                      Format Berkas Hasil Ekspor
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['CSV', 'XLSX', 'PDF'].map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setFormData({ ...formData, format: fmt })}
                          className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                            formData.format === fmt
                              ? 'bg-[#002B5C] text-white border-blue-900 shadow-xs'
                              : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                      Pilihan Rentang Waktu
                    </label>
                    <Select
                      value={formData.period_type}
                      onChange={(e) => setFormData({ ...formData, period_type: e.target.value })}
                      options={[
                        { value: 'bulanan', label: 'Bulan Berjalan (November 2026)' },
                        { value: 'mingguan', label: '1 Minggu Terakhir (7 Hari)' },
                        { value: 'tahunan', label: 'Tahun Anggaran 2026' },
                        { value: 'kustom', label: 'Tentukan Tanggal Kustom...' },
                      ]}
                    />
                  </div>

                  {formData.period_type === 'kustom' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Input
                        label="Tanggal Mulai"
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      />
                      <Input
                        label="Tanggal Akhir"
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                      Filter Kategori Aduan (Opsional)
                    </label>
                    <Select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      options={[
                        { value: '', label: 'Semua Kategori Aduan' },
                        ...categories.map((c) => ({ value: c.id, label: c.name })),
                      ]}
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                      Status Tiket (Opsional)
                    </label>
                    <Select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      options={[
                        { value: '', label: 'Semua Status' },
                        { value: 'in_progress', label: 'Sedang Diproses' },
                        { value: 'resolved', label: 'Solusi Diajukan' },
                        { value: 'closed', label: 'Selesai Resmi' },
                      ]}
                    />
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      className="w-full justify-center"
                      isLoading={isSubmitting}
                      leftIcon={<Download className="w-4 h-4" />}
                    >
                      Proses & Buat Ekspor Data
                    </Button>
                    <p className="text-[10px] text-zinc-400 text-center mt-2">
                      * Data NIK dan Telepon otomatis di-masking sesuai regulasi privasi PII.
                    </p>
                  </div>
                </form>
              </div>

              {/* Kolom Kanan: Riwayat Job Ekspor Asinkron */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-blue-100/90 shadow-2xs lg:col-span-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-700" />
                      <h3 className="font-bold text-xs sm:text-sm text-zinc-900">Riwayat Berkas & Job Ekspor Saya</h3>
                    </div>
                    <span className="text-[11px] text-zinc-400 font-medium">
                      Total: {reportJobs.total} Berkas
                    </span>
                  </div>

                  {reportJobs.data.length === 0 ? (
                    <div className="py-12 text-center text-zinc-400">
                      <FileSpreadsheet className="w-10 h-10 mx-auto mb-2 text-zinc-300 stroke-1" />
                      <p className="text-xs font-bold text-zinc-600">Belum Ada Riwayat Ekspor</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Gunakan generator di sebelah kiri untuk membuat dokumen ekspor baru.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-zinc-100 text-zinc-400 font-bold uppercase text-[10px]">
                            <th className="pb-2.5">Waktu Permintaan</th>
                            <th className="pb-2.5">Format</th>
                            <th className="pb-2.5">Status</th>
                            <th className="pb-2.5">Kedaluwarsa</th>
                            <th className="pb-2.5 text-right">Aksi Unduh</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                          {reportJobs.data.map((job) => (
                            <tr key={job.id} className="hover:bg-blue-50/40 transition-colors">
                              <td className="py-3 font-semibold text-zinc-800">
                                {job.created_at}
                                <span className="block text-[9.5px] text-zinc-400 font-mono">
                                  ID: {job.id.substring(0, 8)}...
                                </span>
                              </td>
                              <td className="py-3">
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-zinc-100 text-zinc-800 border border-zinc-200">
                                  {job.format}
                                </span>
                              </td>
                              <td className="py-3">
                                {job.status === 'READY' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Siap Diunduh</span>
                                  </span>
                                )}
                                {job.status === 'PROCESSING' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
                                    <Clock className="w-3 h-3 text-blue-600" />
                                    <span>Diproses</span>
                                  </span>
                                )}
                                {job.status === 'QUEUED' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                    <span>Dalam Antrean</span>
                                  </span>
                                )}
                                {job.status === 'FAILED' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                                    <AlertCircle className="w-3 h-3 text-red-600" />
                                    <span>Gagal</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-3 text-[11px] text-zinc-500">
                                {job.expires_at || '7 Hari'}
                              </td>
                              <td className="py-3 text-right">
                                {job.status === 'READY' && job.download_url ? (
                                  <a
                                    href={job.download_url}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0074CC] hover:bg-blue-700 text-white transition-colors shadow-2xs"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Unduh Berkas</span>
                                  </a>
                                ) : (
                                  <span className="text-[11px] text-zinc-400 italic">Menunggu...</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-zinc-100 mt-4 flex items-center justify-between text-xs text-zinc-400">
                  <span>* Dokumen hasil ekspor disimpan aman dan kedaluwarsa otomatis dalam 7 hari.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: LAPORAN MINGGUAN (7 HARI TERAKHIR) */}
        {/* ========================================================================= */}
        {activeReportTab === 'weekly' && (
          <div className="space-y-5">
            {/* Header & Aksi Cepat Laporan Mingguan */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-900 border border-blue-200">
                    Siklus 7 Hari
                  </span>
                  <span className="text-xs text-zinc-500">Periode: 19 Nov 2026 s.d. 26 Nov 2026</span>
                </div>
                <h2 className="text-lg font-black text-zinc-900">
                  Laporan Mingguan Kinerja Pelayanan Samsat Jatim
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Pemantauan beban operasional loket harian, eskalasi tiket antar-instansi, dan pemenuhan SLA 7 hari terakhir.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <a
                  href="/reports/download/mingguan"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-[#0074CC] hover:bg-blue-700 text-white flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Cetak PDF Mingguan</span>
                </a>
                <a
                  href="/reports/download/mingguan?format=csv"
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh CSV</span>
                </a>
              </div>
            </div>

            {/* KPI Cards Mingguan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Volume Minggu Ini</span>
                <span className="text-2xl font-black text-zinc-900 mt-1 block">259</span>
                <span className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 mt-1">
                  <Activity className="w-3 h-3" />
                  <span>Rata-rata 43 tiket/hari</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs bg-emerald-50/20">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Selesai Tepat Waktu</span>
                <span className="text-2xl font-black text-emerald-600 mt-1 block">246</span>
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>95.0% Kepatuhan SLA</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs bg-amber-50/20">
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Eskalasi Supervisor</span>
                <span className="text-2xl font-black text-amber-600 mt-1 block">13</span>
                <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  <span>5.0% dari total aduan</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-2xs bg-sky-50/20">
                <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block">Rerata Durasi Respon</span>
                <span className="text-2xl font-black text-blue-800 mt-1 block">3.8 Jam</span>
                <span className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Target max: 24 jam</span>
                </span>
              </div>
            </div>

            {/* CHART BATANG SVG MINGGUAN (Senin - Sabtu) */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-blue-700" />
                    <span>Distribusi Beban Aduan Harian (Senin s.d. Sabtu)</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Perbandingan jumlah aduan berstatus selesai resmi (hijau) vs masih dalam penanganan (kuning)
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <span className="w-3 h-3 rounded-md bg-emerald-500" />
                    <span>Selesai (246)</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-700">
                    <span className="w-3 h-3 rounded-md bg-amber-400" />
                    <span>Dalam Proses (13)</span>
                  </span>
                </div>
              </div>

              {/* Bar Chart Container */}
              <div className="space-y-4 pt-2">
                {weeklyDailyData.map((item) => {
                  const maxVal = 60;
                  const resolvedWidth = (item.resolved / maxVal) * 100;
                  const pendingWidth = (item.pending / maxVal) * 100;
                  return (
                    <div key={item.day} className="flex items-center gap-3 text-xs">
                      <div className="w-16 font-bold text-zinc-700 text-right shrink-0">
                        {item.day}
                      </div>
                      <div className="flex-1 bg-zinc-100 rounded-xl h-7 p-1 flex gap-1 relative overflow-hidden">
                        <div
                          style={{ width: `${resolvedWidth}%` }}
                          className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-lg flex items-center justify-end pr-2 text-white font-black text-[10px] shadow-2xs transition-all duration-500"
                        >
                          {item.resolved}
                        </div>
                        {item.pending > 0 && (
                          <div
                            style={{ width: `${pendingWidth}%` }}
                            className="h-full bg-amber-400 rounded-lg flex items-center justify-center text-amber-950 font-black text-[10px] shadow-2xs"
                          >
                            {item.pending}
                          </div>
                        )}
                      </div>
                      <div className="w-14 text-right font-black text-zinc-800 shrink-0">
                        {item.total} tiket
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Evaluasi Mingguan */}
              <div className="mt-6 pt-4 border-t border-zinc-100 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100">
                  <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">Hari Paling Padat</span>
                  <span className="text-sm font-black text-blue-950 mt-0.5 block">Selasa (55 Tiket)</span>
                  <p className="text-[11px] text-zinc-600 mt-1">
                    Puncak kedatangan wajib pajak setelah libur awal pekan, dominasi aduan verifikasi fisik STNK.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                  <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider block">Loket Paling Responsif</span>
                  <span className="text-sm font-black text-emerald-950 mt-0.5 block">Samsat Sidoarjo</span>
                  <p className="text-[11px] text-zinc-600 mt-1">
                    Kepatuhan SLA 98.4% dengan rata-rata waktu penyelesaian aduan 2.1 jam.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">Rekomendasi Minggu Depan</span>
                  <span className="text-sm font-black text-amber-950 mt-0.5 block">Optimalisasi Loket Cetak</span>
                  <p className="text-[11px] text-zinc-600 mt-1">
                    Tambah 1 personil verifikasi nopol di Samsat Manyar untuk mencegah penumpukan berkas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: LAPORAN BULANAN (EVALUASI PELAYANAN) */}
        {/* ========================================================================= */}
        {activeReportTab === 'monthly' && (
          <div className="space-y-5">
            {/* Header & Aksi Cepat Laporan Bulanan */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
                    Evaluasi Bulanan
                  </span>
                  <span className="text-xs text-zinc-500">Periode: November 2026 (Bulan Berjalan)</span>
                </div>
                <h2 className="text-lg font-black text-zinc-900">
                  Laporan Bulanan Evaluasi Pelayanan Publik Samsat Jawa Timur
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Analisa tren mingguan, sebaran aduan per kategori PKB/STNK/SWDKLLJ, dan peringkat loket kantor terpadu.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <a
                  href="/reports/download/bulanan"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-[#002B5C] hover:bg-blue-950 text-white flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Cetak PDF Bulanan</span>
                </a>
                <a
                  href="/reports/download/bulanan?format=csv"
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh CSV</span>
                </a>
              </div>
            </div>

            {/* KPI Cards Bulanan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Aduan Masuk</span>
                <span className="text-2xl font-black text-zinc-900 mt-1 block">1.840</span>
                <span className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.4% dibanding Oktober</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs bg-emerald-50/20">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Kepatuhan SLA Bulanan</span>
                <span className="text-2xl font-black text-emerald-600 mt-1 block">96.8%</span>
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Melampaui target (95.0%)</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs bg-blue-50/20">
                <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">Skor IKM Bulanan</span>
                <span className="text-2xl font-black text-blue-800 mt-1 block">89.4</span>
                <span className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 mt-1">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>Mutu A (Sangat Baik)</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-2xs bg-purple-50/20">
                <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Tuntas di Loket I</span>
                <span className="text-2xl font-black text-purple-800 mt-1 block">82.1%</span>
                <span className="text-[11px] text-purple-600 font-semibold flex items-center gap-1 mt-1">
                  <Award className="w-3 h-3" />
                  <span>Selesai tanpa eskalasi</span>
                </span>
              </div>
            </div>

            {/* GRAFIK TREN 4 PEKAN & DONUT KATEGORI BULANAN */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Kolom 1 & 2: Tren Volume 4 Pekan */}
              <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs lg:col-span-2">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
                  <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-700" />
                    <span>Tren Volume Aduan 4 Pekan (November 2026)</span>
                  </h3>
                  <span className="text-xs text-zinc-400 font-medium">Satuan: Tiket Masuk</span>
                </div>

                <div className="space-y-4 pt-1">
                  {monthlyWeeksData.map((w, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-zinc-700">{w.week}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-emerald-700">SLA: {w.sla}%</span>
                          <span className="font-black text-zinc-900">{w.volume} Aduan</span>
                        </div>
                      </div>
                      <div className="w-full bg-zinc-100 rounded-full h-3.5 overflow-hidden flex">
                        <div
                          style={{ width: `${(w.volume / 600) * 100}%` }}
                          className="bg-gradient-to-r from-blue-700 to-cyan-500 rounded-full h-full shadow-2xs transition-all duration-700"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Ranking Top 5 Kantor Samsat */}
                <div className="mt-6 pt-4 border-t border-zinc-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                    Top 5 Kantor Samsat dengan Volume Aduan Tertinggi
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                    {[
                      { name: 'Surabaya Manyar', count: 342, sla: '97.2%' },
                      { name: 'Surabaya Timur', count: 284, sla: '96.1%' },
                      { name: 'Malang Kota', count: 221, sla: '95.8%' },
                      { name: 'Sidoarjo', count: 198, sla: '94.9%' },
                      { name: 'Jember', count: 165, sla: '97.8%' },
                    ].map((k, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                        <span className="font-bold text-zinc-900 block truncate">{k.name}</span>
                        <span className="text-base font-black text-blue-800 block mt-0.5">{k.count}</span>
                        <span className="text-[10px] text-emerald-700 font-semibold block">SLA: {k.sla}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Kolom 3: Sebaran Kategori Donut Visual */}
              <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs lg:col-span-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
                    <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                      <PieChart className="w-4 h-4 text-blue-700" />
                      <span>Sebaran Kategori</span>
                    </h3>
                  </div>

                  <div className="flex items-center justify-center py-2">
                    <svg viewBox="0 0 100 100" className="w-40 h-40 transform -rotate-90">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#E2E8F0" strokeWidth="16" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="#0074CC"
                        strokeWidth="16"
                        strokeDasharray="251.2"
                        strokeDashoffset="145.7"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="#06B6D4"
                        strokeWidth="16"
                        strokeDasharray="251.2"
                        strokeDashoffset="180.8"
                        className="opacity-90"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="#10B981"
                        strokeWidth="16"
                        strokeDasharray="251.2"
                        strokeDashoffset="205.9"
                        className="opacity-90"
                      />
                    </svg>
                  </div>

                  <div className="space-y-2 mt-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-zinc-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0074CC]" />
                        <span>PKB & BBNKB (Bapenda)</span>
                      </span>
                      <span className="font-black text-zinc-900">42%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-zinc-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
                        <span>STNK & TNKB (Polri)</span>
                      </span>
                      <span className="font-black text-zinc-900">28%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-zinc-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                        <span>SWDKLLJ (Jasa Raharja)</span>
                      </span>
                      <span className="font-black text-zinc-900">18%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-zinc-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span>Lainnya & Loket</span>
                      </span>
                      <span className="font-black text-zinc-900">12%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 mt-4 text-center">
                  <span className="text-[11px] text-zinc-400">
                    Kategori dominan: Konfirmasi denda pajak PKB & cek fisik 5 tahunan.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: LAPORAN TAHUNAN & TRIPARTIT */}
        {/* ========================================================================= */}
        {activeReportTab === 'annual' && (
          <div className="space-y-5">
            {/* Header & Aksi Cepat Laporan Tahunan */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200">
                    Tahun Anggaran 2026
                  </span>
                  <span className="text-xs text-zinc-500">Evaluasi Koordinasi Terpadu 3 Instansi Pembina</span>
                </div>
                <h2 className="text-lg font-black text-zinc-900">
                  Laporan Tahunan Kinerja Koordinasi Tripartit Samsat Jatim
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Akumulasi capaian koordinasi Ditlantas Polda Jawa Timur, Bapenda Provinsi Jawa Timur, dan PT Jasa Raharja Cabang Jawa Timur.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <a
                  href="/reports/download/tahunan"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-[#0074CC] hover:bg-blue-700 text-white flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Cetak PDF Tahunan</span>
                </a>
                <a
                  href="/reports/download/tahunan?format=csv"
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh CSV</span>
                </a>
              </div>
            </div>

            {/* KPI Cards Tahunan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Akumulasi Aduan Tahunan</span>
                <span className="text-2xl font-black text-zinc-900 mt-1 block">24.850</span>
                <span className="text-[11px] text-blue-600 font-semibold mt-1 block">Tercatat di 46 Samsat</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs bg-emerald-50/20">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Kepatuhan Rata-rata</span>
                <span className="text-2xl font-black text-emerald-600 mt-1 block">95.4%</span>
                <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Target standar: 90.0%</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs bg-blue-50/20">
                <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">Penyelesaian Kumulatif</span>
                <span className="text-2xl font-black text-blue-800 mt-1 block">98.2%</span>
                <span className="text-[11px] text-blue-600 font-semibold mt-1 block">24.402 Tiket Selesai</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-2xs bg-purple-50/20">
                <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Koordinasi Silang Instansi</span>
                <span className="text-2xl font-black text-purple-800 mt-1 block">98.4%</span>
                <span className="text-[11px] text-purple-600 font-semibold mt-1 block">Disposisi &lt; 2 jam</span>
              </div>
            </div>

            {/* KOMPARASI CAPAIAN TRIPARTIT */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs">
              <div className="pb-3 mb-4 border-b border-zinc-100">
                <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>Komparasi Capaian Kinerja Instansi Pembina Tripartit (Tahun 2026)</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Distribusi beban aduan yang ditangani, kepatuhan batas waktu SLA, dan indeks kepuasan publik
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Polri */}
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/30 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white">
                        POLRI
                      </span>
                      <span className="text-xs font-bold text-zinc-900">Ditlantas Polda Jatim</span>
                    </div>
                    <p className="text-xs text-zinc-500 mb-3">
                      Bidang Registrasi & Identifikasi Kendaraan Bermotor (STNK, BPKB, TNKB, Cek Fisik).
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-blue-100">
                        <span className="text-zinc-600">Total Aduan Ditangani:</span>
                        <span className="font-black text-zinc-900">8.420 tiket</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-blue-100">
                        <span className="text-zinc-600">Kepatuhan SLA:</span>
                        <span className="font-black text-emerald-600">94.1%</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-blue-100">
                        <span className="text-zinc-600">Skor IKM Layanan:</span>
                        <span className="font-black text-blue-800">87.8 / 100</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-zinc-600">Rerata Respon:</span>
                        <span className="font-bold text-zinc-800">5.2 Jam</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Bapenda */}
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/30 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white">
                        BAPENDA
                      </span>
                      <span className="text-xs font-bold text-zinc-900">Bapenda Provinsi Jatim</span>
                    </div>
                    <p className="text-xs text-zinc-500 mb-3">
                      Bidang Pajak Daerah (Pajak Kendaraan Bermotor & Bea Balik Nama BBNKB I & II).
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-emerald-100">
                        <span className="text-zinc-600">Total Aduan Ditangani:</span>
                        <span className="font-black text-zinc-900">12.180 tiket</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-emerald-100">
                        <span className="text-zinc-600">Kepatuhan SLA:</span>
                        <span className="font-black text-emerald-600">95.8%</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-emerald-100">
                        <span className="text-zinc-600">Skor IKM Layanan:</span>
                        <span className="font-black text-blue-800">89.4 / 100</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-zinc-600">Rerata Respon:</span>
                        <span className="font-bold text-zinc-800">3.4 Jam</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Jasa Raharja */}
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/30 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-600 text-white">
                        JASA RAHARJA
                      </span>
                      <span className="text-xs font-bold text-zinc-900">PT Jasa Raharja Jatim</span>
                    </div>
                    <p className="text-xs text-zinc-500 mb-3">
                      Bidang Perlindungan Dana Asuransi Kecelakaan (SWDKLLJ & Klaim Santunan Cepat).
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-amber-100">
                        <span className="text-zinc-600">Total Aduan Ditangani:</span>
                        <span className="font-black text-zinc-900">4.250 tiket</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-amber-100">
                        <span className="text-zinc-600">Kepatuhan SLA:</span>
                        <span className="font-black text-emerald-600">97.4%</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-amber-100">
                        <span className="text-zinc-600">Skor IKM Layanan:</span>
                        <span className="font-black text-blue-800">91.2 / 100</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-zinc-600">Rerata Respon:</span>
                        <span className="font-bold text-zinc-800">2.1 Jam</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: LAPORAN SURVEI KEPUASAN (IKM PERMENPAN-RB) */}
        {/* ========================================================================= */}
        {activeReportTab === 'ikm' && (
          <div className="space-y-5">
            {/* Header & Aksi Cepat Laporan IKM */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200">
                    Permenpan-RB No. 14 / 2017
                  </span>
                  <span className="text-xs text-zinc-500">Standar Pengukuran Mutu Pelayanan Publik</span>
                </div>
                <h2 className="text-lg font-black text-zinc-900">
                  Laporan Hasil Survei Kepuasan Masyarakat (IKM) Terpadu
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Analisis 9 unsur pelayanan publik Samsat Jawa Timur dengan bobot tertimbang dan klasifikasi mutu pelayanan.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <a
                  href="/faq-survei"
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#001D4A] hover:bg-blue-950 text-white flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Halaman Survei Publik</span>
                </a>
              </div>
            </div>

            {/* KPI Cards IKM */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-2xs bg-blue-50/20">
                <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">Nilai IKM Komposit</span>
                <span className="text-3xl font-black text-blue-900 mt-1 block">89.20</span>
                <span className="text-[11px] text-emerald-700 font-bold mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mutu A (Sangat Baik)</span>
                </span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-2xs">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Responden Terverifikasi</span>
                <span className="text-3xl font-black text-zinc-900 mt-1 block">3.420</span>
                <span className="text-[11px] text-zinc-500 mt-1 block">Wajib Pajak via NIK & Nopol</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-2xs bg-emerald-50/20">
                <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider block">Tingkat Kepuasan</span>
                <span className="text-3xl font-black text-emerald-600 mt-1 block">96.4%</span>
                <span className="text-[11px] text-emerald-700 font-medium mt-1 block">Respon Sangat Puas & Puas</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-2xs bg-amber-50/20">
                <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">Unsur Perlu Ditingkatkan</span>
                <span className="text-xl font-black text-amber-900 mt-1 block truncate">Sarana & Prasarana</span>
                <span className="text-[11px] text-amber-800 font-semibold mt-1 block">Skor: 84.70 (Mutu B)</span>
              </div>
            </div>

            {/* BREAKDOWN 9 UNSUR PELAYANAN IKM */}
            <div className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-2xs">
              <div className="pb-3 mb-4 border-b border-zinc-100">
                <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Detail Capaian 9 Unsur Pelayanan Publik (Permenpan-RB 14/2017)</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Setiap unsur diukur dengan skala konversi nilai indeks 25.00 s.d. 100.00
                </p>
              </div>

              <div className="space-y-4">
                {ikmElements.map((elem, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-zinc-800">{elem.name}</span>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          elem.score >= 88.31 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {elem.grade}
                        </span>
                        <span className="font-black text-zinc-900 w-12 text-right">{elem.score}</span>
                      </div>
                    </div>
                    <div className="w-full bg-zinc-100 rounded-full h-3 overflow-hidden">
                      <div
                        style={{ width: `${elem.score}%` }}
                        className={`h-full ${elem.color} rounded-full transition-all duration-500`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Rencana Tindak Lanjut */}
              <div className="mt-6 pt-4 border-t border-zinc-100 p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-xs text-amber-950">
                      Rencana Aksi Prioritas Peningkatan Mutu Layanan (Hasil Survei):
                    </h4>
                    <p className="text-xs text-amber-900/90 mt-1 leading-relaxed">
                      Berdasarkan masukan responden, perbaikan difokuskan pada pengadaan pendingin ruangan (AC) di ruang tunggu loket cek fisik Samsat Manyar dan penambahan fasilitas antrian prioritas bagi ibu hamil serta penyandang disabilitas di seluruh kantor Samsat terpadu.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShellLayout>
  );
}
