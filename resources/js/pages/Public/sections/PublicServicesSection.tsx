import React from 'react';
import { Link } from '@inertiajs/react';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
} from 'lucide-react';

interface CategoryItem {
  id: string;
  code: string;
  name: string;
}

interface PublicServicesSectionProps {
  categories: CategoryItem[];
}

export function PublicServicesSection({ categories }: PublicServicesSectionProps) {
  const quickServices = [
    {
      title: 'Buat Aduan & Aspirasi',
      description: 'Laporkan kendala pelayanan, keterlambatan berkas, atau konsultasi pajak kendaraan secara daring.',
      href: '/public/tickets/create',
      imageSrc: '/mockup/icons/buat-aduan.png',
      accent: 'border-blue-100/90 hover:border-[#0074CC]',
    },
    {
      title: 'Cek Status Tiket',
      description: 'Pantau perkembangan penanganan pengaduan Anda secara transparan menggunakan nomor tiket.',
      href: '/public/track',
      imageSrc: '/mockup/icons/cek-status.png',
      accent: 'border-blue-100/90 hover:border-cyan-600',
    },
    {
      title: 'Pusat Informasi & SOP',
      description: 'Ketahui syarat resmi balik nama, mutasi kendaraan, STNK hilang, dan program pemutihan Jatim.',
      href: '/public/faq',
      imageSrc: '/mockup/icons/faq.png',
      accent: 'border-blue-100/90 hover:border-indigo-600',
    },
    {
      title: 'Survei Kepuasan (IKM)',
      description: 'Berikan penilaian mutu pelayanan loket Samsat untuk peningkatan kualitas layanan publik.',
      href: '/public/faq#survei',
      imageSrc: '/mockup/icons/survei-kepuasan.png',
      accent: 'border-blue-100/90 hover:border-emerald-600',
    },
  ];

  const agencies = [
    {
      name: 'Ditlantas Polda Jawa Timur (Polri)',
      role: 'Registrasi & Identifikasi (Regident)',
      logoSrc: '/mockup/logos/logo_polisi_lalu_lintas_polda_jatim_hd.png',
      items: [
        'Pengesahan STNK Tahunan & Ganti STNK 5 Tahunan',
        'Penerbitan BPKB & Mutasi Keluar/Masuk Daerah',
        'Cek Fisik Nomor Rangka/Mesin & Blokir ETLE',
      ],
    },
    {
      name: 'Bapenda Provinsi Jawa Timur',
      role: 'Pengelolaan Pajak Daerah',
      logoSrc: '/mockup/logos/logo_pemprov_jawa_timur_hd.png',
      items: [
        'Penetapan Pajak Kendaraan Bermotor (PKB)',
        'Bea Balik Nama Kendaraan Bermotor (BBN-KB I & II)',
        'Informasi Program Pemutihan & Bebas Denda Pajak',
      ],
    },
    {
      name: 'PT Jasa Raharja Cabang Jawa Timur',
      role: 'Perlindungan Asuransi Wajib',
      logoSrc: '/mockup/logos/logo_jasa_raharja_hd.png',
      items: [
        'Sumbangan Wajib Dana Kecelakaan Lalu Lintas (SWDKLLJ)',
        'Validasi Tarif & Status Kepesertaan Kendaraan',
        'Layanan Informasi Santunan Kecelakaan Lalu Lintas',
      ],
    },
  ];

  return (
    <section id="layanan" className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      {/* 1. 4 Kartu Layanan Publik Utama */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#0074CC] block mb-1">
              Akses Cepat Masyarakat
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#002244] tracking-tight">
              Layanan Pengaduan &amp; Informasi Publik
            </h2>
          </div>
          <p className="text-xs text-zinc-600 max-w-md">
            Pilih layanan mandiri yang tersedia tanpa perlu datang mengantre di loket informasi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickServices.map((svc) => (
            <Link
              key={svc.title}
              href={svc.href}
              className={`group bg-white rounded-3xl p-5 border ${svc.accent} shadow-xs hover:shadow-md transition-all duration-150 flex flex-col justify-between`}
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#F0F6FD] border border-blue-100 flex items-center justify-center p-2 mb-3.5">
                  <img
                    src={svc.imageSrc}
                    alt={svc.title}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-sm font-black text-[#002244] group-hover:text-[#0074CC] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                  {svc.description}
                </p>
              </div>
              <div className="pt-4 mt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-bold text-[#0074CC]">
                <span>Akses Layanan</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 2. Kewenangan 3 Instansi Pembina Samsat */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-blue-100/90 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#0074CC] block mb-1">
              Sinergi Tim Pembina Samsat Jawa Timur
            </span>
            <h2 className="text-lg sm:text-xl font-black text-[#002244]">
              Satu Pintu Koordinasi Lintas Instansi (Tripartit)
            </h2>
          </div>
          <span className="text-xs text-zinc-500 max-w-md">
            Setiap aduan yang masuk otomatis diteruskan ke unit teknis instansi terkait sesuai kewenangannya.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {agencies.map((agency) => (
            <div
              key={agency.name}
              className="rounded-2xl p-4 sm:p-5 bg-[#F8FBFF] border border-blue-100/80 flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-white border border-blue-100 flex items-center justify-center p-1.5 mb-3 shadow-2xs">
                  <img
                    src={agency.logoSrc}
                    alt={agency.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                  {agency.role}
                </span>
                <h3 className="text-sm font-black text-[#002244] mt-0.5 mb-3">
                  {agency.name}
                </h3>
                <ul className="space-y-2">
                  {agency.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-zinc-600 leading-snug">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Ringkasan Kategori Aduan Aktif */}
        {categories.length > 0 && (
          <div className="pt-3 border-t border-zinc-100 text-xs text-zinc-600 flex items-start gap-2">
            <Layers className="w-4 h-4 text-[#0074CC] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-bold text-[#002244]">Cakupan Layanan: </span>
              {categories.map((cat) => cat.name).join(' • ')}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
