import React from 'react';
import { Link } from '@inertiajs/react';

export function QuickActionsSection() {
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 w-full">
      {/* Card 1: Buat Aduan / Konsultasi */}
      <Link
        href="/tickets/create"
        className="group bg-white rounded-2xl p-3 sm:p-3.5 shadow-xs border-2 border-blue-400 hover:border-blue-600 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer h-[105px] sm:h-[115px]"
      >
        <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shrink-0">
          <img
            src="/mockup/icons/buat-aduan.png"
            alt="Buat Aduan / Konsultasi"
            className="w-full h-full object-contain drop-shadow-sm"
          />
        </div>
        <span className="text-xs font-bold text-[#0060B2] group-hover:text-blue-800 transition-colors leading-tight text-center px-1 mt-1.5">
          Buat Aduan / Konsultasi
        </span>
      </Link>

      {/* Card 2: Cek Status Aduan */}
      <Link
        href="/tickets/status"
        className="group bg-white rounded-2xl p-3 sm:p-3.5 shadow-xs border border-blue-100/90 hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer h-[105px] sm:h-[115px]"
      >
        <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shrink-0">
          <img
            src="/mockup/icons/cek-status.png"
            alt="Cek Status Aduan"
            className="w-full h-full object-contain drop-shadow-sm"
          />
        </div>
        <span className="text-xs font-bold text-zinc-900 group-hover:text-emerald-700 transition-colors leading-tight text-center px-1 mt-1.5">
          Cek Status Aduan
        </span>
      </Link>

      {/* Card 3: FAQ Pertanyaan Umum */}
      <Link
        href="/faq-survei"
        className="group bg-white rounded-2xl p-3 sm:p-3.5 shadow-xs border border-blue-100/90 hover:border-purple-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer h-[105px] sm:h-[115px]"
      >
        <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shrink-0">
          <img
            src="/mockup/icons/faq.png"
            alt="FAQ Pertanyaan Umum"
            className="w-full h-full object-contain drop-shadow-sm"
          />
        </div>
        <span className="text-xs font-bold text-zinc-900 group-hover:text-purple-700 transition-colors leading-tight text-center px-1 mt-1.5">
          FAQ Pertanyaan Umum
        </span>
      </Link>

      {/* Card 4: Survei Kepuasan */}
      <Link
        href="/faq-survei"
        className="group bg-white rounded-2xl p-3 sm:p-3.5 shadow-xs border border-blue-100/90 hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer h-[105px] sm:h-[115px]"
      >
        <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shrink-0">
          <img
            src="/mockup/icons/survei-kepuasan.png"
            alt="Survei Kepuasan"
            className="w-full h-full object-contain drop-shadow-sm"
          />
        </div>
        <span className="text-xs font-bold text-zinc-900 group-hover:text-amber-700 transition-colors leading-tight text-center px-1 mt-1.5">
          Survei Kepuasan
        </span>
      </Link>
    </section>
  );
}
