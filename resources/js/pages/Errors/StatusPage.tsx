import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
  ShieldAlert,
  AlertCircle,
  Home,
  Search,
  ArrowLeft,
  LifeBuoy,
} from 'lucide-react';
import { Button } from '@/components/ui';

interface StatusPageProps {
  status?: number;
  message?: string;
}

export default function StatusPage({ status = 404, message }: StatusPageProps) {
  const getDetails = () => {
    switch (status) {
      case 403:
        return {
          title: 'Akses Dibatasi (403)',
          badge: 'Wewenang Ditolak',
          description: message || 'Anda tidak memiliki hak akses atau scope wewenang untuk membuka modul atau data ini. Hubungi administrator Samsat bila Anda memerlukan akses.',
          color: 'from-amber-600 to-amber-800',
        };
      case 500:
      case 502:
      case 503:
        return {
          title: 'Kendala Layanan Server (500)',
          badge: 'Gangguan Sistem',
          description: message || 'Terjadi kendala internal pada server pengolahan data SAPA Samsat. Permintaan Anda tercatat dan tim teknis segera melakukan investigasi.',
          color: 'from-rose-600 to-rose-900',
        };
      case 404:
      default:
        return {
          title: 'Halaman Tidak Ditemukan (404)',
          badge: 'Tautan Tidak Tersedia',
          description: message || 'Halaman atau sumber daya yang Anda tuju tidak ditemukan, telah dipindahkan, atau nomor tiket belum terdaftar di sistem.',
          color: 'from-blue-600 to-blue-900',
        };
    }
  };

  const details = getDetails();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F8FC] via-[#EEF4FB] to-[#E3EDF9] flex flex-col justify-between p-4 sm:p-6 text-zinc-800">
      <Head title={`${details.title} - SAPA Samsat`} />

      {/* Header Kecil */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between py-2">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <img
            src="/mockup/logos/logo_sapa_samsat_hd.png"
            alt="SAPA Samsat"
            className="h-10 w-auto object-contain drop-shadow-sm"
          />
        </Link>
        <span className="text-xs font-semibold text-blue-900">
          Sistem Terpadu Samsat Jawa Timur
        </span>
      </div>

      {/* Card Utama */}
      <div className="w-full max-w-lg mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-xl text-center space-y-5 my-auto">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-900 border border-blue-200/60 flex items-center justify-center mx-auto shadow-inner">
          {status === 403 ? (
            <ShieldAlert className="w-8 h-8 text-amber-600" />
          ) : status >= 500 ? (
            <AlertCircle className="w-8 h-8 text-rose-600" />
          ) : (
            <Search className="w-8 h-8 text-blue-700" />
          )}
        </div>

        <div>
          <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-blue-100 text-blue-900">
            {details.badge}
          </span>
          <h1 className="text-2xl font-black text-zinc-900 mt-2 tracking-tight">
            {details.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 mt-2 leading-relaxed">
            {details.description}
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button className="w-full bg-[#001D4A] hover:bg-[#002D62] text-white text-xs h-10 px-5 flex items-center justify-center gap-2">
              <Home className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Button>
          </Link>
          <Link href="/public/track" className="w-full sm:w-auto">
            <Button variant="secondary" className="w-full text-xs h-10 px-4 border-zinc-200 flex items-center justify-center gap-2">
              <Search className="w-4 h-4 text-blue-600" />
              <span>Lacak Tiket Publik</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-zinc-500 py-4">
        © 2026 Tim Pembina Samsat Jawa Timur (Polri • Bapenda • Jasa Raharja). Dilindungi undang-undang.
      </div>
    </div>
  );
}
