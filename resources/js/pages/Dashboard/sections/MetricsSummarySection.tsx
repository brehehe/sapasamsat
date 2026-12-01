import React from 'react';
import { Users, MessageSquare, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface MetricsSummarySectionProps {
  totalAduan: string;
  totalSelesai: string;
  totalProses: string;
  totalOverdue: string;
  percentSelesai: string;
  percentProses: string;
  percentOverdue: string;
}

export function MetricsSummarySection({
  totalAduan,
  totalSelesai,
  totalProses,
  totalOverdue,
  percentSelesai,
  percentProses,
  percentOverdue,
}: MetricsSummarySectionProps) {
  return (
    <section className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border border-blue-100/90 w-full">
      <div className="flex items-center gap-2 mb-2.5 px-0.5 text-zinc-800">
        <Users className="w-3.5 h-3.5 text-blue-700 shrink-0" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
          Ringkasan Layanan <span className="font-normal text-zinc-500 normal-case">(Periode: November 2026)</span>
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {/* Total Aduan */}
        <div className="p-3 rounded-xl border border-blue-100/90 bg-[#F6FAFF] hover:border-blue-300 hover:shadow-xs transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold text-zinc-600 leading-tight">Total Aduan</span>
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <MessageSquare className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-black text-[#002244] leading-tight mb-1">{totalAduan}</div>
            <span className="inline-block text-[9.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded-full whitespace-nowrap">
              ▲ +12,6% bln lalu
            </span>
          </div>
        </div>

        {/* Selesai */}
        <div className="p-3 rounded-xl border border-emerald-100/90 bg-[#F4FBF7] hover:border-emerald-300 hover:shadow-xs transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold text-zinc-600 leading-tight">Selesai</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 leading-tight mb-1">{totalSelesai}</div>
            <span className="inline-block text-[9.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded-full whitespace-nowrap">
              {percentSelesai}% selesai
            </span>
          </div>
        </div>

        {/* Dalam Proses */}
        <div className="p-3 rounded-xl border border-amber-100/90 bg-[#FFFDF5] hover:border-amber-300 hover:shadow-xs transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold text-zinc-600 leading-tight">Dalam Proses</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 leading-tight mb-1">{totalProses}</div>
            <span className="inline-block text-[9.5px] font-bold text-amber-700 bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded-full whitespace-nowrap">
              {percentProses}% penanganan
            </span>
          </div>
        </div>

        {/* Lewat SLA */}
        <div className="p-3 rounded-xl border border-red-100/90 bg-[#FFF8F8] hover:border-red-300 hover:shadow-xs transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold text-zinc-600 leading-tight">Lewat SLA</span>
            <div className="w-7 h-7 rounded-lg bg-red-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertCircle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 leading-tight mb-1">{totalOverdue}</div>
            <span className="inline-block text-[9.5px] font-bold text-red-700 bg-red-50 border border-red-200/60 px-1.5 py-0.5 rounded-full whitespace-nowrap">
              {percentOverdue}% perlu tindak
            </span>
          </div>
        </div>

        {/* Kepuasan Masyarakat */}
        <div className="col-span-2 sm:col-span-1 p-3 rounded-xl border border-purple-100/90 bg-[#FAF7FF] hover:border-purple-300 hover:shadow-xs transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold text-zinc-600 leading-tight">Kepuasan (IKM)</span>
            <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 leading-tight mb-1">4,76 / 5</div>
            <span className="inline-block text-[9.5px] font-bold text-purple-700 bg-purple-50 border border-purple-200/60 px-1.5 py-0.5 rounded-full whitespace-nowrap">
              Indeks IKM: 95,2
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
