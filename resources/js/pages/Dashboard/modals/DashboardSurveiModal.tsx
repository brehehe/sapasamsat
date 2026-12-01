import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile } from 'lucide-react';

interface DashboardSurveiModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DashboardSurveiModal({ isOpen, onClose }: DashboardSurveiModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 text-xs"
          >
            <h3 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-1.5">
              <Smile className="w-4 h-4 text-orange-600" />
              <span>Survei Kepuasan Masyarakat (IKM)</span>
            </h3>
            <p className="text-zinc-600 mb-4">
              Tingkat kepuasan wajib pajak terhadap penanganan aduan Samsat Jatim periode ini mencapai <strong>95,2 (Sangat Baik)</strong> dari 2.846 responden.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 cursor-pointer"
              >
                Tutup Survei
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
