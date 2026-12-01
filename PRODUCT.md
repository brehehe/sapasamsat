# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Laravel 13 (`^13.17`, PHP `^8.3`), React + Inertia.js, Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react` v12+), Spatie Laravel Permission (`spatie/laravel-permission` dengan UUID & scope extension), dan PostgreSQL (`pgsql`) dengan UUID primary keys, composite/partial indexing, serta SoftDeletes.

## Users

1. **CSO (Customer Service Officer) Samsat (pengguna utama MVP P0):** Bertugas di front-desk kantor Samsat menerima masyarakat yang datang langsung atau melalui kanal resmi. Membuka tiket (`OPEN`), mencatat kronologi dan kategori, menyelesaikan konsultasi sederhana, mendisposisikan ke PIC instansi berwenang, memantau progres, memverifikasi hasil, dan menutup tiket (`CLOSED`).
2. **PIC Instansi (Polri / Regident, Bapenda, Jasa Raharja):** Menerima disposisi atau sub-task lintas instansi sesuai penempatan aktif, menindaklanjuti kendala teknis sesuai kewenangan instansi masing-masing, mencatat progres, dan mengajukan status `RESOLVED`.
3. **Supervisor CSO & Kepala / Koordinator Kantor Samsat:** Mengawasi antrean kantor, menangani kasus tanpa PIC atau salah routing, menyetujui eskalasi/reopen/cancel, dan memantau kepatuhan SLA kantor.
4. **Pimpinan Provinsi, Pimpinan Instansi & Koordinator Wilayah:** Memantau dashboard eksekutif agregat lintas kantor/wilayah sesuai mandat akses tanpa mencampur rantai komando antarinstansi.
5. **Admin Provinsi, Admin Samsat & Super Admin Teknis:** Mengelola master organisasi, kantor, penempatan pegawai, delegasi, role, dan konfigurasi teknis. Super Admin Teknis tidak otomatis memiliki akses penuh terhadap isi aduan sensitif tanpa mandat terpisah.
6. **Auditor:** Mengakses log audit dan laporan secara read-only dengan masking PII.
7. **Masyarakat (Fase P1/P2):** Mengakses tracking status tiket terbatas (berbasis nomor tiket + verifikasi), FAQ publik, dan survei kepuasan pascapenyelesaian.

## Product Purpose

SAPA Samsat (Sahabat Pelayanan dan Aduan Samsat) Jawa Timur mendokumentasikan konsultasi, kendala layanan, dan pengaduan masyarakat secara terpusat, sistematis, transparan, terukur SLA, dan dapat diaudit di seluruh kantor Samsat Jawa Timur. Sistem menggantikan pencatatan terfragmentasi dengan satu nomor tiket unik per kasus dari tahap `OPEN` hingga `CLOSED`, sehingga tidak ada aduan yang hilang, tertutup tanpa verifikasi, atau gagal dikoordinasikan antarinstansi (Polri, Bapenda, dan Jasa Raharja).

## Positioning

Satu pintu masuk pelayanan di CSO dengan satu nomor tiket untuk masyarakat, sementara di balik layar sistem memisahkan empat dimensi tata kelola secara tegas: struktur komando instansi, wilayah/kantor operasional, jabatan/pangkat administratif, dan hak akses aplikasi. Koordinasi lintas instansi berjalan melalui parent ticket dan sub-task tanpa menyatukan rantai komando internal Polri, Bapenda, dan Jasa Raharja.

## Operating Context

- **Penerimaan (Intake) di Samsat:** Masyarakat membawa kendala pajak kendaraan, mutasi/balik nama, STNK/BPKB/Regident, SWDKLLJ, atau keluhan layanan. CSO mencatat tiket, menerbitkan nomor unik (format configurable, contoh `SAPA-SBY-20261125-0001`), dan menerapkan snapshot kebijakan SLA aktif.
- **Disposisi Lintas Instansi:** Kasus tunggal diselesaikan CSO atau didisposisikan ke 1 PIC; kasus multi-instansi (misalnya balik nama yang melibatkan verifikasi dokumen Polri, pajak Bapenda, dan SWDKLLJ Jasa Raharja) dipecah menjadi sub-task internal per unit dengan akses data minimum (`need-to-know`).
- **Siklus SLA & Eskalasi:** Berjalan mengikuti jam layanan kantor dan hari libur nasional/daerah pada zona waktu `Asia/Jakarta` (WIB), sementara seluruh timestamp database disimpan dalam UTC.
- **Keputusan Akses & Audit:** Setiap perubahan status, disposisi, penutupan, pembukaan kembali, ekspor laporan, dan akses data sensitif dicatat ke audit log append-only bersama versi kebijakan dan aktor penanggung jawab saat kejadian (snapshot penempatan).

## Capabilities and Constraints

- **Fokus MVP P0 (Terkonfirmasi):** Autentikasi & sesi admin, master organisasi/wilayah/kantor/unit/jabatan/pegawai/penempatan/delegasi, RBAC Spatie + scope kantor/instansi/unit, intake tiket & nomor unik, inbox & pencarian scoped, disposisi & sub-task lintas instansi, timeline komentar/lampiran privat, state machine tiket & validasi server, SLA dasar & eskalasi idempotent, dashboard berjenjang, ekspor laporan dasar, serta audit log & keamanan.
- **Fase P1 (Service Excellence):** Tracking publik terbatas (verifikasi token/OTP, anti-enumeration), survei kepuasan pascapenyelesaian, SOP/FAQ/template jawaban berversi, notifikasi WhatsApp/email resmi, merit system terverifikasi manusia, dan analitik tren statistik.
- **Fase P2 (Intelligent Samsat):** AI assistant berbasis SOP published (human-in-the-loop, tidak boleh menutup tiket atau menghukum petugas otomatis), data mining lanjutan, pengaduan mandiri masyarakat dengan anti-spam, serta integrasi API resmi Regident/Bapenda/Jasa Raharja.
- **Batasan Keras (Out of Scope MVP):** Tidak menggantikan sistem transaksi inti pembayaran pajak/Regident/SWDKLLJ, tidak memproses pembayaran, tidak membuat aplikasi mobile native terpisah, dan tidak mengirim PII ke layanan AI eksternal tanpa persetujuan serta pengamanan resmi.
- **Standar Implementasi:** Seluruh notifikasi interaktif frontend menggunakan komponen `ToastAlert` dan dialog konfirmasi terstruktur (dilarang menggunakan `window.alert`, `window.confirm`, atau `window.prompt`).
- **Keputusan Tertunda (Provisional, menunggu validasi SOP & Klien):** Pengesahan SOP resmi siklus status & aturan pending, bagan organisasi resmi ketiga instansi, ambang batas SLA final per kategori, aturan keluhan sensitif perilaku petugas, rumus resmi IKM & merit, serta izin penggunaan aset logo/foto instansi.

## Brand Commitments

- **Nama Resmi:** SAPA SAMSAT Jawa Timur (Sahabat Pelayanan dan Aduan Samsat).
- **Slogan Resmi pada Mockup:** "Respons Cepat • Solusi Tepat • Layanan Lebih Baik".
- **Identitas Visual Mockup-First:** Referensi visual utama berada pada `public/mockup/mockups/desktop-dashboard.png`, `tablet-desktop.png`, `mobile-beranda.png`, `mobile-buat-aduan.png`, `mobile-cek-status.png`, dan `mobile-faq-survei.png`. Komposisi light-mode terang berbasis biru layanan pemerintah (`#06234F` sidebar navy, `#075BBB` hingga `#B9DFFF` header gradient, `#F1F7FF` canvas, serta empat warna aksi utama: Biru Aduan, Hijau Cek Status, Ungu FAQ, Oranye Survei) wajib dipertahankan, dengan penyesuaian kontras untuk memenuhi aksesibilitas WCAG 2.2 AA.

## Evidence on Hand

- **Spesifikasi Sumber:** `setup.md` (SRS & Blueprint v1.1, 25 November 2026).
- **Aset & Mockup Klien (`public/mockup/README.md`):**
  - `public/mockup/branding/logo-sapa-samsat.png` (1254 x 1254 px RGBA)
  - `public/mockup/branding/app-icon.png` (1254 x 1254 px RGB)
  - `public/mockup/banners/hero-banner.png` (2172 x 724 px RGB)
  - `public/mockup/icons/buat-aduan.png`, `cek-status.png`, `faq.png`, `survei-kepuasan.png` (masing-masing 1254 x 1254 px RGBA)
  - `public/mockup/mockups/desktop-dashboard.png`, `tablet-desktop.png`, `mobile-beranda.png`, `mobile-buat-aduan.png`, `mobile-cek-status.png`, `mobile-faq-survei.png`
- **Catatan Penting Keabsahan Data & Aset:** Seluruh angka statistik (`2.846` aduan, `95,9%` selesai, `IKM 95,2`), nama petugas (`Dr. Budi Winarno`, `Bripda Andi P.`, `Sdr. Rina S.`, `Sdr. Yoga A.`), dan nomor tiket contoh (`#ADN-2026-014572`) di dalam mockup adalah **data sintetis ilustrasi desain**, bukan data produksi aktual. Logo instansi dan foto representasi petugas wajib divalidasi izin publikasinya sebelum rilis produksi.

## Product Principles

1. **Satu Pintu bagi Masyarakat, Multi-Instansi di Belakang Layar:** Kompleksitas koordinasi Polri, Bapenda, dan Jasa Raharja tidak boleh membebani pelapor.
2. **Deny by Default & Need-to-Know Scope:** Tidak ada data lintas kantor atau lintas instansi yang terbuka tanpa penempatan aktif dan izin eksplisit dari policy server.
3. **Jejak Audit Tak Terbantahkan:** Setiap tiket, sub-task, disposisi, perubahan status, dan ekspor laporan meninggalkan jejak kronologis dengan snapshot aktor dan versi kebijakan SLA.
4. **Kejujuran Operasional di Antarmuka:** Panel analitik, IKM, merit, atau integrasi eksternal yang belum terhubung dilarang menampilkan angka fiktif seolah data aktual.
5. **Aksesibilitas & Kecepatan Kerja Petugas:** CSO dan PIC bekerja berjam-jam di loket; antarmuka harus terbaca jelas, mendukung navigasi keyboard penuh, memberi umpan balik cepat via `ToastAlert`, dan bebas dari animasi yang menghambat alur kerja.

## Accessibility & Inclusion

- Target kepatuhan: **WCAG 2.2 Level AA** (status saat ini: dalam perancangan, belum diaudit penuh).
- Wajib mendukung navigasi keyboard penuh (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`), indikator fokus terlihat jelas (`>= 3:1` kontras), target sentuh minimal `44 x 44 px` di tablet/mobile, dukungan `prefers-reduced-motion`, serta status tidak pernah hanya mengandalkan warna (selalu disertai label teks dan ikon).
