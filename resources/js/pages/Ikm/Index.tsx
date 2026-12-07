import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
  Smile,
  Star,
  CheckCircle2,
  Users,
  Award,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';

interface IkmElement {
  name: string;
  score: number;
  grade: string;
}

interface FeedbackItem {
  id: string;
  respondent: string;
  office_name: string;
  ticket_number: string;
  rating: number;
  ikm_index: number;
  feedback: string;
  submitted_at: string;
}

interface IkmProps {
  summary: {
    total_surveys: number;
    ikm_score: number;
    satisfaction_rate: number;
    grade: string;
  };
  elements: IkmElement[];
  recentFeedbacks: FeedbackItem[];
}

export default function IkmIndex({
  summary,
  elements,
  recentFeedbacks,
}: IkmProps) {
  return (
    <AppShellLayout title="Survei Kepuasan (IKM)">
      <Head title="Survei Kepuasan Masyarakat (IKM) - SAPA Samsat Jatim" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#003875] to-[#005AA3] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-amber-300 mb-1">
              Standar Evaluasi Permenpan-RB No. 14 Tahun 2017
            </p>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Smile className="w-6 h-6 text-amber-300" />
              <span>Monitoring Indeks Kepuasan Masyarakat (IKM)</span>
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-3xl">
              Rekapitulasi penilaian mutu pelayanan publik dari wajib pajak setelah penyelesaian aduan dan layanan loket Samsat Jawa Timur.
            </p>
          </div>
          <Link
            href="/public/faq#survei"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#001D4A] text-xs font-black transition-colors shrink-0 whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Buka Form Survei Publik</span>
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-blue-100/90 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-1">
              <span>Nilai IKM Komposit</span>
              <Award className="w-4 h-4 text-[#0074CC]" />
            </div>
            <div className="text-2xl font-black text-[#002244] tabular-nums">
              {summary.ikm_score}
            </div>
            <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
              {summary.grade}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-100/90 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-1">
              <span>Tingkat Kepuasan</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-600 tabular-nums">
              {summary.satisfaction_rate}%
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              Respon Puas &amp; Sangat Puas
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-100/90 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-1">
              <span>Total Responden</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-[#002244] tabular-nums">
              {summary.total_surveys}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              Survei terverifikasi sistem
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-100/90 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-1">
              <span>Skala Konversi</span>
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-2xl font-black text-[#002244] tabular-nums">
              25 - 100
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              9 Unsur Pelayanan Publik
            </div>
          </div>
        </div>

        {/* 9 Unsur Pelayanan + Ulasan Terbaru */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-blue-100/90 shadow-xs space-y-4">
            <div className="border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-black text-[#002244]">
                Skor per 9 Unsur Pelayanan Publik
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Indeks capaian masing-masing dimensi pelayanan Samsat Jawa Timur.
              </p>
            </div>

            <div className="space-y-3.5">
              {elements.map((elem) => (
                <div key={elem.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-800">{elem.name}</span>
                    <span className="font-mono font-black text-[#002244] tabular-nums">
                      {elem.score} ({elem.grade})
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${elem.score}%` }}
                      className={`h-full rounded-full ${
                        elem.score >= 88.31 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-blue-100/90 shadow-xs space-y-4">
            <div className="border-b border-zinc-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-black text-[#002244] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#0074CC]" />
                  <span>Masukan &amp; Penilaian Wajib Pajak Terbaru</span>
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Identitas responden otomatis disamarkan (masking PII).
                </p>
              </div>
            </div>

            {recentFeedbacks.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                Belum ada isian survei pascapenyelesaian tiket di database.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200/80 text-zinc-500 font-bold uppercase text-[10.5px] bg-zinc-50/80">
                      <th className="py-2.5 px-3">Tiket</th>
                      <th className="py-2.5 px-3">Kantor</th>
                      <th className="py-2.5 px-3">Skor</th>
                      <th className="py-2.5 px-3">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {recentFeedbacks.map((item) => (
                      <tr key={item.id} className="hover:bg-blue-50/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#0074CC]">
                          {item.ticket_number}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-zinc-800">
                          {item.office_name}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-black text-amber-600 tabular-nums">
                          {item.rating}/5 ({item.ikm_index})
                        </td>
                        <td className="py-2.5 px-3 text-zinc-500">
                          {item.submitted_at}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShellLayout>
  );
}
