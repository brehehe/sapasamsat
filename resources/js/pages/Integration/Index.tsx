import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Database,
  CheckCircle2,
  Clock,
  Shield,
  Activity,
  Search,
  RefreshCw,
  Server,
  Zap,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Badge } from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface GatewayItem {
  id: string;
  agency: string;
  name: string;
  endpoint: string;
  status: string;
  latency_ms: number;
  uptime_percent: number;
  last_sync: string;
  description: string;
}

interface QueryLogItem {
  nopol: string;
  service: string;
  response_time: string;
  result: string;
  status: string;
  timestamp: string;
}

interface IntegrationProps {
  gateways: GatewayItem[];
  recentQueries: QueryLogItem[];
  stats: {
    total_queries_today: number;
    success_rate: number;
    avg_latency: string;
    active_endpoints: number;
  };
}

export default function IntegrationIndex({ gateways, recentQueries, stats }: IntegrationProps) {
  const { info, error } = useToast();
  const [testNopol, setTestNopol] = useState('L 1945 SS');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);

  const handleTestQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testNopol.trim()) return;

    setTesting(true);
    setTestResult(null);

    try {
      const res = await fetch(`/integration/check?nopol=${encodeURIComponent(testNopol.trim())}`);
      const data = await res.json();
      setTestResult(data);
      info(`Data kendaraan untuk nopol ${testNopol.toUpperCase()} berhasil disinkronisasi.`, 'Sinkronisasi 3 Gateway Berhasil');
    } catch (err) {
      error('Gagal menghubungi gateway integrasi data.', 'Terjadi Kendala');
    } finally {
      setTesting(false);
    }
  };

  return (
    <AppShellLayout title="Integrasi Data Terpadu Samsat">
      <Head title="Integrasi Data Samsat - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002D62] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                Data Sharing & Interoperabilitas
              </span>
              <span className="text-xs text-blue-200">Samsat Terpadu Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Database className="w-6 h-6 text-emerald-400" />
              Integrasi Data Samsat & Monitoring Gateway Tripartit
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Pusat konektivitas data waktu nyata (real-time) dengan ERI Korlantas Polri, SIMBADA Bapenda Jatim, DASI-JR Jasa Raharja, dan WhatsApp Gateway.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-200 text-xs font-bold border border-emerald-400/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              4 Gateway Aktif Normal
            </span>
          </div>
        </div>

        {/* 4 Kartu Status Gateway */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {gateways.map((gw) => (
            <div
              key={gw.id}
              className="bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{gw.agency}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    ONLINE
                  </span>
                </div>

                <h3 className="text-sm font-bold text-zinc-900 leading-snug">{gw.name}</h3>
                <p className="text-[11px] text-zinc-500 leading-relaxed">{gw.description}</p>

                <div className="pt-2 border-t border-zinc-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Latensi Rerata</span>
                    <span className="font-mono font-bold text-blue-900">{gw.latency_ms} ms</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">SLA Uptime</span>
                    <span className="font-mono font-bold text-emerald-700">{gw.uptime_percent}%</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 mt-3 text-[10px] text-zinc-400 flex items-center justify-between">
                <span>Sync Terakhir:</span>
                <span className="font-mono font-semibold text-zinc-600">{gw.last_sync} WIB</span>
              </div>
            </div>
          ))}
        </div>

        {/* Live Nopol Tester & Monitoring Interaktif */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Form Live Tester 3 Gateway (Kolom 1/3) */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                Live Nopol Gateway Tester
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Uji langsung query simultan ke 3 server basis data Samsat Jawa Timur.
              </p>
            </div>

            <form onSubmit={handleTestQuery} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Nomor Polisi (Nopol) Kendaraan:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={testNopol}
                    onChange={(e) => setTestNopol(e.target.value.toUpperCase())}
                    placeholder="Contoh: L 1945 SS"
                    className="w-full text-sm font-mono font-bold uppercase px-3 py-2.5 rounded-xl border border-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-zinc-50"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {['L 1945 SS', 'W 2024 NA', 'N 8888 XX'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setTestNopol(sample)}
                    className="text-[10px] font-mono font-bold px-2 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <Button
                type="submit"
                disabled={testing}
                className="w-full bg-[#0074CC] hover:bg-blue-700 text-white text-xs h-10 font-bold flex items-center justify-center gap-2"
              >
                {testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>{testing ? 'Menghubungi 3 Gateway...' : 'Periksa 3 Gateway Sekaligus'}</span>
              </Button>
            </form>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1 text-slate-700">
              <span className="font-bold text-slate-900 block">Protokol Keamanan Interoperabilitas:</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Seluruh panggilan API dilindungi token mTLS, sanitasi format nopol terverifikasi, dan fallback graceful otomatis ke loket fisik bila server instansi sedang pemeliharaan.
              </p>
            </div>
          </div>

          {/* Hasil Live Query 3 Gateway (Kolom 2/3) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-600" />
                  Hasil Pengecekan Terpadu Real-Time
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Respons sinkron dari Korlantas Polri, Bapenda Jatim, dan PT Jasa Raharja.
                </p>
              </div>
              {testResult && (
                <span className="px-2.5 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-900 font-mono">
                  {testResult.nopol}
                </span>
              )}
            </div>

            {!testResult ? (
              <div className="bg-slate-50 rounded-2xl p-8 text-center border border-dashed border-slate-200 space-y-2">
                <Database className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700">Siap Melakukan Pengecekan</h4>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Masukkan nomor polisi di formulir sebelah kiri lalu klik tombol periksa untuk melihat respons gabungan 3 instansi.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {/* Hasil Polri */}
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-950">Polri (Regident)</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-blue-200 text-blue-900">ERI</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div><span className="text-zinc-500">Kendaraan: </span><strong>{testResult.polri.vehicle_name}</strong></div>
                    <div><span className="text-zinc-500">Jenis: </span>{testResult.polri.vehicle_type}</div>
                    <div><span className="text-zinc-500">Tahun: </span>{testResult.polri.year_made}</div>
                    <div><span className="text-zinc-500">STNK: </span>{testResult.polri.stnk_expiry}</div>
                    <div className="pt-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                        {testResult.polri.block_status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hasil Bapenda */}
                <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-950">Bapenda (Pajak)</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-sky-200 text-sky-900">SIMBADA</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div><span className="text-zinc-500">Status Pajak: </span><strong className="text-emerald-700">{testResult.bapenda.tax_status}</strong></div>
                    <div><span className="text-zinc-500">Pokok PKB: </span>{testResult.bapenda.pkb_amount}</div>
                    <div><span className="text-zinc-500">Denda: </span>{testResult.bapenda.fine_amount}</div>
                    <div><span className="text-zinc-500">Jatuh Tempo: </span>{testResult.bapenda.due_date}</div>
                    <div className="pt-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800">
                        {testResult.bapenda.incentive_program}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hasil Jasa Raharja */}
                <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-teal-950">Jasa Raharja</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-teal-200 text-teal-900">DASI-JR</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div><span className="text-zinc-500">Premi: </span><strong className="text-teal-800">{testResult.jasa_raharja.swdkllj_status}</strong></div>
                    <div><span className="text-zinc-500">Nominal: </span>{testResult.jasa_raharja.swdkllj_amount}</div>
                    <div><span className="text-zinc-500">Denda: </span>{testResult.jasa_raharja.fine_amount}</div>
                    <div><span className="text-zinc-500">Perlindungan: </span>{testResult.jasa_raharja.coverage}</div>
                    <div className="pt-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                        {testResult.jasa_raharja.claim_history}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Riwayat Kueri Integrasi Terakhir */}
            <div className="pt-3 border-t border-zinc-100">
              <span className="text-xs font-bold text-zinc-800 block mb-2">Riwayat Query Gateway Terakhir:</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="px-3 py-2">Waktu</th>
                      <th className="px-3 py-2">Nomor Polisi</th>
                      <th className="px-3 py-2">Layanan Tujuan</th>
                      <th className="px-3 py-2">Durasi Respons</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {recentQueries.map((rq, idx) => (
                      <tr key={idx} className="hover:bg-zinc-50">
                        <td className="px-3 py-2 font-mono text-zinc-500 text-[11px]">{rq.timestamp}</td>
                        <td className="px-3 py-2 font-mono font-bold text-blue-900">{rq.nopol}</td>
                        <td className="px-3 py-2 text-zinc-700">{rq.service}</td>
                        <td className="px-3 py-2 font-mono text-zinc-600">{rq.response_time}</td>
                        <td className="px-3 py-2">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800">
                            {rq.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
