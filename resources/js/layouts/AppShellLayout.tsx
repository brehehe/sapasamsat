import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  FileEdit,
  Search,
  BookOpen,
  Layers,
  Calendar,
  Smile,
  BarChart2,
  Cpu,
  Award,
  FileSpreadsheet,
  Users,
  Database,
  Settings,
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  User,
  ShieldCheck,
  ShieldAlert,
  Building2,
  CheckSquare,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Download,
  Clock,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { PageProps, Assignment } from '@/types';
import { ToastAlert } from '@/components/feedback/ToastAlert';
import { useToast } from '@/hooks/useToast';
import {
  Modal,
  Button,
  Badge,
  Card,
  Avatar,
} from '@/components/ui';
import {
  JadwalModal,
  AnalitikModal,
  DataMiningModal,
  MeritModal,
  LaporanModal,
  PenggunaModal,
  IntegrasiModal,
  PengaturanModal,
} from '@/components/modals';

interface AppShellLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AppShellLayout({ children, title }: AppShellLayoutProps) {
  const { auth, active_assignment, available_assignments } = usePage<PageProps>().props;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [assignmentDropdownOpen, setAssignmentDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<
    'jadwal' | 'analitik' | 'datamining' | 'merit' | 'laporan' | 'pengguna' | 'integrasi' | 'pengaturan' | null
  >(null);
  const { info, success } = useToast();

  const user = auth?.user;
  const userRoles = (auth as any)?.roles ?? user?.roles ?? [];
  const rawName = user?.name ?? 'Admin Pusat';
  const displayName = (rawName === 'Dr. Budi Winarno' || rawName === 'budi.winarno' || rawName === 'admin') ? 'Admin Pusat' : rawName;
  const rawRole = userRoles[0];
  const displayRole = (!rawRole || rawRole === 'super_admin' || displayName === 'Admin Pusat')
    ? 'ADMIN PUSAT'
    : (rawRole === 'pimpinan_provinsi' ? 'PIMPINAN JATIM' : rawRole.replace(/_/g, ' ').toUpperCase());
  const currentPath = window.location.pathname;

  const hasAnyRole = (allowed: string[]) =>
    userRoles.length === 0 || userRoles.some((r: string) => allowed.includes(r));

  const canCreateTicket = hasAnyRole(['super_admin', 'admin_provinsi', 'kepala_samsat', 'admin_samsat', 'supervisor_cso', 'cso']);
  const canViewTickets = hasAnyRole(['super_admin', 'pimpinan_provinsi', 'pimpinan_instansi', 'admin_provinsi', 'koordinator_wilayah', 'kepala_samsat', 'admin_samsat', 'supervisor_cso', 'cso', 'auditor']);
  const canViewTasks = hasAnyRole(['super_admin', 'kepala_samsat', 'supervisor_cso', 'cso', 'pic']);
  const canViewEscalations = hasAnyRole(['super_admin', 'pimpinan_provinsi', 'pimpinan_instansi', 'koordinator_wilayah', 'kepala_samsat', 'supervisor_cso']);
  const canViewAnalytics = hasAnyRole(['super_admin', 'pimpinan_provinsi', 'pimpinan_instansi', 'admin_provinsi', 'koordinator_wilayah', 'kepala_samsat', 'supervisor_cso']);
  const canViewReports = hasAnyRole(['super_admin', 'pimpinan_provinsi', 'pimpinan_instansi', 'admin_provinsi', 'koordinator_wilayah', 'kepala_samsat', 'supervisor_cso', 'auditor']);
  const canManageOrgUsers = hasAnyRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat']);
  const canViewAudit = hasAnyRole(['super_admin', 'admin_provinsi', 'auditor']);
  const canViewIntegration = hasAnyRole(['super_admin', 'admin_provinsi', 'kepala_samsat', 'supervisor_cso', 'pic']);
  const canManageSettings = hasAnyRole(['super_admin', 'admin_provinsi']);
  const showManagementGroup = canViewAnalytics || canViewReports || canManageOrgUsers || canViewAudit || canViewIntegration || canManageSettings;

  const handleLogout = () => {
    router.post('/logout');
  };

  const handleSwitchAssignment = (assignmentId: string) => {
    router.post(
      '/assignment/switch',
      { assignment_id: assignmentId },
      {
        onSuccess: () => setAssignmentDropdownOpen(false),
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EBF2FA] text-zinc-900 font-sans antialiased">
      {/* 1. TOPBAR HEADER SAMSAT (PRESISI DENGAN desktop-dashboard.png & ASSET LATAR RESMI) */}
      <header className="sticky top-0 z-50 relative text-white shadow-md border-b border-blue-900/40 w-full bg-[#003875]">
        {/* Background Image Asset Resmi (c83d270a / header-bg.jpg) */}
        <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
          <img
            src="/mockup/branding/header-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
          {/* Subtle gradient vignette to guarantee sharp, accessible contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/30 via-transparent to-blue-950/30" />
        </div>

        <div className="relative z-10 w-full max-w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Sisi Kiri: Logo SAPA Samsat + 4 Lambang Instansi */}
            <div className="flex items-center gap-3 sm:gap-6">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden p-2 rounded-lg text-white/90 hover:bg-white/10 focus:outline-none"
                aria-label="Buka menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              <Link href="/dashboard" className="flex items-center gap-3">
                <img
                  src="/mockup/logos/logo_sapa_samsat_hd.png"
                  alt="SAPA Samsat"
                  className="h-10 sm:h-12 w-auto object-contain drop-shadow-md"
                />
              </Link>

              {/* Lambang Mitra Pembina Samsat HD Transparent */}
              <div className="hidden lg:flex items-center gap-2.5 pl-3 border-l border-white/20">
                <img
                  src="/mockup/logos/logo_polisi_lalu_lintas_polda_jatim_hd.png"
                  alt="Polisi Lalu Lintas"
                  className="h-8 sm:h-9 w-auto object-contain drop-shadow-xs"
                />
                <img
                  src="/mockup/logos/logo_jawa_timur_shield_hd.png"
                  alt="Jawa Timur"
                  className="h-8 sm:h-9 w-auto object-contain drop-shadow-xs"
                />
                <img
                  src="/mockup/logos/logo_pemprov_jawa_timur_hd.png"
                  alt="Pemprov Jatim"
                  className="h-8 sm:h-9 w-auto object-contain drop-shadow-xs"
                />
                <img
                  src="/mockup/logos/logo_jasa_raharja_hd.png"
                  alt="Jasa Raharja"
                  className="h-8 sm:h-9 w-auto object-contain drop-shadow-xs"
                />
              </div>
            </div>

            {/* Bagian Tengah: Teks SAPA SAMSAT + Slogan Kuning (Deep Navy Ultra-Crisp Kontras Tinggi Sesuai Mockup) */}
            <div className="hidden md:flex flex-col items-center select-none py-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xl lg:text-2xl font-black italic tracking-tight text-[#001D4A] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
                  SAPA <span className="text-[#004B87]">SAMSAT</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#002244] font-black tracking-wide drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                Sistem Aduan, Pelayanan, dan Analisa (SAPA) Samsat
              </p>
              <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 text-[#001D4A] text-[10px] lg:text-[11px] font-black shadow-xs whitespace-nowrap">
                <span>Respons Cepat • Solusi Tepat • Layanan Lebih Baik</span>
              </div>
            </div>

            {/* Sisi Kanan: Lonceng Notifikasi + Profil Pengguna (Mewah & Elegan) */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Notifikasi Lonceng */}
              <div className="relative">
                <motion.button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    if (assignmentDropdownOpen) setAssignmentDropdownOpen(false);
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative p-2 rounded-full bg-blue-950/50 hover:bg-blue-950/70 backdrop-blur-md text-white border border-white/30 transition-all cursor-pointer shadow-md shadow-blue-950/20"
                  aria-label="Pemberitahuan Layanan"
                >
                  <Bell className="w-5 h-5 text-white" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#005AA3] shadow-xs animate-pulse">
                    3
                  </span>
                </motion.button>

                {notificationsOpen && (
                  <div
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setNotificationsOpen(false)}
                  />
                )}
                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      key="notifications-dropdown-menu"
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-full mt-2.5 w-80 bg-white/98 backdrop-blur-xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,25,70,0.25)] border border-blue-100/90 py-3.5 z-50 text-zinc-800"
                    >
                      <div className="px-4 pb-2.5 border-b border-zinc-100 flex items-center justify-between">
                        <span className="font-black text-xs text-[#002244] flex items-center gap-1.5">
                          <Bell className="w-3.5 h-3.5 text-blue-700" />
                          <span>Pemberitahuan Layanan</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800">
                          3 Baru
                        </span>
                      </div>
                      <div className="py-1 text-xs divide-y divide-zinc-50 max-h-72 overflow-y-auto">
                        <div className="px-4 py-2.5 hover:bg-blue-50/60 transition-colors cursor-pointer group">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-black text-xs text-blue-950 group-hover:text-blue-700">Tiket Baru Masuk</span>
                            <span className="text-[10px] text-zinc-400 font-medium">5m lalu</span>
                          </div>
                          <p className="text-[11px] text-zinc-600 leading-snug">Aduan STNK di Samsat Manyar (#ADN-2026-014572)</p>
                        </div>
                        <div className="px-4 py-2.5 hover:bg-blue-50/60 transition-colors cursor-pointer group">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-black text-xs text-emerald-900 group-hover:text-emerald-700">Verifikasi Berkas</span>
                            <span className="text-[10px] text-zinc-400 font-medium">25m lalu</span>
                          </div>
                          <p className="text-[11px] text-zinc-600 leading-snug">Regident Polri memverifikasi data nopol L 1234 AB</p>
                        </div>
                        <div className="px-4 py-2.5 hover:bg-blue-50/60 transition-colors cursor-pointer group">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-black text-xs text-amber-950 group-hover:text-amber-700">Peringatan SLA</span>
                            <span className="text-[10px] text-zinc-400 font-medium">1j lalu</span>
                          </div>
                          <p className="text-[11px] text-zinc-600 leading-snug">Tiket #ADN-2026-014560 mendekati batas waktu SLA</p>
                        </div>
                      </div>
                      <div className="px-3 pt-2 border-t border-zinc-100 text-center">
                        <button
                          type="button"
                          onClick={() => setNotificationsOpen(false)}
                          className="text-[11px] text-blue-700 hover:text-blue-900 font-bold hover:underline cursor-pointer"
                        >
                          Tandai Semua Sudah Dibaca
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Card & Switcher Dropdown (Mewah, Elegan, Presisi) */}
              <div className="relative">
                <motion.button
                  type="button"
                  onClick={() => {
                    setAssignmentDropdownOpen(!assignmentDropdownOpen);
                    if (notificationsOpen) setNotificationsOpen(false);
                  }}
                  whileHover={{ scale: 1.02, y: -0.5 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2.5 bg-blue-950/50 hover:bg-blue-950/70 active:bg-blue-950/80 backdrop-blur-md px-3 sm:px-3.5 py-1.5 rounded-2xl border border-white/30 text-left transition-all cursor-pointer shadow-md shadow-blue-950/20 group"
                >
                  <div className="w-8 h-8 rounded-full bg-white text-[#002B5C] font-black text-xs flex items-center justify-center shadow-xs ring-2 ring-white/40 group-hover:ring-amber-300/80 transition-all shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col min-w-0 pr-0.5">
                    <span className="text-xs font-black text-white leading-tight drop-shadow-sm truncate max-w-[130px] lg:max-w-[160px]">
                      {displayName}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-300 tracking-wider uppercase leading-tight drop-shadow-xs">
                      {displayRole}
                    </span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-white/90 transition-transform duration-200 shrink-0 ${assignmentDropdownOpen ? 'rotate-180 text-amber-300' : ''}`} />
                </motion.button>

                {assignmentDropdownOpen && (
                  <div
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setAssignmentDropdownOpen(false)}
                  />
                )}
                <AnimatePresence>
                  {assignmentDropdownOpen && (
                    <motion.div
                      key="assignment-dropdown-menu"
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-full mt-2.5 w-80 bg-white/98 backdrop-blur-xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,25,70,0.25)] border border-blue-100/90 py-3 z-50 text-zinc-800 overflow-hidden"
                    >
                      {/* Header Profil Mewah */}
                      <div className="px-4 pb-3 border-b border-zinc-100">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#004B87] via-[#0060B2] to-[#0074CC] text-white font-black text-sm flex items-center justify-center shadow-md shadow-blue-700/25 shrink-0">
                            {displayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-black text-[#002244] truncate">{displayName}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black bg-amber-50 text-amber-900 border border-amber-200/90 uppercase tracking-wide">
                                {displayRole}
                              </span>
                            </div>
                            <p className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold mt-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span>Akun Aktif • Terverifikasi</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Info Penempatan Aktif */}
                      <div className="px-3 py-2">
                        <div className="bg-blue-50/80 rounded-2xl p-2.5 border border-blue-100/90 text-xs space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-zinc-500 font-semibold">
                            <span>Instansi Penugasan:</span>
                            <span className="text-blue-700 font-bold">{active_assignment?.organization?.code ?? 'POLRI • BAPENDA • JR'}</span>
                          </div>
                          <p className="text-xs font-black text-blue-950 truncate">
                            {active_assignment?.office?.name ?? 'Samsat Surabaya Timur (Manyar)'}
                          </p>
                          <p className="text-[10px] text-zinc-500 truncate font-medium">
                            {active_assignment?.position?.name ?? 'Administrator Sistem Pusat'}
                          </p>
                        </div>
                      </div>

                      {/* Switch Penempatan jika ada */}
                      {available_assignments && available_assignments.length > 1 && (
                        <div className="px-3 py-1 border-t border-zinc-100">
                          <p className="px-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 mt-1">
                            Pilih Penempatan Kerja
                          </p>
                          <div className="space-y-1">
                            {available_assignments.map((asgn: Assignment) => (
                              <button
                                key={asgn.id}
                                type="button"
                                onClick={() => handleSwitchAssignment(asgn.id)}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                  asgn.id === active_assignment?.id
                                    ? 'bg-blue-50 border border-blue-200 font-bold text-blue-900'
                                    : 'hover:bg-zinc-50 text-zinc-700'
                                }`}
                              >
                                <div className="min-w-0 pr-2">
                                  <p className="truncate font-semibold">{asgn.office?.name}</p>
                                  <p className="text-[10px] text-zinc-400 truncate">{asgn.position?.name}</p>
                                </div>
                                {asgn.id === active_assignment?.id && (
                                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Menu Navigasi Singkat */}
                      <div className="px-3 py-1.5 border-t border-zinc-100 space-y-0.5 text-xs">
                        <Link
                          href="/dashboard"
                          onClick={() => setAssignmentDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 hover:bg-blue-50/70 hover:text-blue-900 font-semibold transition-colors"
                        >
                          <Home className="w-4 h-4 text-blue-700" />
                          <span>Dashboard Utama</span>
                        </Link>
                        <Link
                          href="/faq-survei"
                          onClick={() => setAssignmentDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 hover:bg-blue-50/70 hover:text-blue-900 font-semibold transition-colors"
                        >
                          <HelpCircle className="w-4 h-4 text-blue-700" />
                          <span>Bantuan & FAQ Layanan</span>
                        </Link>
                      </div>

                      {/* Tombol Logout */}
                      <div className="px-3 pt-1 border-t border-zinc-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-2.5 font-bold transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Keluar dari Aplikasi</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 1.2 TABLET HORIZONTAL SUB-NAVBAR (SESUAI MOCKUP GAMBAR 2: tablet-desktop.png) */}
      <div className="hidden md:flex xl:hidden w-full bg-[#001D4A] px-4 sm:px-6 py-2 text-white items-center gap-2 border-b border-blue-900/40 shadow-xs overflow-x-auto text-xs font-semibold">
        <Link
          href="/dashboard"
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shrink-0 ${
            currentPath === '/dashboard' || currentPath === '/'
              ? 'bg-[#0074CC] text-white font-bold shadow-xs'
              : 'text-blue-200 hover:bg-white/10'
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </Link>

        <Link
          href="/tickets"
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 transition-colors ${
            currentPath.startsWith('/tickets')
              ? 'bg-[#0074CC] text-white font-bold shadow-xs'
              : 'text-blue-200 hover:bg-white/10'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-blue-300" />
          <span>Layanan Samsat</span>
        </Link>

        <Link
          href="/analytics"
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 transition-colors ${
            currentPath.startsWith('/analytics')
              ? 'bg-[#0074CC] text-white font-bold shadow-xs'
              : 'text-blue-200 hover:bg-white/10'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5 text-cyan-300" />
          <span>Dashboard Analitik</span>
        </Link>

        <Link
          href="/integration"
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 transition-colors ${
            currentPath.startsWith('/integration')
              ? 'bg-[#0074CC] text-white font-bold shadow-xs'
              : 'text-blue-200 hover:bg-white/10'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          <span>Integrasi Data</span>
        </Link>

        <Link
          href="/settings"
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 transition-colors ${
            currentPath.startsWith('/settings')
              ? 'bg-[#0074CC] text-white font-bold shadow-xs'
              : 'text-blue-200 hover:bg-white/10'
          }`}
        >
          <Settings className="w-3.5 h-3.5 text-zinc-300" />
          <span>Pengaturan Sistem</span>
        </Link>
      </div>

      {/* 2. BODY CONTAINER: SIDEBAR FULL FLUSH (DOCK KIRI PENUH) + WORKSPACE */}
      <div className="flex-1 w-full max-w-full flex items-stretch">
        {/* SIDEBAR NAVY FULL FLUSH TANPA PADDING LUAR (DOCK KIRI PRESISI SESUAI MOCKUP) */}
        <aside className="hidden xl:flex flex-col w-56 2xl:w-60 shrink-0 bg-[#001D4A] text-white p-3.5 self-stretch border-r border-blue-950/80 justify-between">
          {/* Menu Beranda */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all mb-3 ${
              currentPath === '/dashboard' || currentPath === '/'
                ? 'bg-[#0074CC] text-white shadow-sm'
                : 'text-blue-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Beranda</span>
          </Link>

          {/* GRUP 1: Layanan SAPA SAMSAT */}
          <div className="mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/80 px-2 block mb-1.5">
              Layanan SAPA SAMSAT
            </span>
            <div className="space-y-0.5 text-xs">
              {canCreateTicket && (
                <Link
                  href="/tickets/create"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath === '/tickets/create'
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <FileEdit className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                  <span className="truncate">Buat Aduan / Konsultasi</span>
                </Link>
              )}
              <Link
                href="/tickets/status"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                  currentPath === '/tickets/status'
                    ? 'bg-blue-600 font-bold text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                <span className="truncate">Cek Status Aduan</span>
              </Link>
              <Link
                href="/faq-survei"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                  currentPath === '/faq-survei'
                    ? 'bg-blue-600 font-bold text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                <span className="truncate">Basis Pengetahuan (FAQ)</span>
              </Link>
              {canViewTickets && (
                <Link
                  href="/tickets"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath === '/tickets'
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                  <span className="truncate">Layanan Samsat</span>
                </Link>
              )}
              {canViewTasks && (
                <Link
                  href="/tasks"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath.startsWith('/tasks')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                  <span className="truncate">Tugas PIC Instansi</span>
                </Link>
              )}
              {canViewEscalations && (
                <Link
                  href="/escalations"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath.startsWith('/escalations')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Monitoring Eskalasi</span>
                </Link>
              )}
              <Link
                href="/service-schedule"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                  currentPath.startsWith('/service-schedule')
                    ? 'bg-blue-600 font-bold text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                <span className="truncate">Jadwal &amp; Info Layanan</span>
              </Link>
              <Link
                href="/e-pedoman"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                  currentPath.startsWith('/e-pedoman')
                    ? 'bg-blue-600 font-bold text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span className="truncate">E-Pedoman (Flipbook)</span>
              </Link>
              <Link
                href="/ikm"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                  currentPath.startsWith('/ikm')
                    ? 'bg-blue-600 font-bold text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Smile className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">Survei Kepuasan (IKM)</span>
              </Link>
            </div>
          </div>

          {/* GRUP 2: Manajemen & Analitik */}
          {showManagementGroup && (
          <div className="mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/80 px-2 block mb-1.5">
              Manajemen &amp; Analitik
            </span>
            <div className="space-y-0.5 text-xs">
              {canViewAnalytics && (
                <>
                  <Link
                    href="/analytics"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      currentPath.startsWith('/analytics')
                        ? 'bg-blue-600 font-bold text-white shadow-xs'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <BarChart2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">Dashboard Analitik</span>
                  </Link>
                  <Link
                    href="/data-mining"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      currentPath.startsWith('/data-mining')
                        ? 'bg-blue-600 font-bold text-white shadow-xs'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">Data Mining System</span>
                  </Link>
                  <Link
                    href="/merit-system"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      currentPath.startsWith('/merit-system')
                        ? 'bg-blue-600 font-bold text-white shadow-xs'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="truncate">Merit System Petugas</span>
                  </Link>
                </>
              )}
              {canViewReports && (
                <Link
                  href="/reports"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath.startsWith('/reports')
                      ? 'bg-blue-600 font-bold text-white shadow-xs'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span className="truncate">Laporan &amp; Analisa</span>
                </Link>
              )}
              {canManageOrgUsers && (
                <>
                  <Link
                    href="/organization"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      currentPath.startsWith('/organization')
                        ? 'bg-blue-600 font-bold text-white shadow-xs'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">Master Organisasi</span>
                  </Link>
                  <Link
                    href="/admin/users"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      currentPath.startsWith('/admin/users')
                        ? 'bg-blue-600 font-bold text-white shadow-xs'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">Manajemen Pengguna</span>
                  </Link>
                  <Link
                    href="/admin/faqs"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      currentPath.startsWith('/admin/faqs')
                        ? 'bg-blue-600 font-bold text-white shadow-xs'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">Master FAQ</span>
                  </Link>
                </>
              )}
              {canViewAudit && (
                <Link
                  href="/admin/audit-logs"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath.startsWith('/admin/audit-logs')
                      ? 'bg-blue-600 font-bold text-white shadow-xs'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Audit Log Sistem</span>
                </Link>
              )}
              {canViewIntegration && (
                <Link
                  href="/integration"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath.startsWith('/integration')
                      ? 'bg-blue-600 font-bold text-white shadow-xs'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Integrasi Data Samsat</span>
                </Link>
              )}
              {canManageSettings && (
                <Link
                  href="/settings"
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                    currentPath.startsWith('/settings')
                      ? 'bg-blue-600 font-bold text-white shadow-xs'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="truncate">Pengaturan Sistem</span>
                </Link>
              )}
            </div>
          </div>
          )}

          {/* PANEL BAWAH: DATA TERINTEGRASI */}
          <div className="mt-auto pt-2.5 border-t border-blue-900/60">
            <Link
              href="/integration"
              className="block p-2.5 rounded-xl bg-gradient-to-b from-[#002D62] to-[#001D4A] border border-blue-800/40 hover:border-cyan-400/50 transition-all text-center cursor-pointer shadow-xs group"
            >
              <div className="w-7 h-7 mx-auto mb-1 text-cyan-400 flex items-center justify-center">
                <Database className="w-5 h-5 animate-pulse" />
              </div>
              <span className="text-[11px] font-bold text-white block mb-0.5">
                Data Terintegrasi
              </span>
              <ul className="text-[9.5px] text-blue-200/90 text-left space-y-0.5 pl-1.5 leading-snug">
                <li>• Regident (Polri)</li>
                <li>• Pajak Daerah (Bapenda)</li>
                <li>• Jasa Raharja</li>
                <li>• Layanan Publik Lainnya</li>
              </ul>
            </Link>
          </div>
        </aside>

        {/* MOBILE DRAWER */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, x: -280 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -280 }}
              className="xl:hidden fixed inset-y-0 left-0 w-72 bg-[#001D4A] text-white p-5 z-50 shadow-2xl flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <img
                  src="/mockup/logos/logo_sapa_samsat_hd.png"
                  alt="SAPA Samsat"
                  className="h-10 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-md text-zinc-300 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5 text-xs">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl bg-blue-600 font-bold flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span>Beranda</span>
                </Link>
                <Link
                  href="/tickets"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-2"
                >
                  <Layers className="w-4 h-4 text-blue-300" />
                  <span>Layanan Samsat</span>
                </Link>
                <Link
                  href="/tasks"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-2"
                >
                  <CheckSquare className="w-4 h-4 text-blue-300" />
                  <span>Tugas PIC Instansi</span>
                </Link>
                <Link
                  href="/escalations"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-300" />
                  <span>Monitoring Eskalasi</span>
                </Link>
                <Link
                  href="/tickets/create"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-2"
                >
                  <FileEdit className="w-4 h-4 text-blue-300" />
                  <span>Buat Aduan / Konsultasi</span>
                </Link>
                <Link
                  href="/tickets/status"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-2"
                >
                  <Search className="w-4 h-4 text-blue-300" />
                  <span>Cek Status Aduan</span>
                </Link>
                <Link
                  href="/faq-survei"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-blue-300" />
                  <span>FAQ & Survei Kepuasan</span>
                </Link>
                <div className="pt-2 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/80 px-2.5 block mb-1">
                    Manajemen & Analitik
                  </span>
                </div>

                <Link
                  href="/analytics"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/analytics')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <BarChart2 className="w-4 h-4 text-cyan-300" />
                  <span>Dashboard Analitik</span>
                </Link>

                <Link
                  href="/data-mining"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/data-mining')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Cpu className="w-4 h-4 text-cyan-300" />
                  <span>Data Mining System</span>
                </Link>

                <Link
                  href="/merit-system"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/merit-system')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>Merit System Petugas</span>
                </Link>

                <Link
                  href="/reports"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/reports')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-cyan-300" />
                  <span>Laporan & Analisa</span>
                </Link>

                <Link
                  href="/organization"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/organization')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-cyan-300" />
                  <span>Master Organisasi</span>
                </Link>

                <Link
                  href="/admin/users"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/admin/users')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Users className="w-4 h-4 text-cyan-300" />
                  <span>Manajemen Pengguna</span>
                </Link>

                <Link
                  href="/admin/faqs"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/admin/faqs')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-cyan-300" />
                  <span>Master FAQ</span>
                </Link>

                <Link
                  href="/admin/audit-logs"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/admin/audit-logs')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Audit Log Sistem</span>
                </Link>

                <Link
                  href="/integration"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/integration')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span>Integrasi Data Samsat</span>
                </Link>

                <Link
                  href="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/settings')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Settings className="w-4 h-4 text-zinc-400" />
                  <span>Pengaturan Sistem</span>
                </Link>

                <Link
                  href="/e-pedoman"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/e-pedoman')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-cyan-300" />
                  <span>E-Pedoman (Flipbook)</span>
                </Link>

                <Link
                  href="/service-schedule"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/service-schedule')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-blue-300" />
                  <span>Jadwal &amp; Info Layanan</span>
                </Link>

                <Link
                  href="/ikm"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-xl flex items-center gap-2 ${
                    currentPath.startsWith('/ikm')
                      ? 'bg-blue-600 font-bold text-white'
                      : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Smile className="w-4 h-4 text-amber-300" />
                  <span>Survei Kepuasan (IKM)</span>
                </Link>
              </nav>

              <div className="mt-auto pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 p-2.5 text-xs font-bold text-red-400 hover:bg-red-950/40 rounded-xl"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MAIN WORKSPACE CONTENT: PADDING MANDIRI UNTUK KARTU & KONTEN */}
        <main className="flex-1 min-w-0 p-3.5 sm:p-4.5 lg:p-5 bg-[#F0F6FD]">
          {children}
        </main>
      </div>

      {/* FEATURE MODALS TERSTANDARISASI SAPA SAMSAT */}
      <JadwalModal isOpen={activeModal === 'jadwal'} onClose={() => setActiveModal(null)} />
      <AnalitikModal isOpen={activeModal === 'analitik'} onClose={() => setActiveModal(null)} />
      <DataMiningModal isOpen={activeModal === 'datamining'} onClose={() => setActiveModal(null)} />
      <MeritModal isOpen={activeModal === 'merit'} onClose={() => setActiveModal(null)} />
      <LaporanModal isOpen={activeModal === 'laporan'} onClose={() => setActiveModal(null)} />
      <PenggunaModal isOpen={activeModal === 'pengguna'} onClose={() => setActiveModal(null)} />
      <IntegrasiModal isOpen={activeModal === 'integrasi'} onClose={() => setActiveModal(null)} />
      <PengaturanModal isOpen={activeModal === 'pengaturan'} onClose={() => setActiveModal(null)} />

      <ToastAlert />
    </div>
  );
}

export default AppShellLayout;
