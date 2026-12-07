import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
  BookOpen,
  Search,
  Upload,
  Download,
  Building2,
  ShieldCheck,
  Trash2,
  Eye,
  FileText,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Select } from '@/components/ui';
import { PdfFlipbookModal } from './components/PdfFlipbookModal';
import { UploadGuidelineModal } from './components/UploadGuidelineModal';

interface GuidelineItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  version: string;
  description?: string | null;
  office_id?: string | null;
  office_name?: string | null;
  office_code?: string | null;
  organization_id?: string | null;
  organization_name?: string | null;
  organization_code?: string | null;
  file_name: string;
  file_size_kb: number;
  pdf_url: string;
  download_url: string;
  uploader_name: string;
  updated_at: string;
}

interface EPedomanProps {
  guidelines: GuidelineItem[];
  offices: Array<{ id: string; code: string; name: string }>;
  organizations: Array<{ id: string; code: string; name: string }>;
  canManage: boolean;
  filters: {
    office_id?: string;
    organization_id?: string;
    category?: string;
    search?: string;
  };
}

export default function EPedomanIndex({
  guidelines,
  offices,
  organizations,
  canManage,
  filters,
}: EPedomanProps) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [activeBook, setActiveBook] = useState<GuidelineItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const applyFilter = (key: string, value: string) => {
    const nextFilters = { ...filters, [key]: value || undefined };
    router.get('/e-pedoman', nextFilters, { preserveState: true });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilter('search', searchTerm.trim());
  };

  const handleDelete = (id: string) => {
    router.delete(`/e-pedoman/${id}`, {
      preserveScroll: true,
      onFinish: () => setConfirmDeleteId(null),
    });
  };

  const categoryLabel = (cat: string) => {
    switch (cat) {
      case 'SAMSAT':
        return 'Pedoman Kantor Samsat';
      case 'POLRI_REGIDENT':
        return 'Polri (Regident)';
      case 'BAPENDA_PAJAK':
        return 'Bapenda (Pajak Daerah)';
      case 'JASA_RAHARJA':
        return 'Jasa Raharja (SWDKLLJ)';
      default:
        return 'SOP Umum';
    }
  };

  return (
    <AppShellLayout title="E-Pedoman & Flipbook">
      <Head title="E-Pedoman & Buku Panduan Flipbook - SAPA Samsat Jatim" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#003875] to-[#005AA3] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300 mb-1">
              Perpustakaan Digital &amp; Standar Operasional
            </p>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-cyan-300" />
              <span>E-Pedoman Samsat &amp; PDF E-Book Flipbook</span>
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-3xl">
              Kumpulan buku pedoman resmi per kantor Samsat dan instansi pembina (Polri, Bapenda, Jasa Raharja) yang dapat dibaca langsung dalam format E-Book Flipbook interaktif.
            </p>
          </div>

          {canManage && (
            <Button
              variant="primary"
              size="md"
              onClick={() => setUploadOpen(true)}
              leftIcon={<Upload className="w-4 h-4" />}
              className="bg-amber-400 hover:bg-amber-300 text-[#001D4A] border-0 shrink-0"
            >
              Unggah Pedoman PDF
            </Button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-blue-100/90 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <form onSubmit={handleSearch} className="md:col-span-5 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul buku pedoman..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0074CC]"
              />
            </div>
            <Button type="submit" size="sm" variant="primary">
              Cari
            </Button>
          </form>

          <div className="md:col-span-3">
            <Select
              value={filters.office_id || ''}
              onChange={(e) => applyFilter('office_id', e.target.value)}
              options={[
                { value: '', label: 'Semua Kantor Samsat' },
                ...offices.map((o) => ({ value: o.id, label: o.name })),
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              value={filters.organization_id || ''}
              onChange={(e) => applyFilter('organization_id', e.target.value)}
              options={[
                { value: '', label: 'Semua Instansi' },
                ...organizations.map((org) => ({ value: org.id, label: org.code })),
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              value={filters.category || ''}
              onChange={(e) => applyFilter('category', e.target.value)}
              options={[
                { value: '', label: 'Semua Kategori' },
                { value: 'SAMSAT', label: 'Kantor Samsat' },
                { value: 'POLRI_REGIDENT', label: 'Polri' },
                { value: 'BAPENDA_PAJAK', label: 'Bapenda' },
                { value: 'JASA_RAHARJA', label: 'Jasa Raharja' },
              ]}
            />
          </div>
        </div>

        {/* Grid Buku Pedoman */}
        {guidelines.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-blue-100/90 shadow-xs space-y-2">
            <FileText className="w-10 h-10 text-zinc-300 mx-auto" />
            <h3 className="text-sm font-bold text-zinc-800">Belum Ada E-Pedoman yang Cocok</h3>
            <p className="text-xs text-zinc-500">
              Ubah filter pencarian atau unggah buku pedoman PDF baru.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {guidelines.map((book) => (
              <div
                key={book.id}
                className="bg-white rounded-3xl p-5 border border-blue-100/90 shadow-xs hover:border-[#0074CC] hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold">
                    <span className="text-[#0074CC] uppercase tracking-wider">
                      {categoryLabel(book.category)}
                    </span>
                    <span className="font-mono text-zinc-500 tabular-nums">
                      {book.version} • {book.file_size_kb} KB
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-black text-[#002244] leading-snug">
                    {book.title}
                  </h3>

                  {book.description && (
                    <p className="text-xs text-zinc-600 leading-relaxed line-clamp-3">
                      {book.description}
                    </p>
                  )}

                  <div className="pt-1 space-y-1 text-[11px] text-zinc-500">
                    {book.office_name && (
                      <p className="flex items-center gap-1.5 font-semibold text-zinc-700">
                        <Building2 className="w-3.5 h-3.5 text-[#0074CC] shrink-0" />
                        <span>{book.office_name}</span>
                      </p>
                    )}
                    {book.organization_name && (
                      <p className="flex items-center gap-1.5 font-semibold text-zinc-700">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{book.organization_name}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveBook(book)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                    className="flex-1"
                  >
                    Baca Flipbook
                  </Button>

                  <a
                    href={book.download_url}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold transition-colors whitespace-nowrap"
                    title="Unduh PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </a>

                  {canManage && (
                    confirmDeleteId === book.id ? (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(book.id)}
                      >
                        Konfirmasi Hapus
                      </Button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(book.id)}
                        aria-label="Hapus E-Pedoman"
                        className="p-2 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PDF Flipbook Viewer */}
      <PdfFlipbookModal
        isOpen={activeBook !== null}
        title={activeBook?.title || ''}
        subtitle={
          activeBook
            ? `${activeBook.office_name || activeBook.organization_name || 'SAPA Samsat Jawa Timur'} • ${activeBook.version}`
            : ''
        }
        pdfUrl={activeBook?.pdf_url || ''}
        downloadUrl={activeBook?.download_url || ''}
        onClose={() => setActiveBook(null)}
      />

      {/* Upload Modal */}
      <UploadGuidelineModal
        isOpen={uploadOpen}
        offices={offices}
        organizations={organizations}
        onClose={() => setUploadOpen(false)}
      />
    </AppShellLayout>
  );
}
