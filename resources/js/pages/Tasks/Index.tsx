import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Layers,
  CheckCircle2,
  Clock,
  ArrowRight,
  Filter,
  Check,
  Send,
  Building2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import {
  Button,
  Badge,
  Modal,
  Textarea,
  Pagination,
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface TaskItem {
  id: string;
  ticket_id: string;
  ticket_number: string;
  ticket_title: string;
  subject: string;
  instruction?: string;
  organization_code: string;
  organization_name: string;
  org_unit_name: string;
  is_required: boolean;
  status: string;
  resolution_note?: string;
  created_at: string;
}

interface TasksProps {
  tasks: {
    data: TaskItem[];
    current_page: number;
    last_page: number;
    total: number;
  };
  currentStatus?: string;
}

export default function TasksIndex({ tasks, currentStatus }: TasksProps) {
  const { success, error } = useToast();
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !resolutionNote.trim()) return;

    setIsSubmitting(true);
    router.post(
      `/tasks/${selectedTask.id}/resolve`,
      { resolution_note: resolutionNote.trim() },
      {
        preserveScroll: true,
        onSuccess: () => {
          setIsSubmitting(false);
          setSelectedTask(null);
          setResolutionNote('');
          success('Sub-task berhasil diselesaikan.', 'Tugas Tuntas');
        },
        onError: () => {
          setIsSubmitting(false);
          error('Gagal memperbarui status tugas.', 'Terjadi Kendala');
        },
      }
    );
  };

  const filterStatus = (status: string | null) => {
    router.get(
      '/tasks',
      status ? { status } : {},
      { preserveState: true }
    );
  };

  return (
    <AppShellLayout title="Antrean Tugas PIC">
      <Head title="Tugas PIC Instansi - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#002244] via-[#003875] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30">
                Workspace Teknis PIC
              </span>
              <span className="text-[11px] text-blue-200">Koordinasi Tripartit (Polri, Bapenda, Jasa Raharja)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Antrean Sub-Task Penanganan Teknis
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl leading-relaxed">
              Daftar disposisi tugas wajib dan koordinasi lintas instansi yang didelegasikan ke unit penempatan Anda.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 self-start md:self-auto shrink-0">
            {[
              { label: 'Semua Status', value: null },
              { label: 'Pending', value: 'PENDING' },
              { label: 'Selesai', value: 'RESOLVED' },
            ].map((f) => (
              <button
                key={f.label}
                type="button"
                onClick={() => filterStatus(f.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  currentStatus === f.value || (!currentStatus && f.value === null)
                    ? 'bg-white text-[#002244] shadow-xs'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabel Antrean Tugas */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-700" />
              <span>Daftar Disposisi Tugas Aktif</span>
            </h2>
            <span className="text-xs text-zinc-400 font-medium">Total: {tasks.total} Tugas</span>
          </div>

          {tasks.data.length === 0 ? (
            <div className="py-12 text-center text-zinc-400">
              <Layers className="w-10 h-10 mx-auto mb-2 text-zinc-300 stroke-1" />
              <p className="text-xs font-bold text-zinc-600">Tidak Ada Tugas Tertunda</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">Seluruh tugas unit Anda telah diselesaikan dengan baik.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 text-zinc-400 font-bold uppercase text-[10px]">
                    <th className="pb-3">Tiket Induk</th>
                    <th className="pb-3">Instansi & Unit</th>
                    <th className="pb-3">Subjek Tugas</th>
                    <th className="pb-3">Sifat</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {tasks.data.map((task) => (
                    <tr key={task.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="py-3.5 pr-2 font-semibold text-zinc-800">
                        <Link
                          href={`/tickets/${task.ticket_id}`}
                          className="text-blue-700 hover:underline font-bold"
                        >
                          #{task.ticket_number}
                        </Link>
                        <p className="text-[10px] text-zinc-400 truncate max-w-[160px]">
                          {task.ticket_title}
                        </p>
                      </td>
                      <td className="py-3.5 pr-2">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-900 border border-blue-200">
                          {task.organization_code}
                        </span>
                        <p className="text-[10px] text-zinc-500 font-medium mt-0.5">{task.org_unit_name}</p>
                      </td>
                      <td className="py-3.5 pr-2 max-w-xs">
                        <p className="font-bold text-zinc-900 text-xs leading-snug">{task.subject}</p>
                        {task.instruction && (
                          <p className="text-[10px] text-zinc-500 mt-0.5 line-clamp-1 italic">
                            "{task.instruction}"
                          </p>
                        )}
                        {task.resolution_note && (
                          <p className="text-[10px] text-emerald-700 font-medium mt-1">
                            ✓ Solusi: {task.resolution_note}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 pr-2">
                        {task.is_required ? (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-red-50 text-red-700 border border-red-200">
                            WAJIB
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-zinc-100 text-zinc-600">
                            OPSIONAL
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-2">
                        <Badge
                          variant={
                            task.status === 'RESOLVED'
                              ? 'success'
                              : task.status === 'IN_PROGRESS'
                              ? 'warning'
                              : 'neutral'
                          }
                          size="sm"
                        >
                          {task.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {task.status !== 'RESOLVED' && (
                            <Button
                              variant="primary"
                              size="xs"
                              leftIcon={<Check className="w-3 h-3" />}
                              onClick={() => setSelectedTask(task)}
                            >
                              Selesaikan
                            </Button>
                          )}
                          <Link
                            href={`/tickets/${task.ticket_id}`}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-zinc-600 hover:text-blue-700 hover:bg-zinc-100 transition-colors"
                          >
                            Detail
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Penyelesaian Tugas */}
      <Modal
        isOpen={selectedTask !== null}
        onClose={() => setSelectedTask(null)}
        title="Ajukan Penyelesaian Tugas PIC"
        subtitle={`Tiket #${selectedTask?.ticket_number}: ${selectedTask?.subject}`}
        icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setSelectedTask(null)}>
              Batal
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleResolve}
            >
              Simpan Solusi Tugas
            </Button>
          </div>
        }
      >
        <form onSubmit={handleResolve} className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
            <span className="text-[10px] font-bold text-blue-900 block">Instruksi Penugasan:</span>
            <p className="text-zinc-700 leading-snug">{selectedTask?.instruction || 'Lakukan verifikasi dan koordinasi sesuai SOP pembina.'}</p>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-zinc-800 block">
              Catatan Tindakan / Uraian Solusi <span className="text-red-500">*</span>
            </label>
            <Textarea
              placeholder="Jelaskan tindakan yang telah dilaksanakan (misal: Berkas cek fisik telah divalidasi dan data blokir telah dicabut)..."
              rows={3}
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              required
            />
          </div>
        </form>
      </Modal>
    </AppShellLayout>
  );
}
