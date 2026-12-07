import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Button, Select } from '@/components/ui';
import { FaqFormModal } from './components/FaqFormModal';

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
  creator_name: string;
  updated_at: string;
}

interface FaqsIndexProps {
  faqs: FaqItem[];
  categories: string[];
  stats: {
    total: number;
    active: number;
    inactive: number;
  };
  filters: {
    category?: string;
    search?: string;
  };
}

export default function FaqsIndex({
  faqs,
  categories,
  stats,
  filters,
}: FaqsIndexProps) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const applyFilter = (key: string, value: string) => {
    router.get('/admin/faqs', { ...filters, [key]: value || undefined }, { preserveState: true });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilter('search', searchTerm.trim());
  };

  const handleToggle = (id: string) => {
    router.patch(`/admin/faqs/${id}/toggle`, {}, { preserveScroll: true });
  };

  const handleDelete = (id: string) => {
    router.delete(`/admin/faqs/${id}`, {
      preserveScroll: true,
      onFinish: () => setConfirmDeleteId(null),
    });
  };

  return (
    <AppShellLayout title="Master FAQ">
      <Head title="Master FAQ & Pertanyaan Umum - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#003875] to-[#005AA3] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300 mb-1">
              Basis Pengetahuan &amp; Informasi Publik
            </p>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-cyan-300" />
              <span>Master FAQ Pertanyaan Umum</span>
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-3xl">
              Kelola daftar pertanyaan dan jawaban resmi yang tampil pada portal publik (/public/faq) maupun basis pengetahuan internal petugas.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setEditingFaq(null);
              setModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
            className="bg-amber-400 hover:bg-amber-300 text-[#001D4A] border-0 shrink-0"
          >
            Tambah FAQ Baru
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-blue-100/90 shadow-xs">
            <span className="text-xs font-semibold text-zinc-500 block">Total FAQ</span>
            <span className="text-2xl font-black text-[#002244] tabular-nums">{stats.total}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs bg-emerald-50/20">
            <span className="text-xs font-semibold text-emerald-700 block">Aktif Tampil</span>
            <span className="text-2xl font-black text-emerald-700 tabular-nums">{stats.active}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs">
            <span className="text-xs font-semibold text-zinc-500 block">Nonaktif / Draft</span>
            <span className="text-2xl font-black text-zinc-700 tabular-nums">{stats.inactive}</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-blue-100/90 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari pertanyaan atau jawaban..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0074CC]"
              />
            </div>
            <Button type="submit" size="sm" variant="primary">
              Cari
            </Button>
          </form>

          <div className="w-full md:w-64">
            <Select
              value={filters.category || ''}
              onChange={(e) => applyFilter('category', e.target.value)}
              options={[
                { value: '', label: 'Semua Kategori' },
                ...categories.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-blue-100/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200/80 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3">Urutan</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Pertanyaan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Diperbarui</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {faqs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                      Belum ada data FAQ yang sesuai.
                    </td>
                  </tr>
                ) : (
                  faqs.map((faq) => (
                    <tr key={faq.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-zinc-600 tabular-nums">
                        #{faq.sort_order}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-[#0074CC]">
                          {faq.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#002244] max-w-md truncate">
                        {faq.question}
                      </td>
                      <td className="px-4 py-3">
                        {faq.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>AKTIF</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-zinc-200 text-zinc-700">
                            <XCircle className="w-3 h-3" />
                            <span>NONAKTIF</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-zinc-500">{faq.updated_at}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFaq(faq);
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0074CC] font-bold transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(faq.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold transition-colors cursor-pointer"
                          >
                            <Power className="w-3 h-3" />
                            <span>{faq.is_active ? 'Nonaktifkan' : 'Aktifkan'}</span>
                          </button>
                          {confirmDeleteId === faq.id ? (
                            <Button
                              variant="danger"
                              size="xs"
                              onClick={() => handleDelete(faq.id)}
                            >
                              Hapus Permanen
                            </Button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(faq.id)}
                              aria-label="Hapus FAQ"
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <FaqFormModal
        isOpen={modalOpen}
        editingFaq={editingFaq}
        onClose={() => setModalOpen(false)}
      />
    </AppShellLayout>
  );
}
