import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
  Building2,
  MapPin,
  Clock,
  Users,
  Shield,
  Layers,
  CheckCircle2,
  Globe,
  Briefcase,
  ChevronRight,
  Plus,
  Pencil,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import {
  Button,
  Badge,
} from '@/components/ui';
import { OrganizationFormModal } from './components/OrganizationFormModal';

interface OrgItem {
  id: string;
  code: string;
  name: string;
  type: string;
  is_active: boolean;
  units_count: number;
  employees_count: number;
}

interface OfficeItem {
  id: string;
  code: string;
  name: string;
  region_name: string;
  address: string;
  timezone: string;
  service_hours: Record<string, string> | null;
  is_active: boolean;
  assignments_count: number;
  organizations: Array<{ code: string; name: string }>;
}

interface UnitItem {
  id: string;
  code: string;
  name: string;
  organization_name: string;
  organization_code: string;
  parent_name: string;
  is_active: boolean;
  assignments_count: number;
}

interface OrganizationProps {
  organizations: OrgItem[];
  offices: OfficeItem[];
  units: UnitItem[];
  regions: Array<{ id: string; code: string; name: string; level: string }>;
  canManage: boolean;
}

export default function OrganizationIndex({
  organizations,
  offices,
  units,
  regions,
  canManage,
}: OrganizationProps) {
  const [activeTab, setActiveTab] = useState<'offices' | 'orgs' | 'units'>('offices');
  const [searchFilter, setSearchFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'office' | 'unit'>('office');
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const openCreateModal = (mode: 'office' | 'unit') => {
    setModalMode(mode);
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEditModal = (mode: 'office' | 'unit', item: any) => {
    setModalMode(mode);
    setEditingItem(item);
    setModalOpen(true);
  };

  const filteredOffices = offices.filter(
    (off) =>
      off.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      off.code.toLowerCase().includes(searchFilter.toLowerCase()) ||
      off.address.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <AppShellLayout title="Master Organisasi & Wilayah">
      <Head title="Master Organisasi & Kantor Samsat - SAPA Samsat" />

      <div className="w-full max-w-full mx-auto space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#001D4A] via-[#002B5B] to-[#004B87] rounded-3xl p-5 sm:p-6 text-white shadow-md border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30">
                Struktur Wilayah & Tripartit
              </span>
              <span className="text-xs text-blue-200">Samsat Terpadu Jawa Timur</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Building2 className="w-6 h-6 text-cyan-400" />
              Master Organisasi, Kantor & Unit Kerja
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl">
              Integrasi entitas pembina Samsat (Polri, Bapenda, Jasa Raharja), jaringan kantor Samsat se-Jawa Timur, dan unit kerja operasional loket.
            </p>
          </div>
          {canManage && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                variant="primary"
                size="sm"
                onClick={() => openCreateModal('office')}
                leftIcon={<Plus className="w-4 h-4" />}
                className="bg-amber-400 hover:bg-amber-300 text-[#001D4A] border-0"
              >
                Tambah Kantor
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openCreateModal('unit')}
                leftIcon={<Plus className="w-4 h-4" />}
                className="bg-white/15 hover:bg-white/25 text-white border-white/20"
              >
                Tambah Unit
              </Button>
            </div>
          )}
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-zinc-200/80 shadow-xs">
          <button
            onClick={() => setActiveTab('offices')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'offices'
                ? 'bg-[#001D4A] text-white shadow-xs'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <Building2 className="w-4 h-4 text-cyan-400" />
            <span>Kantor Samsat Terpadu ({offices.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orgs')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'orgs'
                ? 'bg-[#001D4A] text-white shadow-xs'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <Shield className="w-4 h-4 text-amber-400" />
            <span>Instansi Pembina Tripartit ({organizations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('units')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'units'
                ? 'bg-[#001D4A] text-white shadow-xs'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Unit Kerja Loket ({units.length})</span>
          </button>
        </div>

        {/* TAB 1: DAFTAR KANTOR SAMSAT */}
        {activeTab === 'offices' && (
          <div className="space-y-4">
            <div className="bg-white p-3.5 rounded-2xl border border-zinc-200/80 shadow-xs flex items-center gap-3">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Cari nama kantor, kode, atau alamat..."
                className="w-full text-xs px-3 py-2 rounded-xl border border-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredOffices.map((office) => (
                <motion.div
                  key={office.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-xs hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-blue-50 text-blue-900 border border-blue-200">
                        {office.code}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        AKTIF OPERASIONAL
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-zinc-900 leading-snug">
                      {office.name}
                    </h3>

                    <div className="flex items-start gap-1.5 text-xs text-zinc-500">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <span>{office.address}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-zinc-600 bg-zinc-50 p-2 rounded-xl">
                      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Jam Layanan: Senin - Jumat (08:00 - 15:00 WIB)</span>
                    </div>

                    <div className="pt-1">
                      <span className="text-[10px] font-bold text-zinc-400 block mb-1">Unsur Tripartit Hadir:</span>
                      <div className="flex flex-wrap gap-1">
                        {office.organizations.map((org) => (
                          <span
                            key={org.code}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700"
                          >
                            {org.code}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 mt-4 flex items-center justify-between text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-zinc-400" />
                      {office.assignments_count} Petugas Aktif
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-blue-700 font-semibold">{office.region_name}</span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => openEditModal('office', office)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0074CC] font-bold transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: INSTANSI PEMBINA */}
        {activeTab === 'orgs' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {organizations.map((org) => (
              <div
                key={org.id}
                className="bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-black px-2.5 py-1 rounded-lg bg-blue-900 text-white">
                      {org.code}
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      LEMBAGA NEGARA
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-zinc-900">{org.name}</h3>
                    <p className="text-xs text-zinc-500 mt-1">
                      Instansi pembina penyelenggara Samsat terpadu berwenang sesuai regulasi tripartit.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-zinc-100 text-xs text-zinc-600">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Struktur Unit:</span>
                      <span className="font-bold text-zinc-800">{org.units_count} Unit Kerja</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Total Personel:</span>
                      <span className="font-bold text-zinc-800">{org.employees_count} Pegawai</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-zinc-100">
                  <span className="text-[10px] text-zinc-400 block mb-1">Kewenangan Tripartit:</span>
                  <div className="text-xs font-semibold text-blue-900">
                    {org.code === 'POLRI' && 'Regident, Verifikasi Dokumen BPKB & STNK, Blokir Nopol'}
                    {org.code === 'BAPENDA' && 'Penetapan & Penagihan PKB, BBNKB, dan Opsen Pajak Daerah'}
                    {org.code === 'JASA_RAHARJA' && 'Pengelolaan SWDKLLJ & Perlindungan Dana Kecelakaan'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: UNIT KERJA LOKET */}
        {activeTab === 'units' && (
          <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200/80 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Kode Unit</th>
                    <th className="px-4 py-3">Nama Unit Kerja / Loket</th>
                    <th className="px-4 py-3">Instansi Induk</th>
                    <th className="px-4 py-3">Unit Atasan</th>
                    <th className="px-4 py-3">Petugas Bertugas</th>
                    <th className="px-4 py-3">Status</th>
                    {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {units.map((unit) => (
                    <tr key={unit.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-blue-900">{unit.code}</td>
                      <td className="px-4 py-3 font-bold text-zinc-900">{unit.name}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-zinc-100 text-zinc-700">
                          {unit.organization_name} ({unit.organization_code})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-500">{unit.parent_name}</td>
                      <td className="px-4 py-3 font-semibold text-zinc-800">{unit.assignments_count} Pegawai</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          unit.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                        }`}>
                          {unit.is_active ? 'AKTIF' : 'NONAKTIF'}
                        </span>
                      </td>
                      {canManage && (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditModal('unit', unit)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0074CC] font-bold transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <OrganizationFormModal
        isOpen={modalOpen}
        mode={modalMode}
        editingItem={editingItem}
        regions={regions}
        organizations={organizations}
        units={units}
        onClose={() => setModalOpen(false)}
      />
    </AppShellLayout>
  );
}
