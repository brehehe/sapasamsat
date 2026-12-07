import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import {
  Calendar,
  Clock,
  Building2,
  MapPin,
  CheckCircle2,
  FileText,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';

interface OfficeItem {
  id: string;
  code: string;
  name: string;
  region_name: string;
  address: string;
  timezone: string;
  organizations: string[];
}

interface ChannelItem {
  name: string;
  hours: string;
  services: string;
  status: string;
}

interface StandardItem {
  title: string;
  duration: string;
  agency: string;
  requirements: string[];
}

interface ServiceScheduleProps {
  offices: OfficeItem[];
  channels: ChannelItem[];
  serviceStandards: StandardItem[];
}

export default function ServiceScheduleIndex({
  offices,
  channels,
  serviceStandards,
}: ServiceScheduleProps) {
  const [searchOffice, setSearchOffice] = useState('');

  const filteredOffices = offices.filter(
    (office) =>
      office.name.toLowerCase().includes(searchOffice.toLowerCase()) ||
      office.code.toLowerCase().includes(searchOffice.toLowerCase()) ||
      office.address.toLowerCase().includes(searchOffice.toLowerCase())
  );

  return (
    <AppShellLayout title="Jadwal & Info Layanan">
      <Head title="Jadwal & Info Layanan Samsat - SAPA Samsat Jatim" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#003875] to-[#005AA3] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300 mb-1">
              Informasi Operasional &amp; Standar Pelayanan Publik
            </p>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Calendar className="w-6 h-6 text-cyan-300" />
              <span>Jadwal Layanan &amp; Persyaratan Samsat Jawa Timur</span>
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-3xl">
              Panduan resmi jam operasional loket Samsat Induk, Drive Thru, Samsat Keliling, standar waktu penyelesaian, serta daftar kantor Samsat terintegrasi.
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-white/10 border border-white/20 text-xs font-bold shrink-0 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-300" />
            <span className="tabular-nums">Zona Waktu: WIB (Asia/Jakarta)</span>
          </div>
        </div>

        {/* 1. Jam Operasional Kanal Layanan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {channels.map((ch) => (
            <div
              key={ch.name}
              className="bg-white rounded-2xl p-5 border border-blue-100/90 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-black text-[#002244]">{ch.name}</h2>
                  <p className="text-xs font-mono font-bold text-[#0074CC] mt-1 tabular-nums">
                    {ch.hours}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  {ch.status}
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed border-t border-zinc-100 pt-2.5">
                <span className="font-bold text-zinc-800">Cakupan Layanan: </span>
                {ch.services}
              </p>
            </div>
          ))}
        </div>

        {/* 2. Standar Waktu & Persyaratan Layanan */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-[#002244] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0074CC]" />
                <span>Standar Waktu &amp; Persyaratan Dokumen Utama</span>
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Acuan bagi petugas CSO dan wajib pajak sebelum memproses transaksi di loket.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {serviceStandards.map((std) => (
              <div
                key={std.title}
                className="rounded-2xl p-4 bg-[#F8FBFF] border border-blue-100/80 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-[#0074CC]">{std.agency}</span>
                    <span className="text-emerald-700 font-mono tabular-nums">{std.duration}</span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-[#002244] leading-snug">
                    {std.title}
                  </h3>
                  <ul className="space-y-1.5 pt-1">
                    {std.requirements.map((req) => (
                      <li key={req} className="flex items-start gap-1.5 text-[11px] text-zinc-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Daftar Kantor Samsat Aktif */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-[#002244] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0074CC]" />
                <span>Direktori Kantor Bersama Samsat ({filteredOffices.length})</span>
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Daftar kantor operasional resmi yang terhubung dengan sistem SAPA Samsat Jawa Timur.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchOffice}
                onChange={(e) => setSearchOffice(e.target.value)}
                placeholder="Cari kantor atau kode..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0074CC]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200/80 text-zinc-500 font-bold uppercase text-[10.5px] bg-zinc-50/80">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Nama Kantor Samsat</th>
                  <th className="py-3 px-4">Wilayah</th>
                  <th className="py-3 px-4">Alamat</th>
                  <th className="py-3 px-4">Instansi Pembina</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredOffices.map((office) => (
                  <tr key={office.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-black text-[#0074CC]">
                      {office.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#002244]">
                      {office.name}
                    </td>
                    <td className="py-3 px-4 text-zinc-600">
                      {office.region_name}
                    </td>
                    <td className="py-3 px-4 text-zinc-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>{office.address}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-zinc-700 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{office.organizations.length > 0 ? office.organizations.join(' • ') : 'POLRI • BAPENDA • JASA RAHARJA'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
