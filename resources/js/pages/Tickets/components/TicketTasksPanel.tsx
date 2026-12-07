import React from 'react';
import { Shield, PlusCircle, CheckCircle2, Clock } from 'lucide-react';
import { Organization } from '@/types';

export interface TicketTaskItem {
  id: string;
  title: string;
  instructions?: string;
  status: string;
  due_at?: string;
  resolution_note?: string;
  organization?: Organization;
  assignee?: { id: string; name: string };
  created_at: string;
}

interface TicketTasksPanelProps {
  tasks: TicketTaskItem[];
  onOpenCreateTask: () => void;
  onUpdateStatus: (taskId: string, status: string) => void;
}

export function TicketTasksPanel({
  tasks,
  onOpenCreateTask,
  onUpdateStatus,
}: TicketTasksPanelProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-700" />
          <h3 className="text-base font-bold text-zinc-900">
            Tugas Koordinasi Tripartit (Polri, Bapenda, Jasa Raharja)
          </h3>
        </div>
        <button
          type="button"
          onClick={onOpenCreateTask}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Tambah Sub-Task</span>
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="py-6 text-center text-xs text-zinc-400">
          Belum ada penugasan sub-task instansi pada tiket ini.
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const normalizedStatus = (task.status || '').toUpperCase();
            const isCompleted = ['RESOLVED', 'COMPLETED', 'CANCELLED'].includes(normalizedStatus);
            const isInProgress = normalizedStatus === 'IN_PROGRESS';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border transition-all ${
                  isCompleted
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : 'bg-zinc-50 border-zinc-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900">
                          {task.title}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                          {task.organization?.name ?? 'Instansi'}
                        </span>
                      </div>
                      {task.instructions && (
                        <p className="text-xs text-zinc-600 mt-1">
                          {task.instructions}
                        </p>
                      )}
                      <div className="text-[11px] text-zinc-400 mt-2 flex items-center gap-3">
                        <span>Dibuat: {task.created_at}</span>
                        {task.assignee && (
                          <span>PIC: <strong>{task.assignee.name}</strong></span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tombol aksi sub-task */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isCompleted ? (
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold">
                        Selesai ({normalizedStatus})
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(task.id, 'completed')}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Tandai Selesai
                        </button>
                        {!isInProgress && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(task.id, 'in_progress')}
                            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            Kerjakan
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
