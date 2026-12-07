import React, { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X, Building2, Layers, AlertCircle } from 'lucide-react';
import { Button, Input, Select, Textarea } from '@/components/ui';

interface OrganizationFormModalProps {
  isOpen: boolean;
  mode: 'office' | 'unit';
  editingItem: any | null;
  regions: Array<{ id: string; name: string }>;
  organizations: Array<{ id: string; code: string; name: string }>;
  units: Array<{ id: string; name: string }>;
  onClose: () => void;
}

export function OrganizationFormModal({
  isOpen,
  mode,
  editingItem,
  regions,
  organizations,
  units,
  onClose,
}: OrganizationFormModalProps) {
  const pageErrors = (usePage().props.errors || {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  // Office fields
  const [regionId, setRegionId] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Unit fields
  const [organizationId, setOrganizationId] = useState('');
  const [parentId, setParentId] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (editingItem) {
      setCode(editingItem.code || '');
      setName(editingItem.name || '');
      setIsActive(Boolean(editingItem.is_active ?? true));
      if (mode === 'office') {
        setRegionId(editingItem.region_id || regions[0]?.id || '');
        setAddress(editingItem.address || '');
      } else {
        setOrganizationId(editingItem.organization_id || organizations[0]?.id || '');
        setParentId(editingItem.parent_id || '');
      }
    } else {
      setCode('');
      setName('');
      setAddress('');
      setIsActive(true);
      setRegionId(regions[0]?.id || '');
      setOrganizationId(organizations[0]?.id || '');
      setParentId('');
    }
  }, [isOpen, editingItem, mode, regions, organizations]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (mode === 'office') {
      const payload = {
        region_id: regionId,
        code,
        name,
        address,
        is_active: isActive,
      };
      const url = editingItem ? `/organization/offices/${editingItem.id}` : '/organization/offices';
      const method = editingItem ? 'put' : 'post';

      router[method](url, payload, {
        preserveScroll: true,
        onSuccess: () => {
          setSubmitting(false);
          onClose();
        },
        onError: () => setSubmitting(false),
      });
    } else {
      const payload = {
        organization_id: organizationId,
        parent_id: parentId || null,
        code,
        name,
        is_active: isActive,
      };
      const url = editingItem ? `/organization/units/${editingItem.id}` : '/organization/units';
      const method = editingItem ? 'put' : 'post';

      router[method](url, payload, {
        preserveScroll: true,
        onSuccess: () => {
          setSubmitting(false);
          onClose();
        },
        onError: () => setSubmitting(false),
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-blue-100 space-y-4"
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-zinc-100">
          <h3 className="text-base font-black text-[#002244] flex items-center gap-2">
            {mode === 'office' ? (
              <Building2 className="w-4 h-4 text-[#0074CC]" />
            ) : (
              <Layers className="w-4 h-4 text-[#0074CC]" />
            )}
            <span>
              {editingItem
                ? mode === 'office'
                  ? 'Edit Kantor Samsat'
                  : 'Edit Unit Kerja'
                : mode === 'office'
                ? 'Tambah Kantor Samsat Baru'
                : 'Tambah Unit Kerja Baru'}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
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
          {mode === 'office' ? (
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                Wilayah / Koorwil <span className="text-red-500">*</span>
              </label>
              <Select
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                options={regions.map((r) => ({ value: r.id, label: r.name }))}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-zinc-700 block mb-1">
                  Instansi Induk <span className="text-red-500">*</span>
                </label>
                <Select
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  options={organizations.map((o) => ({ value: o.id, label: o.name }))}
                />
              </div>
              <div>
                <label className="font-bold text-zinc-700 block mb-1">Unit Atasan</label>
                <Select
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  options={[
                    { value: '', label: 'Unit Utama (Tanpa Atasan)' },
                    ...units
                      .filter((u) => !editingItem || u.id !== editingItem.id)
                      .map((u) => ({ value: u.id, label: u.name })),
                  ]}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                Kode <span className="text-red-500">*</span>
              </label>
              <Input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={mode === 'office' ? 'SBY-UTARA' : 'LOKET-PKB'}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-bold text-zinc-700 block mb-1">
                Nama {mode === 'office' ? 'Kantor Samsat' : 'Unit Kerja'} <span className="text-red-500">*</span>
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={mode === 'office' ? 'Samsat Surabaya Utara' : 'Loket Verifikasi PKB'}
              />
            </div>
          </div>

          {mode === 'office' && (
            <div>
              <label className="font-bold text-zinc-700 block mb-1">Alamat Lengkap</label>
              <Textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. ..."
              />
            </div>
          )}

          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-zinc-300 text-[#0074CC]"
            />
            <span className="font-semibold text-zinc-700">Status Aktif Operasional</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
            {editingItem ? 'Simpan Perubahan' : 'Simpan Data'}
          </Button>
        </div>
      </form>
    </div>
  );
}
