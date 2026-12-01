import React, { useState, useEffect } from 'react';
import { useForm, Head } from '@inertiajs/react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  RotateCcw,
  LogIn,
  HelpCircle,
  Info,
  AlertCircle,
  X,
  Sparkles,
  Shield,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { ToastAlert } from '@/components/feedback/ToastAlert';

export default function Login() {
  const generateCaptcha = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';

    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return code;
  };

  const [isLoading, setIsLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [captchaRotating, setCaptchaRotating] = useState(false);

  // Splash loading screen saat masuk halaman
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 650);
    return () => clearTimeout(timer);
  }, []);

  const { data, setData, post, processing, errors } = useForm({
    login: '',
    password: '',
    remember: true,
  });

  const refreshCaptcha = () => {
    setCaptchaRotating(true);
    setTimeout(() => setCaptchaRotating(false), 500);

    setCaptchaCode(generateCaptcha());
    setCaptchaInput('');
    setCaptchaError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setCaptchaError(true);
      return;
    }
    setCaptchaError(false);
    post('/login');
  };

  const handleQuickLogin = (loginId: string) => {
    setData({
      login: loginId,
      password: 'password123',
      remember: true,
    });
    setCaptchaInput(captchaCode);
    setCaptchaError(false);
    setShowHelpModal(false);
  };

  const demoAccounts = [
    {
      name: 'Admin Pusat',
      sub: 'Super Admin',
      id: 'admin',
      role: 'ADMIN',
      theme: 'border-amber-200/90 bg-amber-50/80 hover:bg-amber-100/90 text-amber-950',
      badge: 'bg-amber-500 text-white',
    },
    {
      name: 'Ahmad Fauzi',
      sub: 'CSO Manyar',
      id: 'ahmad.fauzi',
      role: 'CSO',
      theme: 'border-blue-200/90 bg-blue-50/70 hover:bg-blue-100/90 text-blue-950',
      badge: 'bg-blue-600 text-white',
    },
    {
      name: 'Sdr. Rina S.',
      sub: 'Supervisor',
      id: 'rina.sari',
      role: 'SUPERVISOR',
      theme: 'border-sky-200/90 bg-sky-50/70 hover:bg-sky-100/90 text-sky-950',
      badge: 'bg-sky-600 text-white',
    },
    {
      name: 'Bripda Andi',
      sub: 'Polri STNK',
      id: 'andi.pratama',
      role: 'POLRI',
      theme: 'border-indigo-200/90 bg-indigo-50/70 hover:bg-indigo-100/90 text-indigo-950',
      badge: 'bg-indigo-600 text-white',
    },
  ];

  // Motion Variants untuk animasi staggered & elegan
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <div className="min-h-screen lg:h-screen w-full bg-white flex flex-col lg:flex-row font-sans antialiased text-zinc-900 select-none overflow-x-hidden overflow-y-auto lg:overflow-hidden relative">
      <Head title="Masuk ke SAPA Samsat Jawa Timur" />

      {/* 0. ANIMATED LOADING SCREEN SAAT MEMASUKI HALAMAN */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="sapa-loading-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeInOut' } }}
            className="fixed inset-0 z-50 bg-gradient-to-br from-[#001433] via-[#002B5C] to-[#004B87] flex flex-col items-center justify-center p-4 text-white select-none backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center max-w-sm w-full text-center"
            >
              {/* Logo SAPA Samsat HD dengan Efek Glow Pulse */}
              <div className="relative mb-4 sm:mb-5">
                <div className="absolute -inset-6 bg-sky-400/30 rounded-full blur-2xl animate-pulse" />
                <img
                  src="/mockup/logos/logo_sapa_samsat_hd.png"
                  alt="SAPA Samsat"
                  className="h-20 sm:h-24 w-auto object-contain relative drop-shadow-2xl"
                />
              </div>

              {/* Judul & Slogan */}
              <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white mb-1 drop-shadow-md">
                SAPA <span className="text-amber-300">SAMSAT</span>
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 font-medium mb-3">
                Sistem Aplikasi Pengaduan dan Aspirasi Samsat Jawa Timur
              </p>

              {/* 4 Lambang Mitra Pembina Samsat HD */}
              <div className="flex items-center justify-center gap-2.5 sm:gap-3 py-2 px-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg my-2">
                <img
                  src="/mockup/logos/logo_polisi_lalu_lintas_polda_jatim_hd.png"
                  alt="Polri"
                  className="h-6 sm:h-7 w-auto object-contain drop-shadow-xs"
                />
                <img
                  src="/mockup/logos/logo_jawa_timur_shield_hd.png"
                  alt="Jawa Timur"
                  className="h-6 sm:h-7 w-auto object-contain drop-shadow-xs"
                />
                <img
                  src="/mockup/logos/logo_pemprov_jawa_timur_hd.png"
                  alt="Pemprov Jatim"
                  className="h-6 sm:h-7 w-auto object-contain drop-shadow-xs"
                />
                <img
                  src="/mockup/logos/logo_jasa_raharja_hd.png"
                  alt="Jasa Raharja"
                  className="h-6 sm:h-7 w-auto object-contain drop-shadow-xs"
                />
              </div>

              {/* Animated Progress Bar */}
              <div className="w-48 sm:w-56 h-1.5 bg-blue-950/80 rounded-full overflow-hidden mt-4 relative border border-white/20">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  className="h-full bg-gradient-to-r from-amber-400 via-amber-300 to-sky-300 rounded-full shadow-sm"
                />
              </div>

              <p className="text-[11px] text-blue-200 mt-3 font-medium tracking-wide">
                Memuat Sistem Layanan Terpadu...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SISI KIRI: ILUSTRASI 3 PETUGAS 1 LAYAR PENUH (FULL PAGE EDGE-TO-EDGE) */}
      <div className="w-full lg:w-[52%] xl:w-[55%] h-56 sm:h-72 lg:h-full relative bg-gradient-to-br from-[#003875] via-[#005AA3] to-[#0074CC] overflow-hidden items-center justify-center shrink-0 border-b lg:border-b-0 lg:border-r border-blue-100 flex p-0">
        <motion.div
          initial={{ scale: 1.02, opacity: 0.9 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full relative"
        >
          <img
            src="/mockup/branding/login-illustration.png"
            alt="Sahabat Pelayanan dan Aduan SAMSAT: Polri, Bapenda, Jasa Raharja"
            className="w-full h-full object-cover object-center select-none"
            loading="eager"
          />
        </motion.div>
      </div>

      {/* SISI KANAN: FORMULIR LOGIN 1 LAYAR PENUH (FULL PAGE) */}
      <div className="w-full lg:w-[48%] xl:w-[45%] h-full bg-white flex flex-col justify-between p-4 sm:p-6 lg:p-7 xl:p-9 overflow-y-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md mx-auto my-auto flex flex-col justify-center"
        >
          {/* Logo SAPA Samsat HD dan Judul */}
          <motion.div variants={itemVariants} className="text-center mb-3 sm:mb-4">
            <div className="inline-block relative">
              <img
                src="/mockup/logos/logo_sapa_samsat_hd.png"
                alt="SAPA Samsat"
                className="h-11 sm:h-13 mx-auto mb-1 object-contain drop-shadow-xs"
              />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#002244] tracking-tight">
              Masuk ke SAPA Samsat
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5 font-medium">
              Silakan login untuk mengakses dashboard layanan
            </p>
          </motion.div>

          {/* Alert Error Backend */}
          {errors.login && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 p-2.5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2 shadow-xs"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-red-800">{errors.login}</p>
            </motion.div>
          )}

          {/* Alert Error Captcha */}
          {captchaError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 p-2.5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2 shadow-xs"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-red-800">
                Kode keamanan captcha salah. Silakan coba kembali.
              </p>
            </motion.div>
          )}

          {/* FORM LOGIN DENGAN INTERAKSI FOKUS HALUS */}
          <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3">
            {/* 1. Username / NIP / Email */}
            <motion.div variants={itemVariants}>
              <div className="relative rounded-2xl bg-[#F6F9FD] border border-blue-100 hover:border-blue-300 focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:shadow-sm transition-all duration-200">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                  <User className="h-4 w-4 text-blue-700/70" />
                </div>
                <input
                  id="login"
                  type="text"
                  required
                  value={data.login}
                  onChange={(e) => setData('login', e.target.value)}
                  placeholder="Username / NIP / Email"
                  className="block w-full pl-10 pr-4 py-2 sm:py-2.5 text-xs sm:text-sm rounded-2xl bg-transparent border-0 text-zinc-900 placeholder-zinc-400 focus:outline-none font-medium"
                />
              </div>
            </motion.div>

            {/* 2. Password */}
            <motion.div variants={itemVariants}>
              <div className="relative rounded-2xl bg-[#F6F9FD] border border-blue-100 hover:border-blue-300 focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:shadow-sm transition-all duration-200">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                  <Lock className="h-4 w-4 text-blue-700/70" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={data.password}
                  onChange={(e) => setData('password', e.target.value)}
                  placeholder="Password"
                  className="block w-full pl-10 pr-11 py-2 sm:py-2.5 text-xs sm:text-sm rounded-2xl bg-transparent border-0 text-zinc-900 placeholder-zinc-400 focus:outline-none font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-zinc-600 cursor-pointer transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-blue-600" />}
                </button>
              </div>
            </motion.div>

            {/* 3. Kode Keamanan Captcha */}
            <motion.div variants={itemVariants} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-7 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <ShieldCheck className="h-4 w-4 text-blue-700/70" />
                </div>
                <input
                  type="text"
                  required
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder="Kode Keamanan"
                  className="block w-full pl-9 pr-2 py-2 sm:py-2.5 text-xs sm:text-sm rounded-2xl bg-[#F6F9FD] border border-blue-100 hover:border-blue-300 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none uppercase font-mono font-bold tracking-wider transition-all duration-200"
                />
              </div>

              {/* Box Captcha Visual dengan Animasi Refresh Spin */}
              <div className="col-span-5 flex items-center gap-1 bg-[#EAF2FF] border border-blue-200/90 rounded-2xl px-2.5 py-1.5 justify-between relative overflow-hidden shadow-2xs">
                <div
                  className="font-mono text-xs sm:text-sm font-black tracking-widest text-[#003B73] select-none italic relative"
                  style={{ letterSpacing: '0.18em' }}
                >
                  <span className="relative z-10">{captchaCode}</span>
                  <span className="absolute inset-0 flex items-center justify-center opacity-25 select-none pointer-events-none text-blue-900 font-normal">
                    •••••
                  </span>
                </div>
                <motion.button
                  type="button"
                  onClick={refreshCaptcha}
                  whileTap={{ scale: 0.9 }}
                  animate={{ rotate: captchaRotating ? 360 : 0 }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                  className="p-1 rounded-lg text-blue-700 hover:text-blue-950 hover:bg-white/80 transition-colors shrink-0 cursor-pointer"
                  title="Perbarui Kode"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </motion.div>

            {/* 5. Ingat saya & Lupa password */}
            <motion.div variants={itemVariants} className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={data.remember}
                  onChange={(e) => setData('remember', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-zinc-300 rounded cursor-pointer transition-colors"
                />
                <span className="text-xs text-zinc-600 group-hover:text-zinc-900 font-medium transition-colors">
                  Ingat saya
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                className="text-xs text-blue-700 hover:text-blue-900 hover:underline font-bold cursor-pointer transition-colors"
              >
                Lupa password?
              </button>
            </motion.div>

            {/* 6. Tombol Utama: Masuk ke Dashboard (Mewah & Beranimasi Shimmer) */}
            <motion.div variants={itemVariants} className="pt-0.5">
              <motion.button
                type="submit"
                disabled={processing}
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="w-full py-2.5 sm:py-3 px-4 rounded-2xl shadow-lg shadow-blue-700/25 text-xs sm:text-sm font-black text-white bg-gradient-to-r from-[#005AA3] via-[#0074CC] to-[#0284C7] hover:from-[#004B87] hover:to-[#0060B2] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 relative overflow-hidden group"
              >
                {/* Shimmer light sweep reflection */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

                {processing ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Masuk ke Dashboard</span>
                  </>
                )}
              </motion.button>
            </motion.div>

            {/* 7. Info Pill: Akses hanya untuk pengguna terdaftar */}
            <motion.div
              variants={itemVariants}
              className="p-1.5 sm:p-2 rounded-2xl bg-[#EAF2FF]/80 border border-blue-100 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-blue-900 font-medium text-center"
            >
              <Info className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>Akses hanya untuk pengguna terdaftar</span>
            </motion.div>
          </form>
        </motion.div>

        {/* Footer Hak Cipta Ringkas di Bawah Layar */}
        <p className="text-center text-[10px] sm:text-[11px] text-zinc-400 font-medium pt-2 select-none">
          © 2026 SAPA Samsat Jawa Timur • Sistem Layanan Terpadu
        </p>
      </div>

      {/* MODAL BANTUAN LOGIN & PINTAS AKUN DEMO */}
      <AnimatePresence>
        {showHelpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-blue-100 text-xs sm:text-sm"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-3 sm:mb-4">
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-blue-700" />
                  <span>Bantuan Masuk & Akses Akun Pengujian</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3.5 text-zinc-700 leading-relaxed mb-5">
                <p>
                  Sistem SAPA Samsat merupakan aplikasi terpadu tripartit Pemerintah Provinsi Jawa Timur, Kepolisian Daerah Jawa Timur, dan PT Jasa Raharja.
                </p>

                <div className="bg-blue-50/70 p-3.5 sm:p-4 rounded-2xl border border-blue-200/80 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-blue-950 text-xs sm:text-sm">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span>Pilih Akun Demo (1-Klik Otomatis Terisi):</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {demoAccounts.map((acc) => (
                      <motion.button
                        key={acc.id}
                        type="button"
                        onClick={() => handleQuickLogin(acc.id)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="p-2 sm:p-2.5 text-left rounded-xl border border-blue-200 bg-white hover:bg-blue-50 transition-colors cursor-pointer shadow-2xs"
                      >
                        <div className="font-bold text-blue-950 text-xs sm:text-sm">{acc.name}</div>
                        <div className="text-[10px] sm:text-[11px] text-zinc-500">{acc.sub}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-zinc-500">
                  Untuk bantuan reset kata sandi aparat kedinasan, hubungi Administrator IT Bapenda Jatim di (031) 829-1919.
                </p>
              </div>

              <div className="flex justify-end">
                <motion.button
                  type="button"
                  onClick={() => setShowHelpModal(false)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-700 to-blue-600 text-white rounded-xl font-bold hover:from-blue-800 hover:to-blue-700 cursor-pointer text-xs sm:text-sm shadow-md shadow-blue-700/20"
                >
                  Tutup Bantuan
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ToastAlert />
    </div>
  );
}
