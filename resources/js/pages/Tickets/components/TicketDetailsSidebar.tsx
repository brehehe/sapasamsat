import React from 'react';
import { User, Car, Building2 } from 'lucide-react';

interface TicketDetailsSidebarProps {
  complainant?: {
    name: string;
    phone: string;
    nik?: string;
    address?: string;
  };
  vehicle_plate_number?: string;
  vehicle_owner_name?: string;
  service_type: string;
  office_name?: string;
  channel: string;
  creator_name?: string;
}

export function TicketDetailsSidebar({
  complainant,
  vehicle_plate_number,
  vehicle_owner_name,
  service_type,
  office_name,
  channel,
  creator_name,
}: TicketDetailsSidebarProps) {
  return (
    <div className="space-y-6">
      {/* Card Pelapor */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-100 text-xs font-bold uppercase tracking-wider text-zinc-500">
          <User className="w-4 h-4 text-blue-700" />
          <span>Data Pelapor</span>
        </div>
        <div className="space-y-1.5 text-xs">
          <div>
            <span className="text-zinc-400 block text-[11px]">Nama Warga</span>
            <span className="font-bold text-zinc-900">{complainant?.name ?? 'Anonim'}</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[11px]">Nomor Kontak / WA</span>
            <span className="font-semibold text-blue-800">{complainant?.phone ?? '-'}</span>
          </div>
          {complainant?.nik && (
            <div>
              <span className="text-zinc-400 block text-[11px]">NIK KTP</span>
              <span className="font-mono text-zinc-700">{complainant.nik}</span>
            </div>
          )}
          {complainant?.address && (
            <div>
              <span className="text-zinc-400 block text-[11px]">Alamat</span>
              <span className="text-zinc-700">{complainant.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Kendaraan */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-100 text-xs font-bold uppercase tracking-wider text-zinc-500">
          <Car className="w-4 h-4 text-blue-700" />
          <span>Objek Kendaraan</span>
        </div>
        <div className="space-y-1.5 text-xs">
          <div>
            <span className="text-zinc-400 block text-[11px]">Nomor Polisi</span>
            <span className="font-mono font-bold text-base text-zinc-900 uppercase">
              {vehicle_plate_number ?? 'TIDAK DICANTUMKAN'}
            </span>
          </div>
          {vehicle_owner_name && (
            <div>
              <span className="text-zinc-400 block text-[11px]">Nama di STNK</span>
              <span className="font-medium text-zinc-800">{vehicle_owner_name}</span>
            </div>
          )}
          <div>
            <span className="text-zinc-400 block text-[11px]">Jenis Layanan</span>
            <span className="font-bold uppercase text-blue-800">{service_type}</span>
          </div>
        </div>
      </div>

      {/* Card Kantor & Petugas */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-100 text-xs font-bold uppercase tracking-wider text-zinc-500">
          <Building2 className="w-4 h-4 text-blue-700" />
          <span>Unit Penyelenggara</span>
        </div>
        <div className="space-y-1.5 text-xs">
          <div>
            <span className="text-zinc-400 block text-[11px]">Kantor Samsat</span>
            <span className="font-semibold text-zinc-900">{office_name ?? '-'}</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[11px]">Saluran Masuk</span>
            <span className="font-medium text-zinc-800 uppercase">{channel}</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[11px]">Petugas Pencatat</span>
            <span className="text-zinc-700">{creator_name ?? 'Sistem'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
