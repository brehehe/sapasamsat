import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Award,
  Medal,
  Crown,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Smile,
  Shield,
  Building2,
  TrendingUp,
  UserCheck,
  Star,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Badge } from '@/components/ui';

interface OfficerItem {
  id: string;
  name: string;
  agency: string;
  resolved: number;
  sla_rate: number;
  satisfaction_rate: number;
  bonus: number;
  note: string;
}

interface WeightItem {
  factor: string;
  weight: string;
  color: string;
  desc: string;
}

interface MeritProps {
  leaderboard: OfficerItem[];
  stats: {
    total_officers: number;
    avg_score: number;
    top_score: number;
    tier_s_count: number;
    tier_a_count: number;
    tier_b_count: number;
    tier_c_count: number;
  };
  formulaWeights: WeightItem[];
  offices: Array<{ id: string; name: string; code: string }>;
  filters: {
    office_id?: string;
    agency?: string;
    search?: string;
  };
}

export default function MeritIndex({
  leaderboard,
  stats,
  formulaWeights,
  offices,
  filters,
}: MeritProps) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [agencyFilter, setAgencyFilter] = useState(filters.agency || '');
  const [officeFilter, setOfficeFilter] = useState(filters.office_id || '');

  const applyFilters = (newAgency: string, newOffice: string) => {
    setAgencyFilter(newAgency);
    setOfficeFilter(newOffice);
    router.get(
      '/merit-system',
      {
        agency: newAgency || undefined,
        office_id: newOffice || undefined,
        search: searchTerm.trim() || undefined,
      },
      { preserveState: true }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/merit-system',
      {
        agency: agencyFilter || undefined,
        office_id: officeFilter || undefined,
        search: searchTerm.trim() || undefined,
      },
      { preserveState: true }
    );
  };

  // Top 3 Podium
  const top1 = leaderboard[0];
  const top2 = leaderboard[1];
  const top3 = leaderboard[2];

  const calculateFinal = (off: OfficerItem) => {
    const volScore = Math.min(100, (off.resolved / 300) * 100);
    const score = off.sla_rate * 0.4 + volScore * 0.3 + off.satisfaction_rate * 0.3 + off.bonus;
    return Math.min(100, Math.round(score * 10) / 10);
  };

  return (
    <AppShellLayout title="Merit System Petugas">
      <Head title="Merit System & Peringkat Petugas - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002D62] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/30 text-amber-200 border border-amber-400/30">
                Apresiasi & Akuntabilitas Kinerja
              </span>
              <span className="text-xs text-blue-200">Samsat Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-400" />
              Merit System Petugas & Leaderboard Tripartit
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Evaluasi kinerja objektif petugas front-office & PIC teknis berbasis pembobotan SLA (40%), beban volume (30%), dan kepuasan masyarakat (30%).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold border border-white/20 text-blue-100">
              Periode: November 2026
            </span>
          </div>
        </div>

        {/* Podium Top 3 Petugas Terbaik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Juara 2 (Perak) */}
          {top2 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl p-5 border-2 border-slate-300 shadow-sm relative flex flex-col justify-between order-2 md:order-1"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-black text-sm flex items-center justify-center border border-slate-300">
                    2
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-800">
                    PERINGKAT II
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-zinc-900">{top2.name}</h3>
                  <p className="text-xs font-semibold text-blue-700">{top2.agency}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">{top2.note}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-zinc-100">
                  <div>
                    <span className="text-[10px] text-zinc-400 block">SLA</span>
                    <span className="font-bold text-zinc-800">{top2.sla_rate}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Tuntas</span>
                    <span className="font-bold text-zinc-800">{top2.resolved}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">IKM</span>
                    <span className="font-bold text-zinc-800">{top2.satisfaction_rate}%</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 mt-4 flex items-center justify-between">
                <span className="text-xs text-zinc-500 font-semibold">Skor Akhir:</span>
                <span className="text-xl font-black text-blue-900 font-mono">{calculateFinal(top2)}</span>
              </div>
            </motion.div>
          )}

          {/* Juara 1 (Emas - Center Highlight) */}
          {top1 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-b from-amber-50/50 to-white rounded-3xl p-6 border-2 border-amber-400 shadow-md relative flex flex-col justify-between order-1 md:order-2 md:-translate-y-2"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-full bg-amber-400 text-amber-950 font-black text-base flex items-center justify-center shadow-xs">
                    1
                  </span>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 text-amber-600" />
                    PETUGAS TERBAIK I
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-zinc-900">{top1.name}</h3>
                  <p className="text-xs font-bold text-blue-800">{top1.agency}</p>
                  <p className="text-xs text-zinc-600 mt-1">{top1.note}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-3 border-t border-amber-200/60 bg-amber-50/60 p-2.5 rounded-2xl">
                  <div>
                    <span className="text-[10px] text-amber-800 font-semibold block">SLA</span>
                    <span className="font-black text-zinc-900 text-sm">{top1.sla_rate}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-800 font-semibold block">Tuntas</span>
                    <span className="font-black text-zinc-900 text-sm">{top1.resolved}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-800 font-semibold block">IKM</span>
                    <span className="font-black text-zinc-900 text-sm">{top1.satisfaction_rate}%</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-amber-200 mt-4 flex items-center justify-between">
                <span className="text-xs text-zinc-600 font-bold">Skor Merit Maksimal:</span>
                <span className="text-2xl font-black text-amber-700 font-mono">{calculateFinal(top1)}</span>
              </div>
            </motion.div>
          )}

          {/* Juara 3 (Perunggu) */}
          {top3 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl p-5 border-2 border-orange-200 shadow-sm relative flex flex-col justify-between order-3"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-800 font-black text-sm flex items-center justify-center border border-orange-300">
                    3
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-orange-100 text-orange-900">
                    PERINGKAT III
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-zinc-900">{top3.name}</h3>
                  <p className="text-xs font-semibold text-teal-700">{top3.agency}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">{top3.note}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-zinc-100">
                  <div>
                    <span className="text-[10px] text-zinc-400 block">SLA</span>
                    <span className="font-bold text-zinc-800">{top3.sla_rate}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Tuntas</span>
                    <span className="font-bold text-zinc-800">{top3.resolved}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">IKM</span>
                    <span className="font-bold text-zinc-800">{top3.satisfaction_rate}%</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 mt-4 flex items-center justify-between">
                <span className="text-xs text-zinc-500 font-semibold">Skor Akhir:</span>
                <span className="text-xl font-black text-blue-900 font-mono">{calculateFinal(top3)}</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Formula Pembobotan Resmi */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              Formula & Kebijakan Pembobotan Skor Merit Resmi
            </h3>
            <span className="text-xs text-zinc-500">Transparan & Terstandarisasi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {formulaWeights.map((fw, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-800">{fw.factor}</span>
                  <span className="font-mono font-black text-sm px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: fw.color }}>
                    {fw.weight}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-snug">{fw.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Toolbar & Tabel Leaderboard Lengkap */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-zinc-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 max-w-sm">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama petugas..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <Button type="submit" className="text-xs h-9 px-3 bg-[#0074CC] hover:bg-blue-700 text-white">
                Cari
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={agencyFilter}
                onChange={(e) => applyFilters(e.target.value, officeFilter)}
                aria-label="Filter Instansi Tripartit"
                className="text-xs bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 font-semibold text-zinc-700 cursor-pointer"
              >
                <option value="">Semua Instansi</option>
                <option value="POLRI">Polri (Regident)</option>
                <option value="BAPENDA">Bapenda (Pajak Daerah)</option>
                <option value="JASA_RAHARJA">Jasa Raharja (SWDKLLJ)</option>
              </select>

              <select
                value={officeFilter}
                onChange={(e) => applyFilters(agencyFilter, e.target.value)}
                aria-label="Filter Kantor Samsat"
                className="text-xs bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 font-semibold text-zinc-700 cursor-pointer"
              >
                <option value="">Semua Kantor Samsat</option>
                {offices.map((off) => (
                  <option key={off.id} value={off.id}>
                    {off.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3 text-center">Rank</th>
                  <th className="px-4 py-3">Nama Petugas</th>
                  <th className="px-4 py-3">Instansi Induk</th>
                  <th className="px-4 py-3 text-center">Beban Tiket</th>
                  <th className="px-4 py-3 text-center">SLA Rate</th>
                  <th className="px-4 py-3 text-center">IKM Score</th>
                  <th className="px-4 py-3 text-center">Review</th>
                  <th className="px-4 py-3 text-right">Skor Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {leaderboard.map((off, idx) => (
                  <tr key={off.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-4 py-3 text-center font-black text-sm text-zinc-800">
                      {idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-zinc-900">{off.name}</div>
                      <div className="text-[10px] text-zinc-500">{off.note}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-900 border border-blue-200">
                        {off.agency}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-zinc-800">{off.resolved} tiket</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-emerald-700">{off.sla_rate}%</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-indigo-700">{off.satisfaction_rate}%</td>
                    <td className="px-4 py-3 text-center text-zinc-500 font-mono">+{off.bonus}</td>
                    <td className="px-4 py-3 text-right font-black text-base text-blue-900 font-mono">
                      {calculateFinal(off)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
