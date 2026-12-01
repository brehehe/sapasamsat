import React from 'react';
import { Award, Smile, Download } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useToast } from '@/hooks/useToast';

interface MeritAndSatisfactionSectionProps {
  onOpenMeritModal: () => void;
}

export function MeritAndSatisfactionSection({ onOpenMeritModal }: MeritAndSatisfactionSectionProps) {
  const { info } = useToast();

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 w-full">
      {/* Merit System Petugas */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 hover:shadow-sm transition-all flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-bold text-zinc-900 mb-2 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>Merit System Petugas <span className="font-normal text-zinc-500">(Bulan Nov 2026)</span></span>
          </h4>

          {/* Leaderboard Cards 3 Teratas */}
          <div className="space-y-1.5 mt-1.5">
            {/* Peringkat 1 */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-50 transition-all shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 text-white font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                  🥇 1
                </div>
                <div className="min-w-0 pr-1">
                  <p className="font-bold text-zinc-900 text-xs truncate">Bripda Andi P.</p>
                  <p className="text-[9.5px] text-zinc-500 font-medium truncate">Polri STNK • 318 Tiket</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-block text-xs font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  98,7
                </span>
                <p className="text-[8.5px] text-zinc-500 font-semibold mt-0.5">SLA: 98,4%</p>
              </div>
            </div>

            {/* Peringkat 2 */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50/90 border border-slate-200/80 hover:bg-slate-100/80 transition-all shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-300 to-slate-400 text-slate-800 font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                  🥈 2
                </div>
                <div className="min-w-0 pr-1">
                  <p className="font-bold text-zinc-900 text-xs truncate">Sdr. Rina S.</p>
                  <p className="text-[9.5px] text-zinc-500 font-medium truncate">Bapenda • 302 Tiket</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-block text-xs font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  97,9
                </span>
                <p className="text-[8.5px] text-zinc-500 font-semibold mt-0.5">SLA: 97,7%</p>
              </div>
            </div>

            {/* Peringkat 3 */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#FFF8F2] border border-amber-300/50 hover:bg-[#FFF3E8] transition-all shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-600 to-amber-700 text-white font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                  🥉 3
                </div>
                <div className="min-w-0 pr-1">
                  <p className="font-bold text-zinc-900 text-xs truncate">Sdr. Yoga A.</p>
                  <p className="text-[9.5px] text-zinc-500 font-medium truncate">Jasa Raharja • 297 Tiket</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-block text-xs font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  97,5
                </span>
                <p className="text-[8.5px] text-zinc-500 font-semibold mt-0.5">SLA: 97,6%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 text-center border-t border-zinc-100 mt-2">
          <button
            type="button"
            onClick={onOpenMeritModal}
            className="text-[11px] font-bold text-[#0060B2] hover:text-blue-800 hover:underline cursor-pointer transition-colors"
          >
            Lihat Tabel Lengkap Petugas &gt;
          </button>
        </div>
      </div>

      {/* Analisa Kepuasan Masyarakat */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 hover:shadow-sm transition-all flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-bold text-zinc-900 mb-2 flex items-center gap-1.5">
            <Smile className="w-3.5 h-3.5 text-purple-700" />
            <span>Analisa Kepuasan Masyarakat</span>
          </h4>

          <div className="flex items-center justify-between gap-3">
            {/* Half Gauge IKM Visual */}
            <div className="flex flex-col items-center justify-center text-center w-24 shrink-0">
              <div className="relative w-20 h-11 overflow-hidden">
                <div className="w-20 h-20 rounded-full border-[8px] border-emerald-500 border-b-transparent border-l-emerald-500 -rotate-45" />
              </div>
              <span className="text-[8.5px] font-bold text-zinc-400 uppercase tracking-wider mt-0.5">IKM</span>
              <span className="text-sm font-black text-zinc-900 leading-none">95,2</span>
              <span className="text-[9px] font-bold text-emerald-600 mt-0.5">(Sangat Baik)</span>
            </div>

            {/* Parameter Breakdown dengan Padding & Pill Badge */}
            <div className="flex-1 space-y-1 text-[10px]">
              <div className="flex items-center justify-between bg-zinc-50/70 hover:bg-blue-50/60 px-2 py-1 rounded-md border border-zinc-100/80 transition-colors">
                <span className="text-zinc-600 font-medium truncate">• Kecepatan Layanan</span>
                <span className="font-bold text-zinc-900 shrink-0 ml-1.5">95,6</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 hover:bg-blue-50/60 px-2 py-1 rounded-md border border-zinc-100/80 transition-colors">
                <span className="text-zinc-600 font-medium truncate">• Kemudahan Akses</span>
                <span className="font-bold text-zinc-900 shrink-0 ml-1.5">94,8</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 hover:bg-blue-50/60 px-2 py-1 rounded-md border border-zinc-100/80 transition-colors">
                <span className="text-zinc-600 font-medium truncate">• Keramahan Petugas</span>
                <span className="font-bold text-zinc-900 shrink-0 ml-1.5">95,9</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 hover:bg-blue-50/60 px-2 py-1 rounded-md border border-zinc-100/80 transition-colors">
                <span className="text-zinc-600 font-medium truncate">• Kejelasan Informasi</span>
                <span className="font-bold text-zinc-900 shrink-0 ml-1.5">94,7</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 hover:bg-blue-50/60 px-2 py-1 rounded-md border border-zinc-100/80 transition-colors">
                <span className="text-zinc-600 font-medium truncate">• Kualitas Solusi</span>
                <span className="font-bold text-zinc-900 shrink-0 ml-1.5">95,1</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 text-center border-t border-zinc-100 mt-2">
          <Link
            href="/faq-survei"
            className="text-[11px] font-bold text-[#0060B2] hover:text-blue-800 hover:underline cursor-pointer transition-colors"
          >
            Detail Survei IKM &gt;
          </Link>
        </div>
      </div>

      {/* Laporan Periodik & Analisa */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 hover:shadow-sm transition-all flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-blue-700" />
              <span>Laporan Periodik & Analisa</span>
            </h4>
            <Link
              href="/reports"
              className="text-[10px] font-bold text-blue-700 hover:underline"
            >
              Semua &gt;
            </Link>
          </div>

          <div className="space-y-1.5">
            {[
              { title: 'Laporan Mingguan', period: 'Periode 1 - 7 Nov 2026', type: 'mingguan' },
              { title: 'Laporan Bulanan', period: 'Bulan November 2026', type: 'bulanan' },
              { title: 'Laporan Tahunan', period: 'Januari - November 2026', type: 'tahunan' },
            ].map((lap) => (
              <div
                key={lap.title}
                className="flex items-center justify-between p-2 rounded-xl bg-zinc-50/80 border border-zinc-200/70 hover:border-blue-300 hover:bg-blue-50/40 transition-all shadow-2xs"
              >
                <div>
                  <p className="font-bold text-xs text-zinc-900">{lap.title}</p>
                  <p className="text-[9.5px] text-zinc-400 font-medium">{lap.period}</p>
                </div>
                <div className="flex items-center gap-1">
                  <a
                    href={`/reports/download/${lap.type}?format=csv`}
                    className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-emerald-700 hover:border-emerald-300 flex items-center justify-center cursor-pointer transition-colors shadow-2xs text-[10px] font-bold"
                    title="Unduh CSV"
                  >
                    CSV
                  </a>
                  <a
                    href={`/reports/download/${lap.type}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center cursor-pointer transition-colors shadow-2xs"
                    title="Buka / Unduh Dokumen Resmi (PDF)"
                  >
                    <Download className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 text-center border-t border-zinc-100 mt-2">
          <Link
            href="/reports"
            className="text-[11px] font-bold text-[#0060B2] hover:text-blue-800 hover:underline cursor-pointer transition-colors"
          >
            Pusat Ekspor Laporan &gt;
          </Link>
        </div>
      </div>
    </section>
  );
}
