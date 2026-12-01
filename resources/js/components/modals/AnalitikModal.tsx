import React from 'react';
import { BarChart2, CheckCircle2, Clock, Smile } from 'lucide-react';
import { Modal, Button, StatCard, ProgressBar } from '@/components/ui';

interface AnalitikModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AnalitikModal({ isOpen, onClose }: AnalitikModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Dashboard Analitik & Kinerja Tripartit"
      subtitle="Statistik kepatuhan SLA dan rasio penanganan lintas instansi"
      icon={<BarChart2 className="w-5 h-5 text-cyan-600" />}
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <span className="text-[11px] text-zinc-500 font-medium">Data diperbarui otomatis tiap 15 menit</span>
          <Button variant="primary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard
            title="Tingkat SLA Terpenuhi"
            value="98,7%"
            icon={<CheckCircle2 className="w-4 h-4" />}
            badgeText="+0,5% bulan ini"
            variant="emerald"
          />
          <StatCard
            title="Rata-rata Waktu Respons"
            value="1,8 Hari"
            icon={<Clock className="w-4 h-4" />}
            badgeText="Target: < 3 Hari"
            variant="blue"
          />
          <StatCard
            title="Indeks IKM Gabungan"
            value="95,2"
            icon={<Smile className="w-4 h-4" />}
            badgeText="Sangat Baik"
            variant="purple"
          />
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
          <h4 className="font-bold text-xs text-zinc-900">Kepatuhan SLA per Instansi Pembina:</h4>
          <div className="space-y-2.5">
            <ProgressBar value={98.4} color="blue" label="Polri (Regident & Registrasi Ranmor)" />
            <ProgressBar value={97.7} color="emerald" label="Bapenda (Pajak Daerah & PKB/BBNKB)" />
            <ProgressBar value={97.6} color="amber" label="Jasa Raharja (Santunan & SWDKLLJ)" />
          </div>
        </div>
      </div>
    </Modal>
  );
}
