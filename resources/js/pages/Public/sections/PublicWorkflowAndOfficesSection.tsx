import React from 'react';
import { Link } from '@inertiajs/react';
import {
  Clock,
  MapPin,
  CheckCircle2,
  Building2,
  FileCheck,
  Send,
  ShieldCheck,
  ClipboardCheck,
} from 'lucide-react';

interface OfficeItem {
  id: string;
  code: string;
  name: string;
  address?: string | null;
}

interface PublicWorkflowAndOfficesSectionProps {
  offices: OfficeItem[];
}

export function PublicWorkflowAndOfficesSection({
  offices,
}: PublicWorkflowAndOfficesSectionProps) {
  const steps = [
    {
      step: '01',
      title: 'Kirim Pengaduan Online',
      desc: 'Isi formulir aduan mandiri beserta nomor polisi dan kantor Samsat terkait. Anda langsung memperoleh Nomor Tiket unik.',
      icon: Send,
    },
    {
      step: '02',
      title: 'Verifikasi & Disposisi Tripartit',
      desc: 'Petugas CSO memverifikasi laporan dan mendisposisikan tugas teknis ke PIC Polri, Bapenda, atau Jasa Raharja.',
      icon: FileCheck,
    },
    {
      step: '03',
      title: 'Pemantauan Batas Waktu SLA',
      desc: 'Setiap tiket memiliki timer jam kerja resmi (WIB). Sistem mengirim peringatan eskalasi otomatis bila mendekati batas SLA.',
      icon: Clock,
    },
    {
      step: '04',
      title: 'Penyelesaian & Survei IKM',
      desc: 'Solusi resmi disampaikan ke pelapor beserta tautan Survei Kepuasan Masyarakat untuk evaluasi mutu layanan.',
      icon: ClipboardCheck,
    },
  ];

  return (
    <section className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
      {/* 1. Alur Penanganan Aduan 4 Langkah */}
      <div id="alur" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#0074CC] block mb-1">
              Mekanisme Transparan
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#002244] tracking-tight">
              Alur Penanganan Aduan SAPA Samsat
            </h2>
          </div>
          <Link
            href="/public/tickets/create"
            className="text-xs font-bold text-[#0074CC] hover:underline"
          >
            Mulai Ajukan Pengaduan →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-9 h-9 rounded-xl bg-[#001D4A] text-white font-mono font-black text-xs flex items-center justify-center">
                      {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#0074CC]" />
                  </div>
                  <h3 className="text-sm font-black text-[#002244] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Jadwal Operasional & Jaringan Kantor Samsat */}
      <div id="kantor" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Jadwal Layanan Resmi */}
        <div className="lg:col-span-4 bg-gradient-to-br from-[#001D4A] to-[#003875] text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-300" />
              <h3 className="text-base font-black">Jam Layanan Loket & Pengaduan</h3>
            </div>
            <p className="text-xs text-blue-100/90 leading-relaxed">
              Perhitungan SLA penanganan aduan mengikuti jam kerja resmi Waktu Indonesia Barat (WIB) di luar hari libur nasional.
            </p>

            <div className="space-y-2.5 text-xs pt-1">
              <div className="flex items-center justify-between py-2 border-b border-white/15">
                <span className="text-blue-100">Senin - Kamis</span>
                <span className="font-mono font-black text-amber-300 tabular-nums">08.00 - 15.00 WIB</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/15">
                <span className="text-blue-100">Jumat</span>
                <span className="font-mono font-black text-amber-300 tabular-nums">08.00 - 14.30 WIB</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/15">
                <span className="text-blue-100">Sabtu (Loket Terbatas)</span>
                <span className="font-mono font-black text-amber-300 tabular-nums">08.00 - 12.00 WIB</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-blue-100">Portal Pengaduan Online</span>
                <span className="font-black text-emerald-300">24 Jam / 7 Hari</span>
              </div>
            </div>
          </div>

          <div className="mt-5 p-3 rounded-2xl bg-white/10 border border-white/15 text-[11px] text-blue-100 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>
              Kerahasiaan NIK dan nomor telepon pelapor dilindungi dengan enkripsi & masking sesuai UU PDP No. 27 Tahun 2022.
            </span>
          </div>
        </div>

        {/* Daftar Kantor Samsat Terintegrasi */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-5 sm:p-6 border border-blue-100/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h3 className="text-base font-black text-[#002244] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0074CC]" />
                <span>Kantor Bersama Samsat Terintegrasi</span>
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Unit layanan Samsat di Jawa Timur yang telah terhubung langsung dengan sistem SAPA Samsat.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {offices.map((office) => (
              <div
                key={office.id}
                className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-blue-100/80 flex items-start justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-black text-[#0074CC]">
                      {office.code}
                    </span>
                    <span className="text-zinc-300">•</span>
                    <span className="text-xs font-bold text-[#002244]">{office.name}</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 flex items-start gap-1 leading-snug">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                    <span>{office.address || 'Jawa Timur'}</span>
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
