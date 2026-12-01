import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ShieldAlert,
  Clock,
  ArrowRight,
  Filter,
  CheckCircle2,
  Building2,
  UserCheck,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import {
  Button,
  Badge,
  Pagination,
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface EscalationItem {
  id: string;
  ticket_id: string;
  ticket_number: string;
  ticket_title: string;
  office_name: string;
  category_name: string;
  level: number;
  trigger_type: string;
  target_officer: string;
  target_position: string;
  reason: string;
  status: string;
  triggered_at: string;
}

interface EscalationsProps {
  escalations: {
    data: EscalationItem[];
    current_page: number;
    last_page: number;
    total: number;
  };
  stats: {
    total: number;
    breach_count: number;
    threshold_90_count: number;
    threshold_75_count: number;
    pending_count: number;
  };
  filters: {
    status?: string;
    level?: string;
    trigger_type?: string;
  };
}

export default function EscalationsIndex({ escalations, stats, filters }: EscalationsProps) {
  const { success, error } = useToast();
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const handleAcknowledge = (id: string, ticketNumber: string) => {
    setSubmittingId(id);
    router.post(
      `/escalations/${id}/acknowledge`,
      {},
      {
        preserveScroll: true,
        onSuccess: () => {
          setSubmittingId(null);
          success(`Eskalasi tiket ${ticketNumber} berhasil diatensi pimpinan.`, 'Atensi Diterima');
        },
        onError: () => {
          setSubmittingId(null);
          error('Gagal memperbarui status eskalasi.', 'Terjadi Kendala');
        },
      }
    );
  };

  const applyFilter = (key: string, value: string | null) => {
    const nextFilters = { ...filters, [key]: value };
    Object.keys(nextFilters).forEach((k) => {
      if (!nextFilters[k as keyof typeof nextFilters]) {
        delete nextFilters[k as keyof typeof nextFilters];
      }
    });
    router.get('/escalations', nextFilters, { preserveState: true });
  };

  return (
    <AppShellLayout title="Monitoring Eskalasi & Breach">
      <Head title="Monitoring Eskalasi & Breach SLA - SAPA Samsat" />

      <div className="w-full max-w-7xl mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002D62] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/30 text-rose-200 border border-rose-400/30">
                Pusat Pengawasan SLA
              </span>
              <span className="text-xs text-blue-200">Samsat Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
              Monitoring Eskalasi & Peringatan SLA
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Pantau tiket aduan masyarakat yang mendekati batas waktu atau melampaui SLA untuk percepatan tindak lanjut lintas instansi.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/tickets">
              <Button variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-white/20 text-xs">
                Lihat Semua Tiket
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs font-semibold mb-1">
              <span>Total Eskalasi</span>
              <AlertCircle className="w-4 h-4 text-zinc-400" />
            </div>
            <div className="text-2xl font-black text-zinc-800">{stats.total}</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Semua catatan eskalasi</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-xs bg-rose-50/20">
            <div className="flex items-center justify-between text-rose-700 text-xs font-semibold mb-1">
              <span>Breach (Lewat SLA)</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-700">{stats.breach_count}</div>
            <div className="text-[11px] text-rose-500 mt-0.5">Prioritas tindakan darurat</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-orange-200 shadow-xs bg-orange-50/20">
            <div className="flex items-center justify-between text-orange-700 text-xs font-semibold mb-1">
              <span>Ambang 90% SLA</span>
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
            <div className="text-2xl font-black text-orange-700">{stats.threshold_90_count}</div>
            <div className="text-[11px] text-orange-500 mt-0.5">Peringatan level 2</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs bg-amber-50/20">
            <div className="flex items-center justify-between text-amber-700 text-xs font-semibold mb-1">
              <span>Ambang 75% SLA</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-700">{stats.threshold_75_count}</div>
            <div className="text-[11px] text-amber-500 mt-0.5">Peringatan level 1</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-xs bg-blue-50/20">
            <div className="flex items-center justify-between text-blue-700 text-xs font-semibold mb-1">
              <span>Menunggu Atensi</span>
              <UserCheck className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-blue-700">{stats.pending_count}</div>
            <div className="text-[11px] text-blue-500 mt-0.5">Belum direspons pimpinan</div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-500 flex items-center gap-1.5 mr-2">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>
            <button
              onClick={() => applyFilter('trigger_type', null)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                !filters.trigger_type
                  ? 'bg-blue-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Semua Pemicu
            </button>
            <button
              onClick={() => applyFilter('trigger_type', 'BREACH')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filters.trigger_type === 'BREACH'
                  ? 'bg-rose-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              BREACH
            </button>
            <button
              onClick={() => applyFilter('trigger_type', 'THRESHOLD_90')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filters.trigger_type === 'THRESHOLD_90'
                  ? 'bg-orange-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Ambang 90%
            </button>
            <button
              onClick={() => applyFilter('trigger_type', 'THRESHOLD_75')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filters.trigger_type === 'THRESHOLD_75'
                  ? 'bg-amber-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Ambang 75%
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => applyFilter('status', filters.status === 'PENDING' ? null : 'PENDING')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filters.status === 'PENDING'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Status: PENDING
            </button>
            <button
              onClick={() => applyFilter('status', filters.status === 'ACKNOWLEDGED' ? null : 'ACKNOWLEDGED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filters.status === 'ACKNOWLEDGED'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Status: DIATENSI
            </button>
          </div>
        </div>

        {/* Escalations List */}
        {escalations.data.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-zinc-200/80 shadow-xs">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-zinc-800">Tidak Ada Eskalasi Aktif</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Seluruh penanganan tiket berjalan sesuai target SLA atau tidak ada peringatan yang cocok dengan filter saat ini.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {escalations.data.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200/80 shadow-xs hover:border-blue-300 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200/60 font-mono">
                        {item.ticket_number}
                      </span>
                      {item.trigger_type === 'BREACH' && (
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-300">
                          SLA BREACH (Level {item.level})
                        </span>
                      )}
                      {item.trigger_type === 'THRESHOLD_90' && (
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black bg-orange-100 text-orange-800 border border-orange-300">
                          Peringatan 90% SLA (Level {item.level})
                        </span>
                      )}
                      {item.trigger_type === 'THRESHOLD_75' && (
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-300">
                          Peringatan 75% SLA (Level {item.level})
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        item.status === 'ACKNOWLEDGED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}>
                        {item.status === 'ACKNOWLEDGED' ? 'SUDAH DIATENSI' : 'MENUNGGU TINDAKAN'}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-zinc-900 leading-snug">
                      {item.ticket_title}
                    </h4>

                    <div className="text-xs text-zinc-600 bg-zinc-50 p-2.5 rounded-xl border border-zinc-100">
                      <span className="font-semibold text-zinc-700">Alasan Pemicu: </span>
                      {item.reason}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 pt-1">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{item.office_name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Target: {item.target_officer} ({item.target_position})</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Terpicu: {item.triggered_at}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0">
                    <Link href={`/tickets/${item.ticket_id}`}>
                      <Button
                        variant="secondary"
                        className="text-xs h-8 px-3 border-zinc-300 text-zinc-700 hover:bg-zinc-100 flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-blue-600" />
                        <span>Detail Tiket</span>
                      </Button>
                    </Link>

                    {item.status !== 'ACKNOWLEDGED' && (
                      <Button
                        onClick={() => handleAcknowledge(item.id, item.ticket_number)}
                        disabled={submittingId === item.id}
                        className="text-xs h-8 px-3 bg-[#0074CC] hover:bg-blue-700 text-white flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{submittingId === item.id ? 'Memproses...' : 'Beri Atensi'}</span>
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {escalations.last_page > 1 && (
              <div className="pt-3">
                <Pagination
                  currentPage={escalations.current_page}
                  totalPages={escalations.last_page}
                  onPageChange={(page) => {
                    router.get('/escalations', { ...filters, page }, { preserveState: true });
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </AppShellLayout>
  );
}
