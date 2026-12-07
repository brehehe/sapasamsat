import React, { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X, BookOpen, AlertCircle } from 'lucide-react';
import { Button, Input, Select, Textarea } from '@/components/ui';

interface FaqFormModalProps {
  isOpen: boolean;
  editingFaq: any | null;
  onClose: () => void;
}

export function FaqFormModal({ isOpen, editingFaq, onClose }: FaqFormModalProps) {
  const pageErrors = (usePage().props.errors || {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const [category, setCategory] = useState('Pajak & PKB');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    if (editingFaq) {
      setCategory(editingFaq.category || 'Umum');
      setQuestion(editingFaq.question || '');
      setAnswer(editingFaq.answer || '');
      setSortOrder(editingFaq.sort_order ?? 1);
      setIsActive(Boolean(editingFaq.is_active ?? true));
    } else {
      setCategory('Pajak & PKB');
      setQuestion('');
      setAnswer('');
      setSortOrder(1);
      setIsActive(true);
    }
  }, [isOpen, editingFaq]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      category,
      question,
      answer,
      sort_order: Number(sortOrder) || 0,
      is_active: isActive,
    };

    const url = editingFaq ? `/admin/faqs/${editingFaq.id}` : '/admin/faqs';
    const method = editingFaq ? 'put' : 'post';

    router[method](url, payload, {
      preserveScroll: true,
      onSuccess: () => {
        setSubmitting(false);
        onClose();
      },
      onError: () => setSubmitting(false),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-blue-100 space-y-4"
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-zinc-100">
          <h3 className="text-base font-black text-[#002244] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#0074CC]" />
            <span>{editingFaq ? 'Edit Pertanyaan Umum (FAQ)' : 'Tambah Pertanyaan Umum (FAQ)'}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal FAQ"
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="font-bold text-zinc-700 block mb-1">
                Kategori FAQ <span className="text-red-500">*</span>
              </label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'Pajak & PKB', label: 'Pajak & PKB' },
                  { value: 'STNK & BPKB', label: 'STNK & BPKB' },
                  { value: 'Pelayanan & Jam Kerja', label: 'Pelayanan & Jam Kerja' },
                  { value: 'Pengaduan & Tracking', label: 'Pengaduan & Tracking' },
                  { value: 'Umum', label: 'Umum' },
                ]}
              />
            </div>
            <div>
              <label className="font-bold text-zinc-700 block mb-1">Urutan Tampil</label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Pertanyaan <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Contoh: Syarat bayar pajak tahunan?"
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Jawaban Lengkap <span className="text-red-500">*</span>
            </label>
            <Textarea
              required
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Tuliskan penjelasan lengkap dan poin persyaratan..."
            />
          </div>

          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-zinc-300 text-[#0074CC]"
            />
            <span className="font-semibold text-zinc-700">Tampilkan di Halaman Publik &amp; FAQ</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
            {editingFaq ? 'Simpan Perubahan' : 'Simpan FAQ'}
          </Button>
        </div>
      </form>
    </div>
  );
}
