import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useToast, ToastFlashListener } from '@/hooks/useToast';

export const ToastAlert: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <>
      {/* Sinkronisasi otomatis dengan flash.toast dari Inertia */}
      <ToastFlashListener />

      <div
        aria-live="polite"
        aria-label="Pemberitahuan Sistem"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const isSuccess = toast.type === 'success';
            const isError = toast.type === 'error';
            const isWarning = toast.type === 'warning';

            // Kontras warna patuh WCAG 2.2 AA (hindari teks putih di atas warna pudar)
            const bgColor = isSuccess
              ? 'bg-emerald-900/95 border-emerald-500 text-emerald-50'
              : isError
              ? 'bg-red-950/95 border-red-500 text-red-50'
              : isWarning
              ? 'bg-amber-950/95 border-amber-500 text-amber-50'
              : 'bg-blue-950/95 border-blue-500 text-blue-50';

            const iconColor = isSuccess
              ? 'text-emerald-400'
              : isError
              ? 'text-red-400'
              : isWarning
              ? 'text-amber-400'
              : 'text-blue-400';

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                className={`pointer-events-auto rounded-lg border p-4 shadow-xl backdrop-blur-md flex items-start gap-3 ${bgColor}`}
                role="alert"
              >
                <div className="shrink-0 mt-0.5">
                  {isSuccess && <CheckCircle2 className={`w-5 h-5 ${iconColor}`} />}
                  {isError && <AlertCircle className={`w-5 h-5 ${iconColor}`} />}
                  {isWarning && <AlertTriangle className={`w-5 h-5 ${iconColor}`} />}
                  {!isSuccess && !isError && !isWarning && <Info className={`w-5 h-5 ${iconColor}`} />}
                </div>

                <div className="flex-1 min-w-0">
                  {toast.title && (
                    <h4 className="text-sm font-semibold tracking-tight text-white mb-0.5">
                      {toast.title}
                    </h4>
                  )}
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-200">
                    {toast.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="shrink-0 rounded-md p-1 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                  aria-label="Tutup notifikasi"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
};
