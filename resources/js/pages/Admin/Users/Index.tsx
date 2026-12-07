import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Lock,
  Clock,
  UserCheck,
  UserX,
  ShieldAlert,
  UserPlus,
  Pencil,
  Power,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import {
  Button,
  Pagination,
} from '@/components/ui';
import { UserFormModal } from './components/UserFormModal';

interface UserItem {
  id: string;
  login_id: string;
  name: string;
  email: string;
  status: string;
  mfa_enabled: boolean;
  last_login_at: string;
  employee_ref: string;
  organization_name: string;
  organization_code: string;
  roles: string[];
  active_office: string;
  active_position: string;
}

interface UsersProps {
  users: {
    data: UserItem[];
    current_page: number;
    last_page: number;
    total: number;
  };
  stats: {
    total_users: number;
    active_users: number;
    suspended_users: number;
    mfa_active: number;
  };
  canManage: boolean;
  organizations: Array<{ id: string; code: string; name: string }>;
  offices: Array<{ id: string; code: string; name: string }>;
  orgUnits: Array<{ id: string; organization_id: string; code: string; name: string }>;
  positions: Array<{ id: string; organization_id: string; name: string }>;
  roles: Array<{ id: string; name: string; description?: string }>;
  filters: {
    role?: string;
    status?: string;
    search?: string;
  };
}

export default function UsersIndex({
  users,
  stats,
  canManage,
  organizations,
  offices,
  orgUnits,
  positions,
  roles,
  filters,
}: UsersProps) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  const openCreateModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user: UserItem) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleToggleStatus = (userId: string) => {
    router.patch(`/admin/users/${userId}/toggle-status`, {}, { preserveScroll: true });
  };

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/admin/users',
      { ...filters, search: searchTerm.trim() || undefined },
      { preserveState: true }
    );
  };

  const applyFilter = (key: string, value: string | null) => {
    const nextFilters = { ...filters, [key]: value };
    Object.keys(nextFilters).forEach((k) => {
      if (!nextFilters[k as keyof typeof nextFilters]) {
        delete nextFilters[k as keyof typeof nextFilters];
      }
    });
    router.get('/admin/users', nextFilters, { preserveState: true });
  };

  return (
    <AppShellLayout title="Manajemen Pengguna">
      <Head title="Manajemen Pengguna & Penempatan - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002D62] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30">
                Pusat Otorisasi & Akun
              </span>
              <span className="text-xs text-blue-200">Samsat Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-cyan-400" />
              Manajemen Pengguna & Penempatan Petugas
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Pengelolaan akun petugas tripartit (Polri, Bapenda, Jasa Raharja), role RBAC Spatie, penempatan kantor aktif, dan keamanan MFA.
            </p>
          </div>
          {canManage && (
            <Button
              variant="primary"
              size="md"
              onClick={openCreateModal}
              leftIcon={<UserPlus className="w-4 h-4" />}
              className="bg-amber-400 hover:bg-amber-300 text-[#001D4A] border-0 shrink-0"
            >
              Tambah Pengguna
            </Button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs font-semibold mb-1">
              <span>Total Pengguna</span>
              <Users className="w-4 h-4 text-zinc-400" />
            </div>
            <div className="text-2xl font-black text-zinc-800">{stats.total_users}</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Semua akun terdaftar</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs bg-emerald-50/20">
            <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold mb-1">
              <span>Akun Aktif</span>
              <UserCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-700">{stats.active_users}</div>
            <div className="text-[11px] text-emerald-500 mt-0.5">Dapat login & bertugas</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-xs bg-rose-50/20">
            <div className="flex items-center justify-between text-rose-700 text-xs font-semibold mb-1">
              <span>Ditangguhkan</span>
              <UserX className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-700">{stats.suspended_users}</div>
            <div className="text-[11px] text-rose-500 mt-0.5">Akses dinonaktifkan</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-xs bg-blue-50/20">
            <div className="flex items-center justify-between text-blue-700 text-xs font-semibold mb-1">
              <span>MFA Aktif</span>
              <ShieldCheck className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-blue-700">{stats.mfa_active}</div>
            <div className="text-[11px] text-blue-500 mt-0.5">Verifikasi 2 langkah</div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <form onSubmit={applySearch} className="flex-1 flex items-center gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama, login ID, atau email..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <Button type="submit" className="text-xs h-9 px-3 bg-[#0074CC] hover:bg-blue-700 text-white">
              Cari
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-500 flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" /> Status:
            </span>
            <button
              onClick={() => applyFilter('status', null)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                !filters.status ? 'bg-blue-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => applyFilter('status', 'ACTIVE')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filters.status === 'ACTIVE' ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Aktif
            </button>
            <button
              onClick={() => applyFilter('status', 'SUSPENDED')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filters.status === 'SUSPENDED' ? 'bg-rose-600 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Ditangguhkan
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200/80 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3">Nama & Login ID</th>
                  <th className="px-4 py-3">Instansi Induk</th>
                  <th className="px-4 py-3">Kantor & Jabatan Aktif</th>
                  <th className="px-4 py-3">Role Wewenang</th>
                  <th className="px-4 py-3">Keamanan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Terakhir Login</th>
                  {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.data.length === 0 ? (
                  <tr>
                    <td colSpan={canManage ? 8 : 7} className="px-4 py-8 text-center text-zinc-500">
                      Tidak ada data pengguna yang cocok dengan kriteria filter.
                    </td>
                  </tr>
                ) : (
                  users.data.map((user) => (
                    <tr key={user.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-zinc-900">{user.name}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">@{user.login_id} • {user.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-blue-900">{user.organization_code}</span>
                        <div className="text-[10px] text-zinc-500">{user.organization_name}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-zinc-800">{user.active_office}</div>
                        <div className="text-[10px] text-zinc-500">{user.active_position}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {user.roles.map((r) => (
                            <span key={r} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800">
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {user.mfa_enabled ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            MFA AKTIF
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-600 w-fit block">
                            MFA Standard
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          user.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {user.status === 'ACTIVE' ? 'AKTIF' : 'DITANGGUHKAN'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-500 text-[11px] whitespace-nowrap">
                        {user.last_login_at}
                      </td>
                      {canManage && (
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(user)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0074CC] font-bold transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(user.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                                user.status === 'ACTIVE'
                                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              <Power className="w-3 h-3" />
                              <span>{user.status === 'ACTIVE' ? 'Tangguhkan' : 'Aktifkan'}</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {users.last_page > 1 && (
            <div className="p-4 border-t border-zinc-100">
              <Pagination
                currentPage={users.current_page}
                totalPages={users.last_page}
                onPageChange={(page) => {
                  router.get('/admin/users', { ...filters, page }, { preserveState: true });
                }}
              />
            </div>
          )}
        </div>
      </div>

      <UserFormModal
        isOpen={modalOpen}
        editingUser={editingUser}
        organizations={organizations}
        offices={offices}
        orgUnits={orgUnits}
        positions={positions}
        roles={roles}
        onClose={() => setModalOpen(false)}
      />
    </AppShellLayout>
  );
}
