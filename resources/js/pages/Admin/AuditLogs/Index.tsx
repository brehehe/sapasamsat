import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Terminal,
  User,
  Database,
  Code,
  Eye,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import {
  Button,
  Badge,
  Input,
  Pagination,
  Modal,
} from '@/components/ui';

interface AuditLogItem {
  id: string;
  actor_name: string;
  actor_login_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  outcome: string;
  masked_diff: Record<string, any> | null;
  scope_snapshot: Record<string, any> | null;
  ip_address: string;
  created_at: string;
}

interface AuditLogsProps {
  logs: {
    data: AuditLogItem[];
    current_page: number;
    last_page: number;
    total: number;
  };
  stats: {
    total_logs: number;
    success_count: number;
    denied_count: number;
    error_count: number;
  };
  filters: {
    action?: string;
    resource_type?: string;
    outcome?: string;
    search?: string;
  };
}

export default function AuditLogsIndex({ logs, stats, filters }: AuditLogsProps) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/admin/audit-logs',
      { ...filters, search: searchTerm.trim() || undefined },
      { preserveState: true }
    );
  };

  const applyFilter = (key: string, value: string | null) => {
    const nextFilters = { ...filters, [key]: value };
    Object.keys(nextFilters).forEach((k) => {
      if (!nextFilters[k as keyof typeof nextFilters]) {
        delete nextFilters[k as keyof typeof nextFilters];
      }
    });
    router.get('/admin/audit-logs', nextFilters, { preserveState: true });
  };

  return (
    <AppShellLayout title="Audit Log Sistem">
      <Head title="Audit Log Sistem & Kepatuhan - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002B5B] to-[#004080] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                Audit Trail Read-Only
              </span>
              <span className="text-xs text-blue-200">Kepatuhan UU PDP & ISO 27001</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              Audit Log & Jejak Forensik Sistem
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Catatan peristiwa sistem berstatus append-only dengan masking data sensitif (PII) dan jejak mutasi status tiket.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs font-semibold mb-1">
              <span>Total Catatan Log</span>
              <Database className="w-4 h-4 text-zinc-400" />
            </div>
            <div className="text-2xl font-black text-zinc-800">{stats.total_logs}</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Seluruh jejak audit</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs bg-emerald-50/20">
            <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold mb-1">
              <span>Aksi Berhasil</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-700">{stats.success_count}</div>
            <div className="text-[11px] text-emerald-500 mt-0.5">Outcome SUCCESS</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-xs bg-rose-50/20">
            <div className="flex items-center justify-between text-rose-700 text-xs font-semibold mb-1">
              <span>Akses Ditolak</span>
              <XCircle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-700">{stats.denied_count}</div>
            <div className="text-[11px] text-rose-500 mt-0.5">Outcome DENIED</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs bg-amber-50/20">
            <div className="flex items-center justify-between text-amber-700 text-xs font-semibold mb-1">
              <span>Kesalahan Sistem</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-700">{stats.error_count}</div>
            <div className="text-[11px] text-amber-500 mt-0.5">Outcome ERROR</div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <form onSubmit={applySearch} className="flex-1 flex items-center gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari aksi, aktor, atau tipe data..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <Button type="submit" className="text-xs h-9 px-3 bg-[#0074CC] hover:bg-blue-700 text-white">
              Cari
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-500 flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            <button
              onClick={() => applyFilter('outcome', null)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                !filters.outcome ? 'bg-blue-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => applyFilter('outcome', 'SUCCESS')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filters.outcome === 'SUCCESS' ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              SUCCESS
            </button>
            <button
              onClick={() => applyFilter('outcome', 'DENIED')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filters.outcome === 'DENIED' ? 'bg-rose-600 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              DENIED
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200/80 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3">Waktu (WIB)</th>
                  <th className="px-4 py-3">Aktor Pengguna</th>
                  <th className="px-4 py-3">Aksi & Sumber Daya</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-4 py-3">IP Address</th>
                  <th className="px-4 py-3 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {logs.data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                      Tidak ada catatan log yang cocok dengan kriteria pencarian.
                    </td>
                  </tr>
                ) : (
                  logs.data.map((log) => (
                    <tr key={log.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3 text-zinc-600 whitespace-nowrap font-mono text-[11px]">
                        {log.created_at}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-zinc-800">{log.actor_name}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">@{log.actor_login_id}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-blue-900">{log.action}</div>
                        <div className="text-[10px] text-zinc-500">
                          Tipe: <span className="font-mono">{log.resource_type}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {log.outcome === 'SUCCESS' && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                            SUCCESS
                          </span>
                        )}
                        {log.outcome === 'DENIED' && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">
                            DENIED
                          </span>
                        )}
                        {log.outcome === 'ERROR' && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300">
                            ERROR
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-500 text-[11px]">
                        {log.ip_address}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-blue-100 text-zinc-700 hover:text-blue-900 font-semibold transition-colors flex items-center gap-1 ml-auto text-[11px]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat Diff</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {logs.last_page > 1 && (
            <div className="p-4 border-t border-zinc-100">
              <Pagination
                currentPage={logs.current_page}
                totalPages={logs.last_page}
                onPageChange={(page) => {
                  router.get('/admin/audit-logs', { ...filters, page }, { preserveState: true });
                }}
              />
            </div>
          )}
        </div>

        {/* Modal Detail Diff Log */}
        {selectedLog && (
          <Modal
            isOpen={true}
            onClose={() => setSelectedLog(null)}
            title={`Detail Jejak Audit - ${selectedLog.action}`}
            size="lg"
          >
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                <div>
                  <span className="text-zinc-500 block text-[10px]">Aktor:</span>
                  <span className="font-bold text-zinc-800">{selectedLog.actor_name} (@{selectedLog.actor_login_id})</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">Waktu:</span>
                  <span className="font-bold text-zinc-800">{selectedLog.created_at}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">Sumber Daya:</span>
                  <span className="font-mono text-zinc-800">{selectedLog.resource_type} ({selectedLog.resource_id ?? 'N/A'})</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">IP Address:</span>
                  <span className="font-mono text-zinc-800">{selectedLog.ip_address}</span>
                </div>
              </div>

              <div>
                <span className="font-bold text-zinc-800 block mb-1">Perubahan Data (Masked Diff):</span>
                <pre className="bg-[#001D4A] text-emerald-300 p-3 rounded-xl overflow-x-auto text-[11px] font-mono">
                  {selectedLog.masked_diff
                    ? JSON.stringify(selectedLog.masked_diff, null, 2)
                    : '// Tidak ada modifikasi payload pada aksi baca (read-only)'}
                </pre>
              </div>

              <div>
                <span className="font-bold text-zinc-800 block mb-1">Snapshot Scope Wewenang:</span>
                <pre className="bg-zinc-900 text-cyan-300 p-3 rounded-xl overflow-x-auto text-[11px] font-mono">
                  {selectedLog.scope_snapshot
                    ? JSON.stringify(selectedLog.scope_snapshot, null, 2)
                    : '// Scope global sistem'}
                </pre>
              </div>

              <div className="flex justify-end pt-2">
                <Button variant="secondary" onClick={() => setSelectedLog(null)}>
                  Tutup
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AppShellLayout>
  );
}
