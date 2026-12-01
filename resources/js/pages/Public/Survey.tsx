import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Star,
  CheckCircle2,
  ShieldCheck,
  Send,
  HelpCircle,
  Clock,
  Sparkles,
  Award,
} from 'lucide-react';
import { Button, Textarea } from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface SurveyData {
  token: string;
  is_submitted: boolean;
  submitted_at?: string;
  overall_rating?: number;
  ikm_index?: number;
  feedback?: string;
  ticket_number: string;
  category_name: string;
  office_name: string;
}

interface SurveyProps {
  survey: SurveyData;
}

export default function Survey({ survey }: SurveyProps) {
  const { success, error } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [scores, setScores] = useState({
    speed_score: 5,
    access_score: 5,
    hospitality_score: 5,
    clarity_score: 5,
    quality_score: 5,
  });

  const [feedback, setFeedback] = useState('');

  // Perhitungan IKM Realtime
  const avg =
    (scores.speed_score +
      scores.access_score +
      scores.hospitality_score +
      scores.clarity_score +
      scores.quality_score) /
    5;
  const currentIkm = Math.round((avg / 5) * 100 * 10) / 10;

  const getIkmGrade = (score: number) => {
    if (score >= 88.31) return { grade: 'A (Sangat Baik)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 76.61) return { grade: 'B (Baik)', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    if (score >= 65.0) return { grade: 'C (Kurang Baik)', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { grade: 'D (Tidak Baik)', color: 'text-red-700 bg-red-50 border-red-200' };
  };

  const ikmInfo = getIkmGrade(currentIkm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    router.post(
      `/public/surveys/${survey.token}`,
      {
        ...scores,
        feedback: feedback.trim(),
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          setIsSubmitting(false);
          success('Terima kasih! Penilaian IKM Anda berhasil disimpan.', 'Survei Tersimpan');
        },
        onError: () => {
          setIsSubmitting(false);
          error('Gagal menyimpan penilaian. Mohon periksa kembali form.', 'Gagal Menyimpan');
        },
      }
    );
  };

  const dimensions = [
    {
      key: 'speed_score' as const,
      label: '1. Kecepatan Pelayanan Petugas',
      desc: 'Waktu respons awal, kecepatan loket, dan ketepatan penyelesaian solusi.',
    },
    {
      key: 'access_score' as const,
      label: '2. Kemudahan Akses & Persyaratan',
      desc: 'Kejelasan alur informasi, akses loket/kanal digital, dan transparansi syarat.',
    },
    {
      key: 'hospitality_score' as const,
      label: '3. Keramahan & Kesopanan Petugas',
      desc: 'Sikap sopan, komunikatif, dan kesigapan petugas dalam melayani wajib pajak.',
    },
    {
      key: 'clarity_score' as const,
      label: '4. Kejelasan Informasi Solusi',
      desc: 'Petunjuk yang diberikan lugas, mudah dimengerti, dan membantu mengatasi kendala.',
    },
    {
      key: 'quality_score' as const,
      label: '5. Kualitas & Ketuntasan Penyelesaian',
      desc: 'Solusi yang diberikan tuntas dan memberikan kepuasan bagi masyarakat.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#EBF2FA] text-zinc-900 font-sans antialiased flex flex-col justify-between">
      <Head title="Survei Kepuasan Masyarakat (IKM) - SAPA Samsat" />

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

          <Link
            href={`/public/track?ticket_number=${survey.ticket_number}`}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
          >
            <span>Kembali ke Pelacakan Tiket</span>
          </Link>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Banner Title */}
        <div className="text-center space-y-1.5 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-900 border border-blue-200">
            <Award className="w-3.5 h-3.5 text-blue-700" />
            <span>Survei Kepuasan Masyarakat (IKM) Resmi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#002244] tracking-tight">
            Penilaian Pelayanan Samsat Jawa Timur
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-xl mx-auto leading-relaxed">
            Standar pengukuran mutu pelayanan sesuai Permenpan RB No. 14 Tahun 2017 untuk mewujudkan pelayanan samsat yang transparan dan akuntabel.
          </p>
        </div>

        {/* Info Tiket Terkait */}
        <div className="bg-white rounded-2xl p-4 border border-blue-100/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Referensi Tiket Aduan
            </span>
            <p className="font-black text-sm text-[#002244] mt-0.5">
              #{survey.ticket_number}
            </p>
            <p className="text-zinc-500">{survey.category_name} • {survey.office_name}</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tiket Selesai</span>
            </span>
          </div>
        </div>

        {/* Jika Survei Sudah Dikirim Sebelumnya */}
        {survey.is_submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 sm:p-8 text-center space-y-4 border border-emerald-200 shadow-sm"
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-black text-zinc-900">
                Terima Kasih Atas Penilaian Anda!
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-md mx-auto leading-relaxed">
                Penilaian Anda telah tercatat pada pangkalan data Indeks Kepuasan Masyarakat (IKM) Samsat Jawa Timur.
              </p>
            </div>

            <div className="inline-block p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 text-center max-w-xs w-full">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                Skor Indeks IKM
              </span>
              <span className="text-2xl font-black text-blue-900 mt-0.5 block">
                {survey.ikm_index || 95.2} / 100
              </span>
              <span className="text-xs font-bold text-emerald-700 mt-0.5 block">
                Mutu: Sangat Baik (A)
              </span>
              {survey.feedback && (
                <p className="text-xs text-zinc-500 italic mt-2 border-t border-zinc-200 pt-2">
                  "{survey.feedback}"
                </p>
              )}
            </div>

            <div className="pt-2">
              <Link
                href="/public/track"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-[#002244] hover:bg-blue-950 text-white transition-colors"
              >
                <span>Cek Aduan Lainnya</span>
              </Link>
            </div>
          </motion.div>
        ) : (
          /* Formulir Pengisian Survei 5 Dimensi */
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-blue-100/90 space-y-6">
            <div className="space-y-5">
              {dimensions.map((dim) => {
                const currentScore = scores[dim.key];

                return (
                  <div
                    key={dim.key}
                    className="p-4 rounded-2xl bg-zinc-50/70 border border-zinc-200/70 hover:border-blue-200 transition-colors space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div>
                        <h3 className="font-black text-xs sm:text-sm text-zinc-900">
                          {dim.label}
                        </h3>
                        <p className="text-[11px] text-zinc-500 leading-snug">
                          {dim.desc}
                        </p>
                      </div>

                      <span className="text-xs font-black text-blue-800 self-start sm:self-center">
                        Skor: {currentScore} / 5
                      </span>
                    </div>

                    {/* Star Rating Buttons */}
                    <div className="flex items-center gap-2 pt-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setScores({ ...scores, [dim.key]: val })}
                          className={`flex-1 py-2 rounded-xl border flex items-center justify-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                            val <= currentScore
                              ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-2xs'
                              : 'bg-white border-zinc-200 text-zinc-400 hover:bg-zinc-100'
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              val <= currentScore
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-zinc-300'
                            }`}
                          />
                          <span className="hidden sm:inline">{val}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Indicator IKM */}
            <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-blue-900/70 uppercase tracking-wider block">
                  Simulasi Nilai IKM Pelayanan
                </span>
                <span className="text-xl font-black text-blue-950">
                  {currentIkm} / 100
                </span>
                <p className="text-[11px] text-blue-800 mt-0.5">
                  Kategori Mutu Pelayanan:{' '}
                  <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] border ${ikmInfo.color}`}>
                    {ikmInfo.grade}
                  </span>
                </p>
              </div>

              <div className="text-xs text-blue-900/80 max-w-xs leading-snug">
                * Nilai dikalkulasi secara transparan berdasarkan bobot rata-rata 5 dimensi Permenpan RB.
              </div>
            </div>

            {/* Masukan / Saran Tambahan */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-zinc-800 block">
                Saran & Masukan untuk Pelayanan Samsat Jatim (Opsional)
              </label>
              <Textarea
                placeholder="Tuliskan pengalaman atau saran perbaikan bagi loket Samsat terkait..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={3}
              />
            </div>

            {/* Tombol Simpan */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full justify-center"
              isLoading={isSubmitting}
              leftIcon={<Send className="w-4 h-4" />}
            >
              Kirim Penilaian Kepuasan
            </Button>
          </form>
        )}
      </main>

      {/* Footer Publik */}
      <footer className="bg-white border-t border-zinc-200/80 py-4 text-center text-xs text-zinc-500">
        <p className="font-semibold text-zinc-700">
          SAPA Samsat Terpadu • Tim Pembina Samsat Provinsi Jawa Timur
        </p>
        <p className="text-[10px] text-zinc-400 mt-0.5">
          Suara Anda adalah Amanah bagi Peningkatan Mutu Pelayanan Publik Jawa Timur
        </p>
      </footer>
    </div>
  );
}
