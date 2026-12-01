import React from 'react';
import { Users } from 'lucide-react';
import { Modal, Button, Avatar } from '@/components/ui';

interface PenggunaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PenggunaModal({ isOpen, onClose }: PenggunaModalProps) {
  const users = [
    { name: 'Dr. Budi Winarno', role: 'Super Admin', agency: 'Pusat Jatim', status: 'Aktif' },
    { name: 'Ahmad Fauzi', role: 'Customer Service Officer', agency: 'Polri - Manyar', status: 'Aktif' },
    { name: 'Sdr. Rina Sari', role: 'Supervisor Pelayanan', agency: 'Bapenda Jatim', status: 'Aktif' },
    { name: 'Bripda Andi Pratama', role: 'Petugas Verifikator', agency: 'Polri STNK', status: 'Aktif' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manajemen Pengguna & Operator Tripartit"
      subtitle="Daftar personil aktif dan hak akses operasional Samsat"
      icon={<Users className="w-5 h-5 text-blue-600" />}
      size="lg"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="space-y-2.5">
        {users.map((u) => (
          <div key={u.name} className="p-3 rounded-2xl bg-white border border-blue-100/80 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={u.name} size="sm" isOnline={true} />
              <div>
                <p className="font-bold text-xs text-zinc-900">{u.name}</p>
                <p className="text-[10px] text-zinc-500 font-medium">{u.agency}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-blue-50 text-blue-800 border border-blue-200/80">
                {u.role}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" title="Aktif" />
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
