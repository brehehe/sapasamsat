import React from 'react';
import { TrendingUp, Sparkles, CheckCircle2 } from 'lucide-react';

export function AnalyticsChartsSection() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 w-full">
      {/* Tren Aduan & Penyelesaian */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 hover:shadow-sm transition-all flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-blue-700" />
              <span>Tren Aduan & Penyelesaian</span>
            </h4>
          </div>
          <div className="flex items-center gap-3 text-[9.5px] font-semibold text-zinc-600 mb-1.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              Aduan Masuk
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Aduan Selesai
            </span>
          </div>

          {/* SVG Line Chart Responsif */}
          <div className="h-32 w-full pt-1">
            <svg viewBox="0 0 300 130" className="w-full h-full overflow-visible">
              <line x1="25" y1="20" x2="290" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="25" y1="50" x2="290" y2="50" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="25" y1="80" x2="290" y2="80" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="25" y1="110" x2="290" y2="110" stroke="#e2e8f0" strokeWidth="1" />

              <text x="5" y="24" fontSize="8" fill="#94a3b8" fontWeight="600">3.000</text>
              <text x="5" y="54" fontSize="8" fill="#94a3b8" fontWeight="600">2.000</text>
              <text x="5" y="84" fontSize="8" fill="#94a3b8" fontWeight="600">1.000</text>
              <text x="15" y="114" fontSize="8" fill="#94a3b8" fontWeight="600">0</text>

              {/* Area Gradient Aduan Masuk */}
              <polygon
                fill="rgba(2, 132, 199, 0.08)"
                points="40,110 40,95 85,82 135,76 185,70 235,55 280,38 280,110"
              />

              {/* Garis Aduan Masuk (Biru) */}
              <polyline
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.5"
                points="40,95 85,82 135,76 185,70 235,55 280,38"
              />
              <circle cx="40" cy="95" r="3.5" fill="#0284C7" />
              <circle cx="85" cy="82" r="3.5" fill="#0284C7" />
              <circle cx="135" cy="76" r="3.5" fill="#0284C7" />
              <circle cx="185" cy="70" r="3.5" fill="#0284C7" />
              <circle cx="235" cy="55" r="3.5" fill="#0284C7" />
              <circle cx="280" cy="38" r="3.5" fill="#0284C7" />

              {/* Garis Aduan Selesai (Hijau) */}
              <polyline
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                points="40,98 85,86 135,80 185,74 235,62 280,44"
              />
              <circle cx="40" cy="98" r="3.5" fill="#10B981" />
              <circle cx="85" cy="86" r="3.5" fill="#10B981" />
              <circle cx="135" cy="80" r="3.5" fill="#10B981" />
              <circle cx="185" cy="74" r="3.5" fill="#10B981" />
              <circle cx="235" cy="62" r="3.5" fill="#10B981" />
              <circle cx="280" cy="44" r="3.5" fill="#10B981" />

              <text x="35" y="125" fontSize="8" fill="#64748b" fontWeight="600">Jun</text>
              <text x="80" y="125" fontSize="8" fill="#64748b" fontWeight="600">Jul</text>
              <text x="130" y="125" fontSize="8" fill="#64748b" fontWeight="600">Agt</text>
              <text x="180" y="125" fontSize="8" fill="#64748b" fontWeight="600">Sep</text>
              <text x="230" y="125" fontSize="8" fill="#64748b" fontWeight="600">Okt</text>
              <text x="275" y="125" fontSize="8" fill="#64748b" fontWeight="600">Nov</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Topik Aduan (Data Mining) */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 hover:shadow-sm transition-all flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-bold text-zinc-900 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            <span>Topik Aduan (Data Mining)</span>
          </h4>

          <div className="flex items-center justify-between gap-3">
            {/* Donut Chart Visual */}
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="14" fill="transparent" stroke="#0284C7" strokeWidth="6" strokeDasharray="28.4 71.6" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="14" fill="transparent" stroke="#06B6D4" strokeWidth="6" strokeDasharray="18.9 81.1" strokeDashoffset="-28.4" />
                <circle cx="18" cy="18" r="14" fill="transparent" stroke="#F59E0B" strokeWidth="6" strokeDasharray="17.6 82.4" strokeDashoffset="-47.3" />
                <circle cx="18" cy="18" r="14" fill="transparent" stroke="#8B5CF6" strokeWidth="6" strokeDasharray="12.3 87.7" strokeDashoffset="-64.9" />
                <circle cx="18" cy="18" r="14" fill="transparent" stroke="#EF4444" strokeWidth="6" strokeDasharray="8.7 91.3" strokeDashoffset="-77.2" />
                <circle cx="18" cy="18" r="14" fill="transparent" stroke="#94A3B8" strokeWidth="6" strokeDasharray="14.1 85.9" strokeDashoffset="-85.9" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-black text-[#002244] leading-none">2.846</span>
                <span className="text-[8.5px] text-zinc-500 font-bold mt-0.5">Aduan</span>
              </div>
            </div>

            {/* Legenda Topik */}
            <div className="flex-1 space-y-0.5 text-[9.5px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                  <span className="w-2 h-2 rounded-xs bg-[#0284C7]" />
                  Balik Nama
                </span>
                <span className="font-bold text-zinc-900">28,4%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                  <span className="w-2 h-2 rounded-xs bg-[#06B6D4]" />
                  Mutasi Kendaraan
                </span>
                <span className="font-bold text-zinc-900">18,9%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                  <span className="w-2 h-2 rounded-xs bg-[#F59E0B]" />
                  Pajak Kendaraan
                </span>
                <span className="font-bold text-zinc-900">17,6%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                  <span className="w-2 h-2 rounded-xs bg-[#8B5CF6]" />
                  STNK Hilang/Rusak
                </span>
                <span className="font-bold text-zinc-900">12,3%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                  <span className="w-2 h-2 rounded-xs bg-[#EF4444]" />
                  BPKB
                </span>
                <span className="font-bold text-zinc-900">8,7%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                  <span className="w-2 h-2 rounded-xs bg-[#94A3B8]" />
                  Lainnya
                </span>
                <span className="font-bold text-zinc-900">14,1%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hasil Data Mining (Insight Otomatis) */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 hover:shadow-sm transition-all flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-bold text-zinc-900 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            <span>Hasil Data Mining (Insight Otomatis)</span>
          </h4>

          <div className="space-y-1.5 text-[10px] text-zinc-700 leading-snug">
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Topik paling banyak:</strong> Balik Nama (↑ 28,4%).</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Pola lonjakan aduan:</strong> tiap awal bulan (periode pembayaran pajak).</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Rata-rata waktu penyelesaian:</strong> 1,8 hari (lebih cepat 22% dari bulan sebelumnya).</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Isu berulang:</strong> kelengkapan dokumen persyaratan (19,7%).</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Rekomendasi:</strong> perkuat edukasi digital dan validasi berkas online.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
