import React from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import { Modal, Button } from '@/components/ui';

interface DataMiningModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DataMiningModal({ isOpen, onClose }: DataMiningModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sistem Data Mining & Analisis Tren Aduan"
      subtitle="Klastering topik dan aturan asosiasi Apriori kependudukan Samsat"
      icon={<Cpu className="w-5 h-5 text-cyan-600" />}
      size="lg"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Selesai
        </Button>
      }
    >
      <div className="space-y-3.5 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200/80">
            <div className="text-lg font-black text-blue-950">28,4%</div>
            <div className="text-[10px] text-zinc-600 font-bold mt-0.5">Balik Nama</div>
          </div>
          <div className="p-2.5 rounded-xl bg-cyan-50 border border-cyan-200/80">
            <div className="text-lg font-black text-cyan-950">18,9%</div>
            <div className="text-[10px] text-zinc-600 font-bold mt-0.5">Mutasi Ranmor</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80">
            <div className="text-lg font-black text-amber-950">17,6%</div>
            <div className="text-[10px] text-zinc-600 font-bold mt-0.5">Pajak Tahunan</div>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200/80">
            <div className="text-lg font-black text-purple-950">12,3%</div>
            <div className="text-[10px] text-zinc-600 font-bold mt-0.5">STNK Rusak/Hilang</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
          <h4 className="font-bold text-xs text-zinc-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Insight Pola Kebutuhan Layanan (Association Rules):</span>
          </h4>
          <ul className="space-y-1.5 text-zinc-700 pl-4 list-disc text-[11px]">
            <li><strong>Rule 1 (Confidence 78%):</strong> Wajib pajak yang mengajukan Balik Nama cenderung membutuhkan pendampingan cek fisik bantuan dan validasi berkas online.</li>
            <li><strong>Rule 2 (Confidence 82%):</strong> Aduan STNK Hilang selalu berkorelasi dengan permintaan Surat Keterangan Tanda Lapor Kehilangan (SKTLK) kepolisian.</li>
            <li><strong>Rule 3:</strong> Lonjakan aduan PKB berulang pada tanggal 1 s/d 10 tiap awal bulan.</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}
