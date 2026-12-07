import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  BarChart2,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Smile,
  Building2,
  Shield,
  Layers,
  Filter,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Badge } from '@/components/ui';

interface MetricItem {
  total_tickets: number;
  resolved_tickets: number;
  in_progress_tickets: number;
  overdue_tickets: number;
  resolve_rate: number;
  avg_days: number;
  ikm_score: number;
}

interface TrendItem {
  month: string;
  masuk: number;
  selesai: number;
  sla: number;
}

interface CategoryItem {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

interface OfficePerfItem {
  name: string;
  code: string;
  total: number;
  resolved: number;
  sla_rate: number;
  ikm: number;
}

interface TripartiteItem {
  agency: string;
  code: string;
  handled: number;
  resolved: number;
  sla_rate: number;
  avg_duration: string;
  color: string;
}

interface AnalyticsProps {
  metrics: MetricItem;
  trends: TrendItem[];
  categories: CategoryItem[];
  officesPerformance: OfficePerfItem[];
  tripartite: TripartiteItem[];
  offices: Array<{ id: string; name: string; code: string }>;
  filters: {
    office_id?: string;
    period?: string;
  };
}

export default function AnalyticsIndex({
  metrics,
  trends,
  categories,
  officesPerformance,
  tripartite,
  offices,
  filters,
}: AnalyticsProps) {
  const [activePeriod, setActivePeriod] = useState(filters.period || 'monthly');
  const [selectedOffice, setSelectedOffice] = useState(filters.office_id || '');

  const applyFilter = (newOffice: string, newPeriod: string) => {
    setSelectedOffice(newOffice);
    setActivePeriod(newPeriod);
    router.get(
      '/analytics',
      {
        office_id: newOffice || undefined,
        period: newPeriod,
      },
      { preserveState: true }
    );
  };

  // Kalkulasi koordinat grafik tren (SVG Responsive)
  const maxTrend = Math.max(...trends.map((t) => t.masuk), 3000);
  const chartHeight = 160;
  const chartWidth = 560;

  const pointsMasuk = trends
    .map((t, idx) => {
      const x = (idx / (trends.length - 1)) * (chartWidth - 40) + 20;
      const y = chartHeight - (t.masuk / maxTrend) * (chartHeight - 40) - 20;
      return `${x},${y}`;
    })
    .join(' ');

  const pointsSelesai = trends
    .map((t, idx) => {
      const x = (idx / (trends.length - 1)) * (chartWidth - 40) + 20;
      const y = chartHeight - (t.selesai / maxTrend) * (chartHeight - 40) - 20;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <AppShellLayout title="Dashboard Analitik Eksekutif">
      <Head title="Dashboard Analitik & Kinerja - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002D62] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/30 text-cyan-200 border border-cyan-400/30">
                Pusat Analitika Eksekutif
              </span>
              <span className="text-xs text-blue-200">Samsat Terpadu Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <BarChart2 className="w-6 h-6 text-cyan-400" />
              Dashboard Analitik Pelayanan & Kinerja SLA
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Visualisasi metrik komprehensif penerimaan aduan, rasio tuntas, kepatuhan SLA kalender kerja, dan performa tripartit.
            </p>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={selectedOffice}
              onChange={(e) => applyFilter(e.target.value, activePeriod)}
              aria-label="Pilih Kantor Samsat"
              className="text-xs bg-white/10 text-white border border-white/20 rounded-xl px-3 py-2 focus:outline-hidden cursor-pointer"
            >
              <option value="" className="text-zinc-800">Seluruh Samsat Jawa Timur</option>
              {offices.map((off) => (
                <option key={off.id} value={off.id} className="text-zinc-800">
                  {off.name}
                </option>
              ))}
            </select>

            <div className="flex bg-white/10 rounded-xl p-0.5 border border-white/20 text-xs">
              <button
                type="button"
                onClick={() => applyFilter(selectedOffice, 'weekly')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activePeriod === 'weekly' ? 'bg-[#0074CC] text-white shadow-xs' : 'text-blue-100 hover:text-white'
                }`}
              >
                Mingguan
              </button>
              <button
                type="button"
                onClick={() => applyFilter(selectedOffice, 'monthly')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activePeriod === 'monthly' ? 'bg-[#0074CC] text-white shadow-xs' : 'text-blue-100 hover:text-white'
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => applyFilter(selectedOffice, 'yearly')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activePeriod === 'yearly' ? 'bg-[#0074CC] text-white shadow-xs' : 'text-blue-100 hover:text-white'
                }`}
              >
                Tahunan
              </button>
            </div>
          </div>
        </div>

        {/* 5 Kartu Metrik Utama */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs font-semibold mb-1">
              <span>Total Aduan Masuk</span>
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            </div>
            <div className="text-2xl font-black text-zinc-900">{metrics.total_tickets.toLocaleString('id-ID')}</div>
            <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+12.6% dari bulan lalu</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs bg-emerald-50/20">
            <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold mb-1">
              <span>Selesai Tuntas</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-700">{metrics.resolved_tickets.toLocaleString('id-ID')}</div>
            <div className="text-[11px] text-emerald-600 font-bold mt-0.5">
              {metrics.resolve_rate}% tingkat penyelesaian
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs bg-amber-50/20">
            <div className="flex items-center justify-between text-amber-700 text-xs font-semibold mb-1">
              <span>Dalam Proses</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-700">{metrics.in_progress_tickets}</div>
            <div className="text-[11px] text-amber-600 font-bold mt-0.5">
              {metrics.avg_days} hari rerata durasi
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-xs bg-rose-50/20">
            <div className="flex items-center justify-between text-rose-700 text-xs font-semibold mb-1">
              <span>Lewat Batas SLA</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-700">{metrics.overdue_tickets}</div>
            <div className="text-[11px] text-rose-600 font-bold mt-0.5">
              1,0% perlu percepatan
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-xs bg-indigo-50/20">
            <div className="flex items-center justify-between text-indigo-700 text-xs font-semibold mb-1">
              <span>Indeks Kepuasan (IKM)</span>
              <Smile className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-black text-indigo-700">4,76 <span className="text-xs font-normal text-indigo-500">/ 5</span></div>
            <div className="text-[11px] text-indigo-600 font-bold mt-0.5">
              Indeks Mutu: {metrics.ikm_score} (Sangat Baik)
            </div>
          </div>
        </div>

        {/* Grafik Tren & Sebaran Kategori */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Grafik Tren Interaktif 6 Bulan (Kolom 2/3) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Tren Pertumbuhan Aduan & Rasio Penyelesaian
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Perbandingan volume tiket masuk vs penanganan tuntas 6 bulan terakhir.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-blue-900">
                  <span className="w-3 h-3 rounded-full bg-[#0074CC]"></span>
                  Aduan Masuk
                </span>
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  Aduan Selesai
                </span>
              </div>
            </div>

            {/* SVG Interactive Chart */}
            <div className="relative w-full overflow-hidden bg-slate-50/50 rounded-2xl p-4 border border-zinc-100">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-44">
                {/* Horizontal Gridlines */}
                {[0.25, 0.5, 0.75, 1].map((pct, i) => (
                  <line
                    key={i}
                    x1="20"
                    y1={chartHeight - pct * (chartHeight - 40) - 20}
                    x2={chartWidth - 20}
                    y2={chartHeight - pct * (chartHeight - 40) - 20}
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}

                {/* Line: Aduan Masuk */}
                <polyline
                  fill="none"
                  stroke="#0074CC"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pointsMasuk}
                />

                {/* Line: Aduan Selesai */}
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pointsSelesai}
                />

                {/* Data Points */}
                {trends.map((t, idx) => {
                  const x = (idx / (trends.length - 1)) * (chartWidth - 40) + 20;
                  const yMasuk = chartHeight - (t.masuk / maxTrend) * (chartHeight - 40) - 20;
                  const ySelesai = chartHeight - (t.selesai / maxTrend) * (chartHeight - 40) - 20;

                  return (
                    <g key={idx}>
                      <circle cx={x} cy={yMasuk} r="4.5" fill="#001D4A" stroke="#0074CC" strokeWidth="2.5" />
                      <circle cx={x} cy={ySelesai} r="4" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.5" />
                      <text x={x} y={chartHeight - 4} textAnchor="middle" fontSize="10" fill="#64748B" fontWeight="600">
                        {t.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Rekapitulasi Rata-rata SLA */}
            <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-100">
                <span className="text-zinc-500 block text-[11px]">Rerata Bulanan Masuk</span>
                <span className="font-bold text-blue-900 text-sm">2.424 Tiket</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <span className="text-zinc-500 block text-[11px]">Rerata Bulanan Tuntas</span>
                <span className="font-bold text-emerald-800 text-sm">2.340 Tiket</span>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <span className="text-zinc-500 block text-[11px]">Kepatuhan SLA Rerata</span>
                <span className="font-bold text-indigo-900 text-sm">97,6% On-Time</span>
              </div>
            </div>
          </div>

          {/* Sebaran Kategori Aduan (Kolom 1/3) */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                Sebaran Kategori Aduan
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Proporsi jenis keluhan masyarakat bulan berjalan.
              </p>
            </div>

            {/* Donut Chart Visual */}
            <div className="flex items-center justify-center py-2">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <div className="w-full h-full rounded-full border-12 border-blue-600 border-t-cyan-500 border-r-teal-500 border-b-amber-500 animate-spin-slow"></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-black text-zinc-800">2.846</span>
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase">Total Tiket</span>
                </div>
              </div>
            </div>

            {/* Legend & Persentase List */}
            <div className="space-y-2 text-xs">
              {categories.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <span className="font-semibold text-zinc-700">{c.name}</span>
                  </div>
                  <span className="font-bold text-zinc-900 font-mono">{c.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kinerja Tripartit & Performa Kantor Samsat */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card Tripartit (Polri, Bapenda, Jasa Raharja) */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-500" />
                Kinerja Instansi Tripartit
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Beban tugas teknis dan kepatuhan penyelesaian sub-task.
              </p>
            </div>

            <div className="space-y-3">
              {tripartite.map((tp) => (
                <div key={tp.code} className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-zinc-900">{tp.agency}</span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-100 text-blue-900">
                      SLA {tp.sla_rate}%
                    </span>
                  </div>

                  <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(tp.resolved / tp.handled) * 100}%`, backgroundColor: tp.color }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{tp.resolved} dari {tp.handled} tugas tuntas</span>
                    <span>Rerata: {tp.avg_duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabel Performa Kantor Samsat (Kolom 2/3) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-cyan-600" />
                  Peringkat Kinerja Kantor Samsat se-Jawa Timur
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Monitoring beban operasional dan kepatuhan SLA antar unit kerja kantor.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Nama Kantor</th>
                    <th className="px-4 py-3 text-center">Total Tiket</th>
                    <th className="px-4 py-3 text-center">Tuntas</th>
                    <th className="px-4 py-3 text-center">Kepatuhan SLA</th>
                    <th className="px-4 py-3 text-center">Indeks IKM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {officesPerformance.map((off, idx) => (
                    <tr key={off.code} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-zinc-800">{off.name}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">{off.code}</div>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-zinc-700">{off.total}</td>
                      <td className="px-4 py-3 text-center font-semibold text-emerald-700">{off.resolved}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-100 text-blue-900 font-mono">
                          {off.sla_rate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-indigo-700 font-mono">{off.ikm}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
