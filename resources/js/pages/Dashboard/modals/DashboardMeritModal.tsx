import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award } from 'lucide-react';

interface DashboardMeritModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DashboardMeritModal({ isOpen, onClose }: DashboardMeritModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-blue-100 text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-zinc-900">
                    Peringkat Merit System Petugas Samsat Jatim
                  </h3>
                  <p className="text-[11px] text-zinc-500 font-medium">Periode Evaluasi: November 2026</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                Data Terverifikasi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 font-bold text-[11px]">
                    <th className="py-2.5 px-3">Peringkat</th>
                    <th className="py-2.5 px-3">Nama Petugas</th>
                    <th className="py-2.5 px-3">Instansi / Unit</th>
                    <th className="py-2.5 px-3 text-center">Selesai</th>
                    <th className="py-2.5 px-3 text-center">SLA</th>
                    <th className="py-2.5 px-3 text-right">Nilai Akhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  <tr className="bg-amber-50/50">
                    <td className="py-2.5 px-3 font-black text-amber-900">🥇 1</td>
                    <td className="py-2.5 px-3 font-black text-zinc-900">Bripda Andi P.</td>
                    <td className="py-2.5 px-3 text-zinc-600">Polri Regident STNK</td>
                    <td className="py-2.5 px-3 text-center font-bold text-zinc-800">318</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">98,4%</td>
                    <td className="py-2.5 px-3 text-right font-black text-emerald-700">98,7</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="py-2.5 px-3 font-black text-slate-800">🥈 2</td>
                    <td className="py-2.5 px-3 font-black text-zinc-900">Sdr. Rina S.</td>
                    <td className="py-2.5 px-3 text-zinc-600">Bapenda (Pajak Daerah)</td>
                    <td className="py-2.5 px-3 text-center font-bold text-zinc-800">302</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">97,7%</td>
                    <td className="py-2.5 px-3 text-right font-black text-emerald-700">97,9</td>
                  </tr>
                  <tr className="bg-orange-50/30">
                    <td className="py-2.5 px-3 font-black text-amber-800">🥉 3</td>
                    <td className="py-2.5 px-3 font-black text-zinc-900">Sdr. Yoga A.</td>
                    <td className="py-2.5 px-3 text-zinc-600">Jasa Raharja (SWDKLLJ)</td>
                    <td className="py-2.5 px-3 text-center font-bold text-zinc-800">297</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">97,6%</td>
                    <td className="py-2.5 px-3 text-right font-black text-emerald-700">97,5</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-zinc-500">4</td>
                    <td className="py-2.5 px-3 font-bold text-zinc-900">Bripka Denny H.</td>
                    <td className="py-2.5 px-3 text-zinc-600">Polri BPKB</td>
                    <td className="py-2.5 px-3 text-center font-bold text-zinc-800">284</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">96,8%</td>
                    <td className="py-2.5 px-3 text-right font-black text-emerald-700">96,9</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-zinc-500">5</td>
                    <td className="py-2.5 px-3 font-bold text-zinc-900">Sdri. Maya K.</td>
                    <td className="py-2.5 px-3 text-zinc-600">Bapenda Samsat Drive Thru</td>
                    <td className="py-2.5 px-3 text-center font-bold text-zinc-800">279</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">96,2%</td>
                    <td className="py-2.5 px-3 text-right font-black text-emerald-700">96,4</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-4 mt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 cursor-pointer transition-colors shadow-sm"
              >
                Tutup Tinjauan
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
