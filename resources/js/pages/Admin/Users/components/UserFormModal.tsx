import React, { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X, UserPlus, UserCog, AlertCircle } from 'lucide-react';
import { Button, Input, Select } from '@/components/ui';

interface UserFormModalProps {
  isOpen: boolean;
  editingUser: any | null;
  organizations: Array<{ id: string; code: string; name: string }>;
  offices: Array<{ id: string; code: string; name: string }>;
  orgUnits: Array<{ id: string; organization_id: string; code: string; name: string }>;
  positions: Array<{ id: string; organization_id: string; name: string }>;
  roles: Array<{ id: string; name: string; description?: string }>;
  onClose: () => void;
}

export function UserFormModal({
  isOpen,
  editingUser,
  organizations,
  offices,
  orgUnits,
  positions,
  roles,
  onClose,
}: UserFormModalProps) {
  const pageErrors = (usePage().props.errors || {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [loginId, setLoginId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [employeeRef, setEmployeeRef] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [organizationId, setOrganizationId] = useState('');
  const [officeId, setOfficeId] = useState('');
  const [orgUnitId, setOrgUnitId] = useState('');
  const [positionId, setPositionId] = useState('');
  const [role, setRole] = useState('cso');

  useEffect(() => {
    if (!isOpen) return;

    if (editingUser) {
      setName(editingUser.name || '');
      setLoginId(editingUser.login_id || '');
      setEmail(editingUser.email || '');
      setPassword('');
      setStatus(editingUser.status || 'ACTIVE');
      setOrganizationId(editingUser.organization_id || organizations[0]?.id || '');
      setOfficeId(editingUser.office_id || offices[0]?.id || '');
      setOrgUnitId(editingUser.org_unit_id || orgUnits[0]?.id || '');
      setPositionId(editingUser.position_id || positions[0]?.id || '');
      setRole(editingUser.roles?.[0] || 'cso');
    } else {
      setName('');
      setLoginId('');
      setEmail('');
      setPassword('password123');
      setEmployeeRef('');
      setStatus('ACTIVE');
      setOrganizationId(organizations[0]?.id || '');
      setOfficeId(offices[0]?.id || '');
      setOrgUnitId(orgUnits[0]?.id || '');
      setPositionId(positions[0]?.id || '');
      setRole('cso');
    }
  }, [isOpen, editingUser, organizations, offices, orgUnits, positions]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (editingUser) {
      router.put(
        `/admin/users/${editingUser.id}`,
        {
          name,
          email,
          password: password || null,
          status,
          organization_id: organizationId,
          office_id: officeId,
          org_unit_id: orgUnitId,
          position_id: positionId,
          role,
        },
        {
          preserveScroll: true,
          onSuccess: () => {
            setSubmitting(false);
            onClose();
          },
          onError: () => setSubmitting(false),
        }
      );
    } else {
      router.post(
        '/admin/users',
        {
          name,
          login_id: loginId,
          email,
          password,
          employee_ref: employeeRef,
          organization_id: organizationId,
          office_id: officeId,
          org_unit_id: orgUnitId,
          position_id: positionId,
          role,
        },
        {
          preserveScroll: true,
          onSuccess: () => {
            setSubmitting(false);
            onClose();
          },
          onError: () => setSubmitting(false),
        }
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-blue-100 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-zinc-100">
          <h3 className="text-base font-black text-[#002244] flex items-center gap-2">
            {editingUser ? (
              <UserCog className="w-4 h-4 text-[#0074CC]" />
            ) : (
              <UserPlus className="w-4 h-4 text-[#0074CC]" />
            )}
            <span>{editingUser ? 'Edit Pengguna & Mutasi Penempatan' : 'Tambah Pengguna & Penempatan Baru'}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pengguna"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Nama Lengkap Petugas <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Briptu Dimas Pratama"
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Login ID / Username <span className="text-red-500">*</span>
            </label>
            <Input
              required
              disabled={Boolean(editingUser)}
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="dimas.pratama"
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Email Dinas <span className="text-red-500">*</span>
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dimas@samsat.jatimprov.go.id"
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              {editingUser ? 'Password Baru (Opsional)' : (
                <>Password Awal <span className="text-red-500">*</span></>
              )}
            </label>
            <Input
              type="password"
              required={!editingUser}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={editingUser ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter'}
            />
          </div>

          {!editingUser && (
            <div>
              <label className="font-bold text-zinc-700 block mb-1">
                NIP / NRP Pegawai <span className="text-red-500">*</span>
              </label>
              <Input
                required
                value={employeeRef}
                onChange={(e) => setEmployeeRef(e.target.value)}
                placeholder="POL-199801012020"
              />
            </div>
          )}

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Role Wewenang (RBAC) <span className="text-red-500">*</span>
            </label>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              options={roles.map((r) => ({
                value: r.name,
                label: r.description ? `${r.name} (${r.description})` : r.name,
              }))}
            />
          </div>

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
            <label className="font-bold text-zinc-700 block mb-1">
              Penempatan Kantor Samsat <span className="text-red-500">*</span>
            </label>
            <Select
              value={officeId}
              onChange={(e) => setOfficeId(e.target.value)}
              options={offices.map((o) => ({ value: o.id, label: o.name }))}
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Unit Kerja / Loket <span className="text-red-500">*</span>
            </label>
            <Select
              value={orgUnitId}
              onChange={(e) => setOrgUnitId(e.target.value)}
              options={orgUnits.map((u) => ({ value: u.id, label: u.name }))}
            />
          </div>

          <div>
            <label className="font-bold text-zinc-700 block mb-1">
              Jabatan <span className="text-red-500">*</span>
            </label>
            <Select
              value={positionId}
              onChange={(e) => setPositionId(e.target.value)}
              options={positions.map((p) => ({ value: p.id, label: p.name }))}
            />
          </div>

          {editingUser && (
            <div>
              <label className="font-bold text-zinc-700 block mb-1">Status Akun</label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                options={[
                  { value: 'ACTIVE', label: 'AKTIF' },
                  { value: 'SUSPENDED', label: 'DITANGGUHKAN' },
                ]}
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
            {editingUser ? 'Simpan Perubahan' : 'Simpan Pengguna'}
          </Button>
        </div>
      </form>
    </div>
  );
}
