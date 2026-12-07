import React from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Cpu,
  Layers,
  Clock,
  Calendar,
  AlertTriangle,
  Lightbulb,
  Building2,
  TrendingUp,
  FileCheck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Badge } from '@/components/ui';

interface TopicItem {
  name: string;
  percentage: number;
  count: number;
  color: string;
  trend: string;
}

interface InsightItem {
  title: string;
  description: string;
  badge: string;
  badge_color: string;
}

interface HourlyItem {
  hour: string;
  density: number;
  status: string;
}

interface CycleItem {
  period: string;
  volume: number;
  label: string;
}

interface BottleneckItem {
  issue: string;
  percentage: number;
  impact: string;
  category: string;
}

interface RecommendationItem {
  id: string;
  title: string;
  category: string;
  impact: string;
  priority: string;
  description: string;
}

interface DataMiningProps {
  insights: InsightItem[];
  topics: TopicItem[];
  totalSample: number;
  hourlyDistribution: HourlyItem[];
  cyclePatterns: CycleItem[];
  bottlenecks: BottleneckItem[];
  recommendations: RecommendationItem[];
  offices: Array<{ id: string; name: string; code: string }>;
  currentOffice?: string;
}

export default function DataMiningIndex({
  insights,
  topics,
  totalSample,
  hourlyDistribution,
  cyclePatterns,
  bottlenecks,
  recommendations,
  offices,
  currentOffice,
}: DataMiningProps) {
  const handleOfficeChange = (officeId: string) => {
    router.get('/data-mining', officeId ? { office_id: officeId } : {}, { preserveState: true });
  };

  return (
    <AppShellLayout title="Data Mining System & Analisis Pola">
      <Head title="Data Mining System & Analisis Pola - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002B5B] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/30 text-cyan-200 border border-cyan-400/30">
                Pola Cerdas & Machine Learning
              </span>
              <span className="text-xs text-blue-200">Samsat Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Cpu className="w-6 h-6 text-cyan-400" />
              Data Mining System & Analisis Pola Prediktif
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Klasterisasi isu berulang, deteksi bottleneck persyaratan berkas di loket, dan rekomendasi kebijakan preventif berbasis data riil.
            </p>
          </div>

          <div className="shrink-0">
            <select
              value={currentOffice || ''}
              onChange={(e) => handleOfficeChange(e.target.value)}
              aria-label="Filter Wilayah Kantor"
              className="text-xs bg-white/10 text-white border border-white/20 rounded-xl px-3 py-2 focus:outline-hidden cursor-pointer"
            >
              <option value="" className="text-zinc-800">Semua Wilayah Samsat Jatim</option>
              {offices.map((off) => (
                <option key={off.id} value={off.id} className="text-zinc-800">
                  {off.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5 Kartu Insight Utama */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {insights.map((ins, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200/80 shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${ins.badge_color}`}>
                    {ins.badge}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400 font-mono">Pola #{idx + 1}</span>
                </div>
                <h3 className="text-sm font-bold text-zinc-900 leading-snug">{ins.title}</h3>
                <p className="text-xs text-zinc-600 leading-relaxed">{ins.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Grafik Distribusi Waktu Kunjungan & Klaster Topik */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Distribusi Jam Layanan (Peak Hours) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Kepadatan Waktu Kunjungan Pelapor (Jam Layanan Operasional)
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Distribusi konsentrasi kedatangan warga di loket Samsat Jawa Timur (08.00 - 15.00 WIB).
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                Puncak: 09.30 - 11.00 WIB
              </span>
            </div>

            {/* Bar Density Chart */}
            <div className="space-y-2.5 pt-2">
              {hourlyDistribution.map((h) => (
                <div key={h.hour} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-mono font-bold text-zinc-600 shrink-0">{h.hour}</span>
                  <div className="flex-1 bg-zinc-100 h-6 rounded-lg overflow-hidden flex items-center p-1">
                    <div
                      className={`h-full rounded-md transition-all flex items-center justify-end pr-2 text-[10px] font-bold text-white ${
                        h.density >= 85
                          ? 'bg-rose-500'
                          : h.density >= 60
                          ? 'bg-amber-500'
                          : 'bg-blue-600'
                      }`}
                      style={{ width: `${h.density}%` }}
                    >
                      {h.density}%
                    </div>
                  </div>
                  <span className="w-28 text-[11px] text-zinc-500 text-right shrink-0">{h.status}</span>
                </div>
              ))}
            </div>

            {/* Siklus Tanggal Bulanan */}
            <div className="pt-3 border-t border-zinc-100">
              <span className="text-xs font-bold text-zinc-800 block mb-2 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-cyan-600" />
                Pola Siklus Tanggal dalam 1 Bulan
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {cyclePatterns.map((cp, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                    <span className="font-bold text-blue-900 block">{cp.period}</span>
                    <span className="text-lg font-black text-zinc-800">{cp.volume}%</span>
                    <span className="text-[10px] text-zinc-500 block leading-tight mt-0.5">{cp.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Klaster Sebaran Topik Masalah */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-600" />
                Klasterisasi Topik Aduan
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Total sampel teranalisis: <strong className="text-zinc-800">{totalSample} berkas</strong>
              </p>
            </div>

            <div className="space-y-3">
              {topics.map((t, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-800">{t.name}</span>
                    <span className="font-mono font-bold text-blue-900">{t.percentage}% ({t.count})</span>
                  </div>
                  <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${t.percentage * 2.5}%`, backgroundColor: t.color }} />
                  </div>
                  <div className="text-[10px] text-zinc-400 text-right">Perubahan tren: {t.trend}</div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-blue-950">
              <span className="font-bold block mb-0.5">Catatan Klaster:</span>
              Balik Nama (BBN-KB) dan Mutasi Kendaraan mencakup 47,3% dari total beban konsultasi & aduan loket Samsat.
            </div>
          </div>
        </div>

        {/* Deteksi Bottleneck Berkas & Rekomendasi Preventif AI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Bottleneck Persyaratan Berkas */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                Deteksi Bottleneck Persyaratan Berkas (19,7% Penundaan)
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Faktor penyebab warga harus bolak-balik atau tiket tertunda di loket.
              </p>
            </div>

            <div className="space-y-2.5">
              {bottlenecks.map((bn, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-800">{bn.issue}</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-zinc-200 text-zinc-700">
                        {bn.category}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-500">Tingkat Dampak: {bn.impact}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-rose-100 text-rose-800 font-mono">
                    {bn.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rekomendasi Kebijakan Preventif AI */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                Rekomendasi Kebijakan Preventif Berbasis AI
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Usulan intervensi sistemik untuk mengurangi komplain masyarakat secara permanen.
              </p>
            </div>

            <div className="space-y-3">
              {recommendations.map((rec) => (
                <div key={rec.id} className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded-md">
                      {rec.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800">
                      {rec.impact}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-zinc-900">{rec.title}</h4>
                  <p className="text-[11px] text-zinc-600 leading-relaxed">{rec.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
