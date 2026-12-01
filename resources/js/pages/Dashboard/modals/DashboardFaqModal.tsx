import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen } from 'lucide-react';

interface DashboardFaqModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DashboardFaqModal({ isOpen, onClose }: DashboardFaqModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 text-xs"
          >
            <h3 className="text-sm font-bold text-zinc-900 mb-3 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-purple-700" />
              <span>Basis Pengetahuan & FAQ Layanan Samsat Jatim</span>
            </h3>
            <div className="space-y-2.5 text-zinc-700 mb-6">
              <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
                <p className="font-bold text-zinc-900">1. Berapa lama proses cetak STNK setelah pengaduan?</p>
                <p className="text-zinc-600 mt-1">Sesuai SOP SLA genting/tinggi, cetak ulang maksimal 4 hingga 8 jam kerja.</p>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
                <p className="font-bold text-zinc-900">2. Bagaimana cara mutasi kendaraan antar-kabupaten?</p>
                <p className="text-zinc-600 mt-1">Memerlukan berkas fiskal dari Samsat asal dan cek fisik bantuan di Samsat tujuan.</p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-purple-700 text-white rounded-xl font-bold hover:bg-purple-800 cursor-pointer"
              >
                Tutup FAQ
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
