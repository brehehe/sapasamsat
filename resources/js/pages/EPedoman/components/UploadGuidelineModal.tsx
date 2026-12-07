import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Upload, X, FileText, AlertCircle } from 'lucide-react';
import { Button, Input, Select, Textarea } from '@/components/ui';
import { useToast } from '@/hooks/useToast';

interface OfficeOption {
  id: string;
  code: string;
  name: string;
}

interface OrgOption {
  id: string;
  code: string;
  name: string;
}

interface UploadGuidelineModalProps {
  isOpen: boolean;
  offices: OfficeOption[];
  organizations: OrgOption[];
  onClose: () => void;
}

export function UploadGuidelineModal({
  isOpen,
  offices,
  organizations,
  onClose,
}: UploadGuidelineModalProps) {
  const { success, error } = useToast();
  const pageErrors = (usePage().props.errors || {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('SAMSAT');
  const [officeId, setOfficeId] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [description, setDescription] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      error('Silakan pilih berkas PDF buku pedoman.', 'Berkas Diperlukan');
      return;
    }

    setSubmitting(true);
    router.post(
      '/e-pedoman',
      {
        title,
        category,
        office_id: officeId || null,
        organization_id: organizationId || null,
        version,
        description,
        pdf_file: pdfFile,
      },
      {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
          setSubmitting(false);
          setTitle('');
          setDescription('');
          setPdfFile(null);
          success('Buku pedoman PDF berhasil diunggah.', 'Berhasil');
          onClose();
        },
        onError: () => {
          setSubmitting(false);
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-blue-100 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-zinc-100">
          <div>
            <h3 className="text-base font-black text-[#002244] flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#0074CC]" />
              <span>Unggah Buku E-Pedoman (PDF)</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Dokumen PDF akan otomatis tersedia di E-Book Flipbook Viewer.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal unggah"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {Object.keys(pageErrors).length > 0 && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <ul className="list-disc pl-4 space-y-0.5">
              {Object.values(pageErrors).map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Judul Buku Pedoman <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pedoman Pelayanan Samsat Malang Kota"
              error={pageErrors.title}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                Kategori Pedoman <span className="text-red-500">*</span>
              </label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'SAMSAT', label: 'Pedoman Kantor Samsat' },
                  { value: 'POLRI_REGIDENT', label: 'Polri (Regident)' },
                  { value: 'BAPENDA_PAJAK', label: 'Bapenda (Pajak Daerah)' },
                  { value: 'JASA_RAHARJA', label: 'Jasa Raharja (SWDKLLJ)' },
                  { value: 'SOP_UMUM', label: 'SOP Umum SAPA Samsat' },
                ]}
              />
            </div>
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                Versi Dokumen
              </label>
              <Input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                Kantor Samsat (Opsional)
              </label>
              <Select
                value={officeId}
                onChange={(e) => setOfficeId(e.target.value)}
                options={[
                  { value: '', label: 'Semua Kantor Samsat' },
                  ...offices.map((o) => ({ value: o.id, label: o.name })),
                ]}
              />
            </div>
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                Instansi Pembina (Opsional)
              </label>
              <Select
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                options={[
                  { value: '', label: 'Semua Instansi' },
                  ...organizations.map((org) => ({ value: org.id, label: org.name })),
                ]}
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Ringkasan Isi Pedoman
            </label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan cakupan prosedur atau layanan di dalam buku pedoman ini..."
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Berkas PDF (Maksimal 20 MB) <span className="text-red-500">*</span>
            </label>
            <label className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-blue-200 bg-[#F8FBFF] hover:bg-blue-50/60 cursor-pointer transition-colors">
              <FileText className="w-5 h-5 text-[#0074CC]" />
              <span className="font-semibold text-zinc-700 truncate">
                {pdfFile ? pdfFile.name : 'Klik untuk memilih berkas .PDF'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={submitting}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
          >
            Simpan &amp; Publikasikan
          </Button>
        </div>
      </form>
    </div>
  );
}
