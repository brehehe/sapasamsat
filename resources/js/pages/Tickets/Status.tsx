import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Search,
  ClipboardList,
  Clock,
  CheckCircle2,
  Calendar,
  Building2,
  MessageSquare,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';

interface TimelineItem {
  stage: string;
  description: string;
  status: 'completed' | 'in_progress' | 'pending';
  status_label: string;
}

interface StatusTicket {
  id: string;
  ticket_number: string;
  title: string;
  status: string;
  office_name: string;
  category_name: string;
  created_at: string;
  sla_limit: string;
  sla_estimate: string;
}

interface StatusProps {
  search?: string;
  ticket: StatusTicket;
  timeline: TimelineItem[];
}

export default function Status({ search = '', ticket, timeline }: StatusProps) {
  const [query, setQuery] = useState(search || ticket.ticket_number);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/tickets/status',
      { search: query },
      { preserveState: true }
    );
  };

  const getStatusBadge = (st: string) => {
    const s = st.toUpperCase();
    if (s === 'RESOLVED' || s === 'CLOSED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold shadow-2xs">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Selesai</span>
        </span>
      );
    }
    if (s === 'IN_PROGRESS' || s === 'ASSIGNED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-black shadow-2xs">
          <Clock className="w-3.5 h-3.5 text-amber-950" />
          <span>Dalam Proses</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold">
        <Clock className="w-3.5 h-3.5" />
        <span>Tiket Terbuka</span>
      </span>
    );
  };

  return (
    <AppShellLayout title="Cek Status Aduan">
      <Head title="Cek Status Aduan - SAPA Samsat Jatim" />

      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 bg-white px-3 py-1.5 rounded-xl border border-blue-200/80 shadow-2xs hover:bg-blue-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-blue-700" />
            <span>Kembali ke Daftar Tiket</span>
          </Link>
          <span className="text-xs font-semibold text-zinc-500">
            Pelacakan Status Real-Time
          </span>
        </div>

        {/* 1. SEARCH INPUT BAR (Presisi Mockup mobile-cek-status.png) */}
        <form onSubmit={handleSearch} className="bg-white p-2.5 rounded-2xl border border-blue-200/80 shadow-md flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nomor Tiket / No. HP"
              className="block w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border-none focus:outline-none focus:ring-0 text-zinc-900 placeholder-zinc-400 font-medium"
            />
          </div>
          <button
            type="submit"
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#005AA3] to-[#0074CC] hover:from-[#004884] hover:to-[#005AA3] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Cari Status</span>
          </button>
        </form>

        {/* 2. RINGKASAN TIKET ADUAN (Presisi Mockup mobile-cek-status.png) */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100 shadow-xl space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0 shadow-2xs">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-400">Tiket Aduan</p>
                <h2 className="text-base sm:text-lg font-black text-blue-950 font-mono tracking-tight">
                  #{ticket.ticket_number}
                </h2>
              </div>
            </div>

            <div>
              {getStatusBadge(ticket.status)}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2.5 py-1">
              <MessageSquare className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div className="flex-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="font-semibold text-zinc-500 w-32 shrink-0">Judul Aduan</span>
                <span className="font-bold text-zinc-900 flex-1">{ticket.title}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 py-1">
              <Building2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div className="flex-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="font-semibold text-zinc-500 w-32 shrink-0">Instansi Terkait</span>
                <span className="font-bold text-zinc-900 flex-1">{ticket.office_name}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 py-1">
              <Calendar className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div className="flex-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="font-semibold text-zinc-500 w-32 shrink-0">Tanggal Aduan</span>
                <span className="font-bold text-zinc-900 flex-1">{ticket.created_at}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. PROGRES PENANGANAN ADUAN (VERTICAL TIMELINE PRESISI MOCKUP) */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
            <Sparkles className="w-5 h-5 text-blue-700" />
            <h3 className="text-sm sm:text-base font-bold text-zinc-900">
              Progres Penanganan Aduan
            </h3>
          </div>

          <div className="relative pl-6 space-y-5 before:absolute before:left-3 before:top-2 before:bottom-3 before:w-0.5 before:bg-blue-100">
            {timeline.map((item, idx) => {
              const isCompleted = item.status === 'completed';
              const isInProgress = item.status === 'in_progress';

              return (
                <div
                  key={idx}
                  className={`relative flex items-center justify-between gap-3 ${
                    isInProgress
                      ? 'bg-amber-50/90 rounded-2xl p-3 -mx-3 border border-amber-200/80 shadow-2xs'
                      : ''
                  }`}
                >
                  {/* Bullet Node */}
                  <div
                    className={`absolute -left-6 flex items-center justify-center w-6 h-6 rounded-full border-2 ${
                      isCompleted
                        ? 'bg-emerald-500 border-white text-white shadow-xs'
                        : isInProgress
                        ? 'bg-amber-500 border-white text-white shadow-xs ring-4 ring-amber-100'
                        : 'bg-white border-zinc-300 text-transparent'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : isInProgress ? (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    ) : null}
                  </div>

                  {/* Stage Details */}
                  <div className="flex-1">
                    <h4
                      className={`text-xs sm:text-sm font-bold ${
                        isCompleted
                          ? 'text-zinc-900'
                          : isInProgress
                          ? 'text-amber-950 font-black'
                          : 'text-zinc-500 font-medium'
                      }`}
                    >
                      {item.stage}
                    </h4>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        isInProgress ? 'text-amber-900/90 font-medium' : 'text-zinc-400'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>

                  {/* Status Pill on the Right */}
                  <div className="shrink-0">
                    {isCompleted ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        {item.status_label}
                      </span>
                    ) : isInProgress ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black shadow-2xs">
                        {item.status_label}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-400 text-[10px] font-medium">
                        {item.status_label}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. SLA / ESTIMASI PENYELESAIAN (Presisi Mockup mobile-cek-status.png) */}
        <div className="bg-[#EAF3FF] rounded-2xl p-4 border border-blue-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-blue-950 text-xs sm:text-sm">
                SLA / Estimasi Penyelesaian
              </h4>
              <p className="text-[11px] text-blue-800/80">
                Standar Layanan Operasional Samsat Jatim
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:border-l sm:border-blue-200 sm:pl-4">
            <div>
              <span className="text-[10px] text-blue-900/60 block">Batas SLA</span>
              <span className="font-black text-blue-950">{ticket.sla_limit}</span>
            </div>
            <div>
              <span className="text-[10px] text-blue-900/60 block">Estimasi Selesai</span>
              <span className="font-black text-blue-950 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-700" />
                <span>{ticket.sla_estimate}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
