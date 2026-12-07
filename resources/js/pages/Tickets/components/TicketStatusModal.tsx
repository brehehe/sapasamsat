import React from 'react';

interface TicketStatusModalProps {
  isOpen: boolean;
  targetStatus: string;
  transitionNotes: string;
  setTransitionNotes: (val: string) => void;
  resolutionNotes: string;
  setResolutionNotes: (val: string) => void;
  isTransitioning: boolean;
  onClose: () => void;
  onExecute: () => void;
}

export function TicketStatusModal({
  isOpen,
  targetStatus,
  transitionNotes,
  setTransitionNotes,
  resolutionNotes,
  setResolutionNotes,
  isTransitioning,
  onClose,
  onExecute,
}: TicketStatusModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200">
        <h3 className="text-base font-bold text-zinc-900 mb-1">
          Perbarui Status Tiket: {targetStatus.toUpperCase()}
        </h3>
        <p className="text-xs text-zinc-500 mb-4">
          Silakan masukkan catatan operasional mengenai perubahan tahapan ini.
        </p>

        <div className="space-y-3 text-xs mb-5">
          <div>
            <label className="block font-bold text-zinc-700 mb-1">
              Catatan Transisi <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={transitionNotes}
              onChange={(e) => setTransitionNotes(e.target.value)}
              placeholder="Penjelasan langkah penanganan yang telah dilakukan..."
              className="w-full p-2.5 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {targetStatus.toUpperCase() === 'RESOLVED' && (
            <div>
              <label className="block font-bold text-zinc-700 mb-1">
                Uraian Penyelesaian Lengkap <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Hasil tuntas kendala, dasar penutupan, atau dokumen pengganti yang telah diserahkan..."
                className="w-full p-2.5 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}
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
            type="button"
            onClick={onExecute}
            disabled={isTransitioning}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isTransitioning ? 'Memproses...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>
    </div>
  );
}
