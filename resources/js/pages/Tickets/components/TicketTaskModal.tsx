import React from 'react';
import { usePage } from '@inertiajs/react';
import { Organization } from '@/types';

interface TicketTaskModalProps {
  isOpen: boolean;
  organizations: Organization[];
  taskOrgId: string;
  setTaskOrgId: (val: string) => void;
  taskTitle: string;
  setTaskTitle: (val: string) => void;
  taskInstructions: string;
  setTaskInstructions: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function TicketTaskModal({
  isOpen,
  organizations,
  taskOrgId,
  setTaskOrgId,
  taskTitle,
  setTaskTitle,
  taskInstructions,
  setTaskInstructions,
  onClose,
  onSubmit,
}: TicketTaskModalProps) {
  const pageErrors = (usePage().props.errors || {}) as Record<string, string>;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <form onSubmit={onSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200">
        <h3 className="text-base font-bold text-zinc-900 mb-1">
          Delegasikan Tugas Koordinasi Instansi
        </h3>
        <p className="text-xs text-zinc-500 mb-4">
          Buat penugasan spesifik untuk instansi Polri, Bapenda, atau Jasa Raharja.
        </p>

        {(pageErrors.subject || pageErrors.title || pageErrors.organization_id || pageErrors.target_organization_id) && (
          <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {pageErrors.subject || pageErrors.title || pageErrors.organization_id || pageErrors.target_organization_id}
          </div>
        )}

        <div className="space-y-3 text-xs mb-5">
          <div>
            <label className="block font-bold text-zinc-700 mb-1">
              Instansi Penanggung Jawab <span className="text-red-500">*</span>
            </label>
            <select
              value={taskOrgId}
              onChange={(e) => setTaskOrgId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-zinc-700 mb-1">
              Judul Sub-Task <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Contoh: Cetak Ulang Lembar Notice Pajak yang Tertukar"
              className="w-full p-2.5 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-zinc-700 mb-1">Instruksi / Detail Teknis</label>
            <textarea
              rows={3}
              value={taskInstructions}
              onChange={(e) => setTaskInstructions(e.target.value)}
              placeholder="Berikan arahan verifikasi fisik arsip atau koreksi data..."
              className="w-full p-2.5 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-zinc-300 text-zinc-700 rounded-xl hover:bg-zinc-50 font-medium cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold transition-colors cursor-pointer"
          >
            Simpan Sub-Task
          </button>
        </div>
      </form>
    </div>
  );
}
