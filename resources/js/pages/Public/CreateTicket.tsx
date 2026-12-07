import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  FileEdit,
  ShieldCheck,
  Send,
  HelpCircle,
  Building2,
  Layers,
  Car,
  User,
  Phone,
  Lock,
  CheckCircle2,
  Search,
  AlertCircle,
} from 'lucide-react';
import { Button, Input, Select, Textarea, Checkbox } from '@/components/ui';
import { ToastAlert } from '@/components/feedback/ToastAlert';
import { useToast } from '@/hooks/useToast';

interface OfficeItem {
  id: string;
  code: string;
  name: string;
  address?: string;
}

interface CategoryItem {
  id: string;
  code: string;
  name: string;
}

interface CreateTicketProps {
  offices: OfficeItem[];
  categories: CategoryItem[];
}

export default function CreateTicket({ offices, categories }: CreateTicketProps) {
  const { error } = useToast();
  const pageErrors = (usePage().props.errors || {}) as Record<string, string>;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    complainant_name: '',
    complainant_phone: '',
    complainant_nik: '',
    office_id: offices[0]?.id || '',
    category_id: categories[0]?.id || '',
    nopol: '',
    subject: '',
    description: '',
    consent: true,
    website: '', // Honeypot bot trap
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent) {
      error('Anda wajib menyetujui pemrosesan data untuk melanjutkan permohonan.', 'Persetujuan Diperlukan');
      return;
    }

    setIsSubmitting(true);
    router.post('/public/tickets', form, {
      preserveScroll: true,
      onError: (errs) => {
        setIsSubmitting(false);
        const firstErr = Object.values(errs)[0];
        error(firstErr as string || 'Gagal mengirimkan pengaduan. Periksa kembali isian formulir.', 'Terjadi Kendala');
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#EBF2FA] text-zinc-900 font-sans antialiased flex flex-col justify-between">
      <Head title="Formulir Pengaduan Mandiri Masyarakat - SAPA Samsat" />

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
              href="/public/track"
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5 text-blue-300" />
              <span>Cek Status Aduan</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Banner Title */}
        <div className="text-center space-y-1.5 pt-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#0074CC]">
            Kanal Resmi Layanan Aduan Mandiri Masyarakat
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#002244] tracking-tight">
            Formulir Pengaduan & Konsultasi Samsat Jatim
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-xl mx-auto leading-relaxed">
            Sampaikan kendala, keluhan loket, atau permohonan konsultasi layanan Samsat Anda. Setiap aduan diteruskan langsung ke unit pembina resmi.
          </p>
        </div>

        {/* Form Mandiri */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-blue-100/90 space-y-6">
          {Object.keys(pageErrors).length > 0 && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Periksa kembali isian formulir Anda:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {Object.values(pageErrors).map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Honeypot anti-spam */}
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          {/* Bagian 1: Identitas Pelapor */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
              <User className="w-4 h-4 text-blue-700" />
              <h2 className="text-xs sm:text-sm font-bold text-zinc-900">
                1. Data Identitas Pemohon / Pelapor
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                  Nama Lengkap Sesuai KTP <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="Masukkan nama lengkap Anda..."
                  value={form.complainant_name}
                  onChange={(e) => setForm({ ...form, complainant_name: e.target.value })}
                  error={pageErrors.complainant_name}
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                  Nomor WhatsApp / HP Aktif <span className="text-red-500">*</span>
                </label>
                <Input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={form.complainant_phone}
                  onChange={(e) => setForm({ ...form, complainant_phone: e.target.value })}
                  error={pageErrors.complainant_phone}
                  required
                />
              </div>
            </div>

            <Input
              label="Nomor Induk Kependudukan (NIK KTP) - 16 Digit"
              placeholder="Contoh: 3578012345670001 (Opsional)"
              maxLength={16}
              value={form.complainant_nik}
              onChange={(e) => setForm({ ...form, complainant_nik: e.target.value.replace(/\D/g, '') })}
              error={pageErrors.complainant_nik}
              hint="Data NIK Anda dilindungi enkripsi sistem dan hanya digunakan untuk validasi registrasi kendaraan."
            />
          </div>

          {/* Bagian 2: Data Lokasi & Layanan */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
              <Building2 className="w-4 h-4 text-blue-700" />
              <h2 className="text-xs sm:text-sm font-bold text-zinc-900">
                2. Lokasi Samsat & Kategori Aduan
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                  Kantor Samsat Terkait <span className="text-red-500">*</span>
                </label>
                <Select
                  value={form.office_id}
                  onChange={(e) => setForm({ ...form, office_id: e.target.value })}
                  options={offices.map((o) => ({ value: o.id, label: o.name }))}
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                  Kategori Layanan <span className="text-red-500">*</span>
                </label>
                <Select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                />
              </div>
            </div>

            <Input
              label="Nomor Polisi Kendaraan (Nopol)"
              placeholder="Contoh: L 1234 AB (Jika terkait kendaraan bermotor)"
              value={form.nopol}
              onChange={(e) => setForm({ ...form, nopol: e.target.value.toUpperCase() })}
            />
          </div>

          {/* Bagian 3: Uraian Aduan */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
              <FileEdit className="w-4 h-4 text-blue-700" />
              <h2 className="text-xs sm:text-sm font-bold text-zinc-900">
                3. Subjek & Uraian Masalah
              </h2>
            </div>

            <div>
              <label className="text-[11px] font-bold text-zinc-700 block mb-1">
                Judul / Pokok Permasalahan <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="Contoh: Kendala sinkronisasi data mutasi masuk di loket"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                error={pageErrors.subject}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-zinc-700 block">
                Uraian Kronologis &amp; Kendala yang Dialami <span className="text-red-500">*</span>
              </label>
              <Textarea
                placeholder="Jelaskan secara rinci kronologi, lokasi loket, nama petugas (jika ada), dan kendala yang dihadapi..."
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                error={pageErrors.description}
                required
              />
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100">
            <Checkbox
              id="consent"
              checked={form.consent}
              onChange={(e) => setForm({ ...form, consent: e.target.checked })}
              label="Saya menyatakan data yang saya kirimkan adalah benar dan bersedia dihubungi oleh petugas resmi Tim Pembina Samsat Terpadu Jawa Timur (Polri, Bapenda, Jasa Raharja)."
            />
          </div>

          {/* Tombol Kirim */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full justify-center"
              isLoading={isSubmitting}
              leftIcon={<Send className="w-4 h-4" />}
            >
              Kirim Aduan Mandiri Sekarang
            </Button>
            <p className="text-[10px] text-zinc-400 text-center mt-2">
              * Anda akan mendapatkan Nomor Tiket Resmi untuk pelacakan status secara mandiri.
            </p>
          </div>
        </form>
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
