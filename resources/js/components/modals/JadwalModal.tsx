import React from 'react';
import { Calendar, Clock, Sparkles } from 'lucide-react';
import { Modal, Button } from '@/components/ui';

interface JadwalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JadwalModal({ isOpen, onClose }: JadwalModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Jadwal & Info Layanan Samsat Terpadu"
      subtitle="Pusat informasi waktu operasional layanan Samsat se-Jawa Timur"
      icon={<Calendar className="w-5 h-5 text-blue-700" />}
      size="lg"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Tutup Informasi
        </Button>
      }
    >
      <div className="space-y-3.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-blue-900 font-bold">
              <Clock className="w-4 h-4 text-blue-700" />
              <span>Samsat Induk / Kantor Bersama</span>
            </div>
            <p className="text-zinc-600 leading-snug">
              • Senin - Kamis: 08.00 - 14.00 WIB<br />
              • Jumat: 08.00 - 11.30 WIB<br />
              • Sabtu: 08.00 - 12.00 WIB
            </p>
            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
              Layanan STNK 5 Tahunan & Ganti Plat
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-emerald-900 font-bold">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>Samsat Drive Thru & Corner Mall</span>
            </div>
            <p className="text-zinc-600 leading-snug">
              • Senin - Sabtu: 09.00 - 15.00 WIB<br />
              • Malam / Weekend: Khusus Corner Mall terpilih<br />
              • Waktu Proses: 5 Menit Cepat
            </p>
            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
              Khusus Pajak Tahunan PKB & SWDKLLJ
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
          <h4 className="font-bold text-amber-950 mb-1 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Dokumen Persyaratan Wajib:</span>
          </h4>
          <ul className="text-zinc-700 space-y-0.5 pl-4 list-disc">
            <li>KTP Asli pemilik kendaraan yang sah (sesuai identitas STNK).</li>
            <li>STNK Asli dan Surat Ketetapan Pajak Daerah (SKPD) terakhir.</li>
            <li>BPKB Asli (atau surat keterangan leasing bila masih dalam masa angsuran).</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}
