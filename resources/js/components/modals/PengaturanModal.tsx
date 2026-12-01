import React from 'react';
import { Settings } from 'lucide-react';
import { Modal, Button } from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface PengaturanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PengaturanModal({ isOpen, onClose }: PengaturanModalProps) {
  const { success } = useToast();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pengaturan Sistem & Operasional SAPA"
      subtitle="Preferensi alur eskalasi, keamanan data, dan konfigurasi pesan"
      icon={<Settings className="w-5 h-5 text-zinc-700" />}
      size="md"
      footer={
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            success('Pengaturan sistem berhasil disimpan.', 'Tersimpan');
            onClose();
          }}
        >
          Simpan Perubahan
        </Button>
      }
    >
      <div className="space-y-3 text-xs">
        <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between">
          <div>
            <p className="font-bold text-zinc-900">Eskalasi Tiket Otomatis</p>
            <p className="text-[10px] text-zinc-500">Alihkan tiket ke Supervisor bila SLA tersisa &lt; 2 jam</p>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
            Aktif
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between">
          <div>
            <p className="font-bold text-zinc-900">Gateway Notifikasi WhatsApp</p>
            <p className="text-[10px] text-zinc-500">Kirim update nomor tiket dan tindak lanjut ke pelapor</p>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
            Aktif
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between">
          <div>
            <p className="font-bold text-zinc-900">Protokol Keamanan Data</p>
            <p className="text-[10px] text-zinc-500">Enkripsi TLS 256-bit & audit trail riwayat mutasi berkas</p>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
            TLS 256-bit
          </span>
        </div>
      </div>
    </Modal>
  );
}
