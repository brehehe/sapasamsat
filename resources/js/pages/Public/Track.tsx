import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Search,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  Star,
  FileText,
  MapPin,
  Calendar,
  Lock,
} from 'lucide-react';
import { Button, Input, Badge, Card } from '@/components/ui';
import { ToastAlert } from '@/components/feedback/ToastAlert';

interface TimelineItem {
  stage: string;
  time: string;
  description: string;
  is_done: boolean;
}

interface TicketData {
  public_number: string;
  title: string;
  category_name: string;
  office_name: string;
  status: string;
  priority: string;
  complainant_name: string;
  created_at: string;
  timeline: TimelineItem[];
  survey_token?: string | null;
  is_resolved: boolean;
}

interface TrackProps {
  ticket?: TicketData | null;
  errorMessage?: string | null;
  searchedNumber?: string;
  searchedPhone?: string;
}

export default function Track({
  ticket,
  errorMessage,
  searchedNumber = '',
  searchedPhone = '',
}: TrackProps) {
  const [ticketNumber, setTicketNumber] = useState(searchedNumber);
  const [phoneLast4, setPhoneLast4] = useState(searchedPhone);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketNumber.trim()) return;

    setIsLoading(true);
    router.get(
      '/public/track',
      {
        ticket_number: ticketNumber.trim(),
        phone_last4: phoneLast4.trim(),
      },
      {
        preserveState: true,
        onFinish: () => setIsLoading(false),
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#EBF2FA] text-zinc-900 font-sans antialiased flex flex-col justify-between">
      <Head title="Cek Status Aduan Publik - SAPA Samsat Jawa Timur" />

      {/* Header Publik */}
      <header className="bg-gradient-to-r from-[#002244] via-[#003875] to-[#004B87] text-white shadow-md border-b border-blue-900/40">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/mockup/logos/logo_sapa_samsat_hd.png"
              alt="SAPA Samsat"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/public/faq"
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
              <span>Pusat Bantuan FAQ</span>
            </Link>
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-xl text-xs font-black bg-white text-[#002244] hover:bg-blue-50 transition-colors shadow-xs"
            >
              Login Petugas
            </Link>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Banner Title */}
        <div className="text-center space-y-1.5 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-900 border border-blue-200">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
            <span>Portal Resmi Pelacakan Aduan Masyarakat</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#002244] tracking-tight">
            Pantau Progres Aduan & Layanan Samsat
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-xl mx-auto leading-relaxed">
            Ketahui tindak lanjut penyelesaian aduan Anda secara transparan dan real-time oleh tim terpadu Bapenda, Polri, dan Jasa Raharja.
          </p>
        </div>

        {/* Card Formulir Pencarian */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-blue-100/90 max-w-2xl mx-auto">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-black text-zinc-800 flex items-center justify-between">
                <span>Nomor Tiket Aduan</span>
                <span className="text-[10px] text-zinc-400 font-normal">Contoh: ADN-2026-014572</span>
              </label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Masukkan nomor tiket lengkap..."
                  value={ticketNumber}
                  onChange={(e) => setTicketNumber(e.target.value)}
                  className="pl-9 font-bold uppercase tracking-wider"
                  required
                />
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-zinc-800 flex items-center justify-between">
                <span>4 Digit Terakhir No. Handphone (Verifikasi Keamanan)</span>
                <span className="text-[10px] text-zinc-400 font-normal">Opsional</span>
              </label>
              <div className="relative">
                <Input
                  type="text"
                  maxLength={4}
                  placeholder="Contoh: 7890"
                  value={phoneLast4}
                  onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ''))}
                  className="pl-9 font-bold"
                />
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <p className="text-[10px] text-zinc-400 leading-snug">
                * Digunakan untuk memastikan kerahasiaan data pelapor dan mencegah penyalahgunaan informasi.
              </p>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full justify-center"
              isLoading={isLoading}
              leftIcon={<Search className="w-4 h-4" />}
            >
              Lacak Status Aduan Sekarang
            </Button>
          </form>
        </div>

        {/* Error / Not Found Alert */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3 shadow-2xs"
          >
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Informasi Pelacakan</p>
              <p className="text-amber-800 leading-relaxed">{errorMessage}</p>
            </div>
          </motion.div>
        )}

        {/* Detail Hasil Pencarian Tiket */}
        {ticket && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-blue-100/90 space-y-6"
          >
            {/* Header Tiket */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-900 border border-blue-200">
                    {ticket.category_name}
                  </span>
                  <span className="text-[11px] text-zinc-400 font-medium">
                    {ticket.created_at}
                  </span>
                </div>
                <h2 className="text-lg font-black text-zinc-900">
                  #{ticket.public_number}: {ticket.title}
                </h2>
                <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{ticket.office_name}</span>
                  <span className="text-zinc-300">•</span>
                  <span>Pelapor: {ticket.complainant_name}</span>
                </p>
              </div>

              <div className="self-start sm:self-center">
                <Badge
                  variant={
                    ticket.status === 'RESOLVED' || ticket.status === 'CLOSED'
                      ? 'success'
                      : ticket.status === 'IN_PROGRESS'
                      ? 'warning'
                      : 'info'
                  }
                  size="md"
                >
                  {ticket.status === 'RESOLVED'
                    ? 'SOLUSI DIAJUKAN'
                    : ticket.status === 'CLOSED'
                    ? 'SELESAI RESMI'
                    : ticket.status === 'IN_PROGRESS'
                    ? 'SEDANG DIPROSES'
                    : ticket.status}
                </Badge>
              </div>
            </div>

            {/* Banner Undangan Survei jika sudah selesai */}
            {ticket.is_resolved && ticket.survey_token && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Star className="w-5 h-5 fill-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-emerald-950">
                      Aduan Anda Telah Selesai Ditangani
                    </h3>
                    <p className="text-[11px] text-emerald-800 leading-snug">
                      Bantu kami meningkatkan kualitas layanan dengan mengisi Survei Kepuasan Masyarakat (IKM).
                    </p>
                  </div>
                </div>

                <Link
                  href={`/public/surveys/${ticket.survey_token}`}
                  className="px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>Beri Nilai Kepuasan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Timeline Progres Penanganan */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">
                Tahapan Kronologi & Penanganan
              </h3>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-blue-100">
                {ticket.timeline.map((step, idx) => (
                  <div key={idx} className="relative group">
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        step.is_done
                          ? 'bg-blue-600 border-white text-white shadow-xs'
                          : 'bg-white border-zinc-300 text-zinc-400'
                      }`}
                    >
                      {step.is_done ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                      )}
                    </div>

                    <div className="bg-zinc-50/70 p-3.5 rounded-2xl border border-zinc-100">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="font-bold text-xs text-zinc-900">{step.stage}</h4>
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          {step.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer Publik */}
      <footer className="bg-white border-t border-zinc-200/80 py-4 text-center text-xs text-zinc-500">
        <p className="font-semibold text-zinc-700">
          SAPA Samsat Terpadu • Ditlantas Polda Jatim • Bapenda Jatim • PT Jasa Raharja
        </p>
        <p className="text-[10px] text-zinc-400 mt-0.5">
          Pelayanan Cepat, Solusi Transparan, & Perlindungan Data Terverifikasi
        </p>
      </footer>

      <ToastAlert />
    </div>
  );
}
