import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Search,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Star,
  Send,
  MessageSquare,
  Sparkles,
  FileEdit,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { ToastAlert } from '@/components/feedback/ToastAlert';

interface FaqItem {
  id: string | number;
  category?: string;
  question: string;
  answer: string;
}

interface FaqSurveiProps {
  faqs: FaqItem[];
  defaultTab?: string;
  isPublic?: boolean;
}

export default function FaqSurvei({ faqs, defaultTab = 'all', isPublic = false }: FaqSurveiProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<string | number | null>(faqs[0]?.id ?? null);

  // Survei state
  const [rating, setRating] = useState<number>(4);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const { data, setData, post, processing, reset } = useForm({
    rating: 4,
    feedback: '',
  });

  const getRatingLabel = (val: number) => {
    switch (val) {
      case 1:
        return '1,0 / 5 (Sangat Tidak Puas)';
      case 2:
        return '2,0 / 5 (Kurang Puas)';
      case 3:
        return '3,0 / 5 (Cukup)';
      case 4:
        return '4,0 / 5 (Puas)';
      case 5:
        return '5,0 / 5 (Sangat Puas)';
      default:
        return `${val},0 / 5`;
    }
  };

  const handleRatingClick = (starValue: number) => {
    setRating(starValue);
    setData('rating', starValue);
  };

  const handleSubmitSurvei = (e: React.FormEvent) => {
    e.preventDefault();
    post(isPublic ? '/public/faq/survey' : '/survei', {
      onSuccess: () => {
        reset('feedback');
      },
    });
  };

  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pageContent = (
    <>
      <Head title="FAQ & Survei - SAPA Samsat Jatim" />

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href={isPublic ? '/' : '/dashboard'}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 bg-white px-3 py-1.5 rounded-xl border border-blue-200/80 shadow-2xs hover:bg-blue-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-blue-700" />
            <span>Kembali ke Beranda</span>
          </Link>
          <span className="text-xs font-semibold text-zinc-500">
            Pusat Edukasi & Evaluasi Layanan
          </span>
        </div>

        {/* ======================================================== */}
        {/* BAGIAN 1: FAQ PERTANYAAN UMUM (Presisi mobile-faq-survei.png) */}
        {/* ======================================================== */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100 shadow-xl space-y-4">
          <div className="flex items-start gap-3.5 pb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white flex items-center justify-center shrink-0 shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-zinc-900">
                FAQ Pertanyaan Umum
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                Temukan jawaban atas pertanyaan yang sering diajukan seputar layanan Samsat.
              </p>
            </div>
          </div>

          {/* Search Input Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Cari pertanyaan, misalnya "pajak tahunan"'
              className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-zinc-200 bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-zinc-900 placeholder-zinc-400"
            />
          </div>

          {/* Accordion List */}
          <div className="space-y-2.5 pt-2">
            {filteredFaqs.map((faq) => {
              const isOpen = expandedFaq === faq.id;

              return (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-blue-100/90 overflow-hidden bg-white shadow-2xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : faq.id)}
                    className={`w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      isOpen ? 'bg-blue-50/70 text-blue-950' : 'hover:bg-zinc-50/80 text-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                        ?
                      </div>
                      <span>{faq.question}</span>
                    </div>
                    <div className="shrink-0 text-blue-700">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 pt-2 bg-blue-50/40 text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-line border-t border-blue-100/60">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* ======================================================== */}
        {/* BAGIAN 2: SURVEI KEPUASAN MASYARAKAT (Presisi Mockup) */}
        {/* ======================================================== */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-amber-100 shadow-xl space-y-4">
          <div className="flex items-start gap-3.5 pb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-zinc-900">
                Survei Kepuasan
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                Bantu kami meningkatkan kualitas layanan dengan memberikan penilaian dan masukan Anda.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitSurvei} className="space-y-4 pt-1">
            {/* Pertanyaan Survei */}
            <div className="text-center py-2 space-y-2.5">
              <h4 className="text-xs sm:text-sm font-bold text-zinc-900">
                Seberapa puas Anda dengan layanan SAPA Samsat?
              </h4>

              {/* 5-Star Interactive Rating */}
              <div className="flex items-center justify-center gap-2 sm:gap-3 py-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const activeStar = (hoverRating ?? rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-1 transition-transform hover:scale-125 cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                          activeStar
                            ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                            : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Rating Label Pill */}
              <div className="inline-block px-4 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-900 font-bold text-xs">
                {getRatingLabel(rating)}
              </div>
            </div>

            {/* Saran Masukan Textarea */}
            <div>
              <div className="relative rounded-2xl border border-zinc-200 bg-zinc-50/50 p-3 focus-within:bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200 transition-all">
                <div className="flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={data.feedback}
                    onChange={(e) => setData('feedback', e.target.value)}
                    placeholder="Tulis saran, masukan, atau pengalaman Anda terhadap layanan SAPA Samsat..."
                    className="w-full text-xs sm:text-sm bg-transparent border-none p-0 focus:outline-none text-zinc-900 placeholder-zinc-400 resize-none"
                  />
                </div>
                <div className="text-right text-[10px] text-zinc-400 font-mono pt-2">
                  {data.feedback.length}/500
                </div>
              </div>
            </div>

            {/* Tombol Kirim Penilaian Oranye (Presisi Mockup) */}
            <div>
              <button
                type="submit"
                disabled={processing}
                className="w-full py-3.5 px-6 rounded-2xl shadow-lg text-sm sm:text-base font-bold text-white bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {processing ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>|</span>
                    <span>Kirim Penilaian</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );

  if (isPublic) {
    return (
      <div className="min-h-screen bg-[#EBF2FA] text-zinc-900 font-sans antialiased flex flex-col justify-between">
        <header className="bg-gradient-to-r from-[#002244] via-[#003875] to-[#004B87] text-white shadow-md border-b border-blue-900/40">
          <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/mockup/logos/logo_sapa_samsat_hd.png"
                alt="SAPA Samsat"
                className="h-10 w-auto object-contain"
              />
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/public/tickets/create"
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
              >
                <FileEdit className="w-3.5 h-3.5 text-amber-300" />
                <span>Buat Aduan</span>
              </Link>
              <Link
                href="/public/track"
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5 text-cyan-300" />
                <span>Cek Status</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:py-8">
          {pageContent}
        </main>

        <footer className="bg-[#001D4A] text-blue-200/90 border-t border-blue-900/60 py-4 text-center text-[11px]">
          © 2026 SAPA Samsat Jawa Timur • Portal Layanan Pengaduan & Informasi Publik
        </footer>

        <ToastAlert />
      </div>
    );
  }

  return (
    <AppShellLayout title="FAQ & Survei Kepuasan">
      {pageContent}
    </AppShellLayout>
  );
}
