import React from 'react';
import { Award } from 'lucide-react';
import { Modal, Button } from '@/components/ui';

interface MeritModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MeritModal({ isOpen, onClose }: MeritModalProps) {
  const officers = [
    { rank: 1, name: 'Bripda Andi Pratama', sub: 'Polri Regident STNK (Manyar)', tickets: 318, sla: '98,4%', score: '98,7', medal: '🥇' },
    { rank: 2, name: 'Sdr. Rina Sari, S.E.', sub: 'Bapenda Jatim (Surabaya Barat)', tickets: 302, sla: '97,7%', score: '97,9', medal: '🥈' },
    { rank: 3, name: 'Sdr. Yoga Ardiansyah', sub: 'Jasa Raharja (Samsat Ketintang)', tickets: 297, sla: '97,6%', score: '97,5', medal: '🥉' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Merit System & Peringkat Petugas Samsat Jatim"
      subtitle="Sistem evaluasi objektif berbasis SLA, keramahan, dan kepuasan pemohon"
      icon={<Award className="w-5 h-5 text-amber-500" />}
      size="lg"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Tutup Peringkat
        </Button>
      }
    >
      <div className="space-y-3">
        {officers.map((officer) => (
          <div key={officer.rank} className="p-3 rounded-2xl bg-white border border-blue-100/90 shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-base flex items-center justify-center shrink-0 border border-amber-200/80">
                {officer.medal}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs text-zinc-900 truncate">{officer.name}</p>
                <p className="text-[10px] text-zinc-500 font-medium truncate">{officer.sub} • {officer.tickets} Tiket Selesai</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-block text-xs font-bold text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                Nilai: {officer.score}
              </span>
              <p className="text-[9px] text-zinc-400 font-semibold mt-0.5">SLA: {officer.sla}</p>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
