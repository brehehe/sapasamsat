import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Search,
  FileEdit,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui';

interface PublicHeroSectionProps {
  stats: {
    total_tickets: number;
    resolved_tickets: number;
    compliance_rate: number;
    ikm_score: number;
    active_offices: number;
  };
}

export function PublicHeroSection({ stats }: PublicHeroSectionProps) {
  const [ticketNumber, setTicketNumber] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketNumber.trim()) return;

    router.get('/public/track', {
      ticket_number: ticketNumber.trim(),
      phone_last4: phoneLast4.trim(),
    });
  };

  return (
    <section className="relative bg-gradient-to-br from-[#001D4A] via-[#003875] to-[#005AA3] text-white overflow-hidden">
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_top_right,_#38BDF8,_transparent_55%)]" />

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Kolom Kiri: Sambutan Resmi & Lacak Cepat */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              Portal Resmi Layanan Pengaduan &amp; Aspirasi • Jawa Timur
            </p>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                Selamat Datang di Website Resmi{' '}
                <span className="text-amber-300">SAPA Samsat</span> Jawa Timur
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl leading-relaxed">
                Sistem Aplikasi Pengaduan dan Aspirasi Samsat Terpadu. Sampaikan kendala layanan pajak kendaraan bermotor (PKB), pengesahan STNK, BBN-KB, maupun SWDKLLJ secara cepat, transparan, dan terukur batas waktu SLA.
              </p>
            </div>

            {/* Tombol Aksi Utama */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/public/tickets/create"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#001D4A] font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all duration-150"
              >
                <FileEdit className="w-4 h-4" />
                <span>Buat Pengaduan Mandiri</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/public/faq"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm transition-all duration-150"
              >
                <BookOpen className="w-4 h-4 text-cyan-300" />
                <span>Panduan SOP &amp; Survei IKM</span>
              </Link>
            </div>

            {/* Widget Lacak Tiket Cepat */}
            <div className="bg-white/98 text-zinc-900 rounded-3xl p-4 sm:p-5 shadow-2xl border border-blue-100/90 max-w-2xl">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs sm:text-sm font-black text-[#002244] flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#0074CC]" />
                  <span>Lacak Status Aduan Secara Real-Time</span>
                </h2>
                <span className="text-[11px] font-medium text-zinc-500">
                  Verifikasi nomor tiket &amp; 4 digit HP
                </span>
              </div>

              <form onSubmit={handleQuickTrack} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-6">
                  <label htmlFor="quick-ticket-number" className="sr-only">
                    Nomor Tiket Aduan
                  </label>
                  <input
                    id="quick-ticket-number"
                    type="text"
                    required
                    value={ticketNumber}
                    onChange={(e) => setTicketNumber(e.target.value.toUpperCase())}
                    placeholder="Nomor Tiket (cth: ADN-2026-000001)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F0F6FD] border border-blue-100 text-xs font-mono font-bold text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0074CC]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="quick-phone-last4" className="sr-only">
                    4 Digit Terakhir HP
                  </label>
                  <input
                    id="quick-phone-last4"
                    type="text"
                    maxLength={4}
                    value={phoneLast4}
                    onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 Digit HP"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F0F6FD] border border-blue-100 text-xs font-mono font-bold text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0074CC]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full justify-center h-full py-2.5 rounded-xl text-xs font-black"
                  >
                    Lacak Tiket
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Kolom Kanan: Ilustrasi 3 Petugas Pembina & Metrik Transparansi */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-3"
          >
            <div className="relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-[#002B5C]">
              <img
                src="/mockup/branding/login-illustration.png"
                alt="Petugas Terpadu Samsat Jawa Timur: Polri, Bapenda, dan Jasa Raharja"
                className="w-full h-56 sm:h-64 lg:h-72 object-cover object-center"
              />
              <div className="p-3.5 bg-[#001D4A]/95 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <img src="/mockup/logos/logo_polisi_lalu_lintas_polda_jatim_hd.png" alt="Polri" className="h-6 w-auto object-contain" />
                  <img src="/mockup/logos/logo_pemprov_jawa_timur_hd.png" alt="Pemprov Jatim" className="h-6 w-auto object-contain" />
                  <img src="/mockup/logos/logo_jasa_raharja_hd.png" alt="Jasa Raharja" className="h-6 w-auto object-contain" />
                </div>
                <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider">
                  Sinergi 3 Instansi
                </span>
              </div>
            </div>

            {/* Ringkasan Statistik Transparansi Publik */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 text-center">
                <span className="text-lg sm:text-xl font-black text-white tabular-nums block">
                  {stats.compliance_rate}%
                </span>
                <span className="text-[10px] text-blue-100 font-semibold block">Kepatuhan SLA</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 text-center">
                <span className="text-lg sm:text-xl font-black text-amber-300 tabular-nums block">
                  {stats.ikm_score}
                </span>
                <span className="text-[10px] text-blue-100 font-semibold block">Indeks IKM (Mutu A)</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 text-center">
                <span className="text-lg sm:text-xl font-black text-cyan-300 tabular-nums block">
                  {stats.active_offices}
                </span>
                <span className="text-[10px] text-blue-100 font-semibold block">Kantor Terhubung</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
