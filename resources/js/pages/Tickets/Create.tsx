import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import {
  ArrowLeft,
  Send,
  User,
  Phone,
  CreditCard,
  MapPin,
  FileText,
  Building2,
  Clock,
  Car,
  AlertCircle,
  Paperclip,
  Upload,
  MessageSquare,
  Layers,
  Landmark,
  Flag,
  PenTool,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Category, Office } from '@/types';

interface CreateProps {
  categories: Category[];
  offices: Office[];
  defaultOfficeId?: string;
}

export default function Create({ categories, offices, defaultOfficeId }: CreateProps) {
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const { data, setData, post, processing, errors } = useForm({
    complainant: {
      name: '',
      phone: '',
      nik: '',
      email: '',
      address: '',
    },
    category_id: categories[0]?.id || '',
    office_id: defaultOfficeId || offices[0]?.id || '',
    channel: 'counter',
    service_type: 'stnk',
    priority: 'medium',
    title: '',
    description: '',
    vehicle_plate_number: '',
    vehicle_owner_name: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/tickets');
  };

  const getSlaEstimate = () => {
    switch (data.priority) {
      case 'urgent':
        return '4 Jam Kerja (Prioritas Tertinggi)';
      case 'high':
        return '8 Jam Kerja (Maksimal 1 Hari Kerja)';
      case 'medium':
        return '24 Jam Kerja (1 Hari Kalender Kerja)';
      case 'low':
        return '72 Jam Kerja (3 Hari Kerja)';
      default:
        return '24 Jam Kerja';
    }
  };

  return (
    <AppShellLayout title="Buat Aduan / Konsultasi">
      <Head title="Buat Aduan / Konsultasi - SAPA Samsat Jatim" />

      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 bg-white px-3 py-1.5 rounded-xl border border-blue-200/80 shadow-2xs hover:bg-blue-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-blue-700" />
            <span>Kembali ke Daftar Tiket</span>
          </Link>
          <span className="text-xs font-semibold text-zinc-500">
            Formulir Resmi Pengaduan Terpadu
          </span>
        </div>

        {/* 1. CALLOUT NOTICE SESUAI MOCKUP mobile-buat-aduan.png */}
        <div className="bg-[#EAF3FF] border border-blue-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#005AA3] to-[#0074CC] text-white flex items-center justify-center shrink-0 shadow-xs">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#002D62]">
              Sampaikan Aduan, Pertanyaan, atau Konsultasi Anda
            </h3>
            <p className="text-xs text-blue-900/80 mt-0.5 leading-relaxed">
              Terkait pelayanan Samsat, kendala administrasi, saran, maupun masukan untuk peningkatan layanan bersama Polri, Bapenda, dan Jasa Raharja.
            </p>
          </div>
        </div>

        {/* 2. FORMULIR REGISTRASI ADUAN */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-xl space-y-5">
            {/* Field 1: Nama Pelapor */}
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-blue-700" />
                <span>Nama Pelapor <span className="text-red-500">*</span></span>
              </label>
              <input
                type="text"
                required
                value={data.complainant.name}
                onChange={(e) =>
                  setData('complainant', { ...data.complainant, name: e.target.value })
                }
                placeholder="Masukkan nama lengkap"
                className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium"
              />
              {errors['complainant.name' as keyof typeof errors] && (
                <p className="mt-1 text-xs text-red-600 font-medium">
                  {errors['complainant.name' as keyof typeof errors]}
                </p>
              )}
            </div>

            {/* Field 2 & 3: No HP & NIK */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-blue-700" />
                  <span>No. HP / WhatsApp <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  required
                  value={data.complainant.phone}
                  onChange={(e) =>
                    setData('complainant', { ...data.complainant, phone: e.target.value })
                  }
                  placeholder="Masukkan nomor HP aktif"
                  className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium"
                />
                {errors['complainant.phone' as keyof typeof errors] && (
                  <p className="mt-1 text-xs text-red-600 font-medium">
                    {errors['complainant.phone' as keyof typeof errors]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-700" />
                  <span>NIK (16 Digit) <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  maxLength={16}
                  required
                  value={data.complainant.nik}
                  onChange={(e) =>
                    setData('complainant', { ...data.complainant, nik: e.target.value })
                  }
                  placeholder="Masukkan 16 digit NIK"
                  className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-mono font-medium"
                />
              </div>
            </div>

            {/* Field 4 & 5: Samsat Tujuan & Kategori Aduan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-700" />
                  <span>Samsat Tujuan <span className="text-red-500">*</span></span>
                </label>
                <select
                  value={data.office_id}
                  onChange={(e) => setData('office_id', e.target.value)}
                  className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium cursor-pointer"
                >
                  {offices.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                {errors.office_id && (
                  <p className="mt-1 text-xs text-red-600 font-medium">{errors.office_id}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-700" />
                  <span>Kategori Aduan <span className="text-red-500">*</span></span>
                </label>
                <select
                  value={data.category_id}
                  onChange={(e) => setData('category_id', e.target.value)}
                  className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="mt-1 text-xs text-red-600 font-medium">{errors.category_id}</p>
                )}
              </div>
            </div>

            {/* Field 6 & 7: Instansi Terkait & Prioritas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-blue-700" />
                  <span>Instansi Terkait <span className="text-red-500">*</span></span>
                </label>
                <select
                  value={data.service_type}
                  onChange={(e) => setData('service_type', e.target.value as any)}
                  className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium cursor-pointer"
                >
                  <option value="stnk">Regident Kepolisian (Polri)</option>
                  <option value="pkb">Pajak Daerah (Bapenda Jatim)</option>
                  <option value="swdkllj">Asuransi SWDKLLJ (Jasa Raharja)</option>
                  <option value="umum">Samsat Terpadu / Sarana Prasarana</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-blue-700" />
                  <span>Prioritas <span className="text-red-500">*</span></span>
                </label>
                <select
                  value={data.priority}
                  onChange={(e) => setData('priority', e.target.value as any)}
                  className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium cursor-pointer"
                >
                  <option value="low">Rendah (Penyelesaian s.d. 3 Hari Kerja)</option>
                  <option value="medium">Sedang (Standar 24 Jam Kerja)</option>
                  <option value="high">Tinggi (Maksimal 8 Jam Kerja)</option>
                  <option value="urgent">Mendesak (Prioritas 4 Jam Kerja)</option>
                </select>
              </div>
            </div>

            {/* Field 8: Judul Aduan */}
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-blue-700" />
                <span>Judul Aduan <span className="text-red-500">*</span></span>
              </label>
              <input
                type="text"
                required
                value={data.title}
                onChange={(e) => setData('title', e.target.value)}
                placeholder="Masukkan judul aduan/konsultasi"
                className="w-full py-2.5 px-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.title}</p>
              )}
            </div>

            {/* Field 9: Uraian Aduan dengan Character Counter */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-700" />
                  <span>Uraian Aduan <span className="text-red-500">*</span></span>
                </label>
                <span className="text-[11px] text-zinc-400 font-mono">
                  {data.description.length} / 1.000
                </span>
              </div>
              <textarea
                rows={4}
                required
                maxLength={1000}
                value={data.description}
                onChange={(e) => setData('description', e.target.value)}
                placeholder="Jelaskan secara lengkap aduan, pertanyaan, atau konsultasi Anda (min. 10 karakter)"
                className="w-full p-3.5 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-zinc-50/50 font-medium"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.description}</p>
              )}
            </div>

            {/* Field Kendaraan Opsional */}
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
              <span className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <Car className="w-4 h-4 text-zinc-500" />
                <span>Identitas Kendaraan (Opsional):</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={data.vehicle_plate_number}
                  onChange={(e) => setData('vehicle_plate_number', e.target.value.toUpperCase())}
                  placeholder="Nomor Polisi (contoh: L 1234 AB)"
                  className="w-full py-2 px-3 text-xs rounded-xl border border-zinc-200 bg-white font-mono font-bold uppercase"
                />
                <input
                  type="text"
                  value={data.vehicle_owner_name}
                  onChange={(e) => setData('vehicle_owner_name', e.target.value)}
                  placeholder="Nama Pemilik STNK"
                  className="w-full py-2 px-3 text-xs rounded-xl border border-zinc-200 bg-white font-medium"
                />
              </div>
            </div>

            {/* Field 10: Lampiran Card (Presisi Mockup mobile-buat-aduan.png) */}
            <div className="p-4 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0">
                  <Paperclip className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900">Lampiran (Opsional)</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                    Unggah foto, dokumen, atau bukti pendukung (JPG, PNG, PDF, maks. 5 MB per file, maks. 5 file)
                  </p>
                  {selectedFileName && (
                    <span className="inline-block mt-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      File terpilih: {selectedFileName}
                    </span>
                  )}
                </div>
              </div>

              <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#005AA3] text-[#005AA3] hover:bg-blue-50 text-xs font-bold shadow-2xs transition-colors shrink-0">
                <Upload className="w-4 h-4" />
                <span>Pilih File</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedFileName(e.target.files[0].name);
                    }
                  }}
                />
              </label>
            </div>

            {/* Field 11: Tombol Submit Kirim Aduan (Presisi Mockup) */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={processing}
                className="w-full py-3.5 px-6 rounded-2xl shadow-lg text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#005AA3] via-[#0074CC] to-[#0091FF] hover:from-[#004884] hover:to-[#0074CC] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {processing ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Kirim Aduan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppShellLayout>
  );
}
