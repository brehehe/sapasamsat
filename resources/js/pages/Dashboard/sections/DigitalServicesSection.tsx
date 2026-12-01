import React from 'react';
import { Laptop, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from '@inertiajs/react';

export function DigitalServicesSection() {
  return (
    <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-blue-100/90 hover:shadow-sm transition-all w-full">
      <div className="flex flex-col lg:flex-row items-center gap-5 lg:gap-6 xl:gap-8">
        {/* SISI KIRI: GAMBAR DEVICE MOCKUP */}
        <div className="w-full lg:w-4/12 flex items-center justify-center">
          <div className="w-full rounded-xl overflow-hidden border border-blue-100/80 bg-gradient-to-br from-[#F5F9FF] to-[#EBF3FE] p-3 sm:p-4 flex items-center justify-center shadow-2xs">
            <img
              src="/mockup/branding/device-mockup-samsat.png"
              alt="Aplikasi Layanan Samsat Digital: Laptop dan Smartphone"
              className="w-full max-w-[260px] h-auto object-contain drop-shadow-md hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>

        {/* SISI KANAN: TEKS, FITUR CHECKLIST, & CTA BUTTON */}
        <div className="w-full lg:w-8/12 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-800 text-[10px] font-bold uppercase tracking-wider mb-1.5">
              <Laptop className="w-3.5 h-3.5 text-blue-700" />
              <span>Portal Terpadu Samsat Jawa Timur</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#002244] tracking-tight mb-1.5">
              Layanan Samsat Digital Jawa Timur
            </h3>
            <p className="text-xs text-zinc-600 leading-relaxed mb-3 max-w-xl">
              Nikmati kemudahan akses pengaduan, konsultasi PKB, verifikasi berkas regident, dan informasi operasional Samsat terpadu secara real-time langsung dari gawai Anda.
            </p>

            {/* 4 Fitur Utama Grid 2x2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-700 mb-4">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/50 border border-blue-100/60">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-semibold text-zinc-800">Akses layanan kapan saja dan di mana saja</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/50 border border-blue-100/60">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-semibold text-zinc-800">Buat aduan, cek status, dan konsultasi online</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/50 border border-blue-100/60">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-semibold text-zinc-800">Informasi layanan resmi, FAQ, dan survei kepuasan</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/50 border border-blue-100/60">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-semibold text-zinc-800">Terintegrasi langsung dengan data Samsat resmi</span>
              </div>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <Link
              href="/tickets"
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-[#005AA3] via-[#0074CC] to-[#0284C7] hover:from-[#004B87] hover:to-[#0060B2] text-white shadow-xs hover:shadow flex items-center justify-center gap-1.5 transition-all cursor-pointer relative overflow-hidden group"
            >
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
              <span>Akses Layanan Samsat Digital</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/tickets/create"
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl font-semibold text-xs bg-blue-50 hover:bg-blue-100/80 text-blue-900 border border-blue-200/90 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Mulai Pengaduan / Konsultasi</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
