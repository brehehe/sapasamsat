import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
  Search,
  LogIn,
  LayoutDashboard,
  Phone,
  Mail,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { PublicHeroSection } from './sections/PublicHeroSection';
import { PublicServicesSection } from './sections/PublicServicesSection';
import { PublicWorkflowAndOfficesSection } from './sections/PublicWorkflowAndOfficesSection';
import { ToastAlert } from '@/components/feedback/ToastAlert';

interface WelcomeProps {
  isAuthenticated: boolean;
  stats: {
    total_tickets: number;
    resolved_tickets: number;
    compliance_rate: number;
    ikm_score: number;
    active_offices: number;
  };
  offices: Array<{
    id: string;
    code: string;
    name: string;
    address?: string | null;
  }>;
  categories: Array<{
    id: string;
    code: string;
    name: string;
  }>;
}

export default function Welcome({
  isAuthenticated,
  stats,
  offices,
  categories,
}: WelcomeProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#EBF2FA] text-zinc-900 font-sans antialiased flex flex-col justify-between">
      <Head title="Selamat Datang di Website Resmi SAPA Samsat Jawa Timur" />

      {/* Header Navigasi Publik Resmi */}
      <header className="sticky top-0 z-40 bg-[#001D4A]/95 backdrop-blur-md text-white border-b border-blue-900/60 shadow-sm">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/mockup/logos/logo_sapa_samsat_hd.png"
              alt="SAPA Samsat Jawa Timur"
              className="h-10 w-auto object-contain"
            />
            <div className="hidden sm:block leading-tight">
              <span className="text-sm font-black tracking-tight text-white block">
                SAPA <span className="text-amber-300">SAMSAT</span>
              </span>
              <span className="text-[10px] text-blue-200 font-medium block">
                Layanan Pengaduan Terpadu Jawa Timur
              </span>
            </div>
          </Link>

          {/* Menu Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-5 text-xs font-bold text-blue-100">
            <a href="#layanan" className="hover:text-white transition-colors">
              Layanan Publik
            </a>
            <a href="#alur" className="hover:text-white transition-colors">
              Alur Aduan
            </a>
            <a href="#kantor" className="hover:text-white transition-colors">
              Kantor & Jadwal
            </a>
            <Link href="/public/faq" className="hover:text-white transition-colors">
              FAQ & Survei IKM
            </Link>
          </nav>

          {/* Tombol Aksi Header */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link
              href="/public/track"
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center gap-1.5 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-cyan-300" />
              <span>Cek Status</span>
            </Link>

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="px-3.5 py-2 rounded-xl text-xs font-black bg-[#0074CC] hover:bg-blue-600 text-white flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Masuk Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-xl text-xs font-black bg-[#0074CC] hover:bg-blue-600 text-white flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login Petugas</span>
              </Link>
            )}
          </div>

          {/* Tombol Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-label={mobileNavOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Drawer Navigasi Mobile */}
        {mobileNavOpen && (
          <div className="md:hidden px-4 pb-4 pt-2 border-t border-blue-900/60 bg-[#001D4A] space-y-2 text-xs font-bold">
            <a
              href="#layanan"
              onClick={() => setMobileNavOpen(false)}
              className="block px-3 py-2 rounded-xl hover:bg-white/10 text-blue-100"
            >
              Layanan Publik
            </a>
            <a
              href="#alur"
              onClick={() => setMobileNavOpen(false)}
              className="block px-3 py-2 rounded-xl hover:bg-white/10 text-blue-100"
            >
              Alur Aduan
            </a>
            <a
              href="#kantor"
              onClick={() => setMobileNavOpen(false)}
              className="block px-3 py-2 rounded-xl hover:bg-white/10 text-blue-100"
            >
              Kantor & Jadwal
            </a>
            <Link
              href="/public/track"
              className="block px-3 py-2 rounded-xl bg-white/10 text-white"
            >
              Cek Status Aduan
            </Link>
            <Link
              href={isAuthenticated ? '/dashboard' : '/login'}
              className="block px-3 py-2 rounded-xl bg-[#0074CC] text-white text-center"
            >
              {isAuthenticated ? 'Masuk Dashboard' : 'Login Petugas'}
            </Link>
          </div>
        )}
      </header>

      {/* Konten Utama Portal Publik */}
      <main className="flex-1">
        <PublicHeroSection stats={stats} />
        <PublicServicesSection categories={categories} />
        <PublicWorkflowAndOfficesSection offices={offices} />
      </main>

      {/* Footer Resmi SAPA Samsat */}
      <footer className="bg-[#001D4A] text-blue-100 border-t border-blue-900/60">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2">
            <span className="text-sm font-black text-white block">
              SAPA Samsat Jawa Timur
            </span>
            <p className="text-blue-200/90 leading-relaxed">
              Portal resmi layanan pengaduan, konsultasi, dan aspirasi masyarakat bersama Tim Pembina Samsat Provinsi Jawa Timur (Ditlantas Polda Jatim, Bapenda Jatim, dan PT Jasa Raharja).
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-cyan-300 block">
              Tautan Layanan Mandiri
            </span>
            <ul className="space-y-1.5">
              <li>
                <Link href="/public/tickets/create" className="hover:text-white transition-colors">
                  • Buat Pengaduan Mandiri
                </Link>
              </li>
              <li>
                <Link href="/public/track" className="hover:text-white transition-colors">
                  • Lacak Status Tiket Pengaduan
                </Link>
              </li>
              <li>
                <Link href="/public/faq" className="hover:text-white transition-colors">
                  • Pusat Bantuan SOP & Survei IKM
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-cyan-300 block">
              Kontak Sekretariat Bersama
            </span>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Jl. Manyar Kertoarjo No. 1, Surabaya, Jawa Timur</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Call Center: (031) 594-7890 (Jam Kerja WIB)</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>sapa@samsat.jatimprov.go.id</span>
            </p>
          </div>
        </div>
        <div className="border-t border-blue-900/60 py-3.5 text-center text-[11px] text-blue-300/80">
          © 2026 SAPA Samsat Jawa Timur • Ditlantas Polda Jatim, Bapenda Prov. Jatim & PT Jasa Raharja
        </div>
      </footer>

      <ToastAlert />
    </div>
  );
}
