# DESIGN.md : SAPA SAMSAT Jawa Timur

> **Status Dokumen:** Kontrak Sistem Desain & UI/UX (Mockup-First, Operate Mode, Code-First)  
> **Referensi Visual:** `public/mockup/mockups/` (`desktop-dashboard.png`, `tablet-desktop.png`, `mobile-beranda.png`, `mobile-buat-aduan.png`, `mobile-cek-status.png`, `mobile-faq-survei.png`) dan `public/mockup/README.md`  
> **Catatan Skill Terintegrasi:** Disusun menggunakan standar **UI/UX Pro Max**, **Impeccable (Operate Mode)**, **Antislop (Mode: DURING)**, dan **Framer Motion (`motion/react` v12+)**.

---

## 1. Design Read & Three Dials (Antislop + Impeccable)

> **Design Read:** Reading this as: an integrated multi-agency government service workspace and executive monitoring portal (`Operate` mode) for Samsat Jawa Timur officers (CSO, PIC Polri/Bapenda/Jasa Raharja, Supervisors, Leadership, Admins, Auditors) and verified public tracking views, in a **Mockup-First Civic Blue Command Workspace** style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

| Dial | Nilai | Penjelasan Kalibrasi |
| :--- | :---: | :--- |
| **ENERGY** | **2 (Balanced)** | Mengikuti wibawa visual mockup klien: header gradasi biru instansi, sidebar navy solid, banner kolaborasi tiga instansi, dan kartu layanan empat warna terstruktur tanpa hiasan AI neon/glow berlebihan. |
| **RHYTHM** | **2 (Structured Variation)** | Konsisten dan mudah dipindai layaknya sistem operasional (`Operate` mode), namun memiliki variasi hierarki antarbaris: Hero + 4 Quick Actions -> 5 KPI Strip -> 3 Panel Analitik -> 3 Panel Evaluasi/Laporan. |
| **MOTION** | **1 (State & Feedback Focused)** | Petugas CSO/PIC bekerja cepat dan berulang. Transisi cepat (150-220ms) untuk feedback `ToastAlert`, drawer, modal, tab aktif (`layoutId`), dan collapse sidebar. Tidak ada animasi dekoratif berulang atau entrance bertahap yang memperlambat tugas. |

### Daftar Tujuan Keputusan Desain (Antislop Rule R-31)

Setiap teknik visual dari mockup yang dipertahankan atau disesuaikan memiliki alasan fungsional satu baris:
1. **Header gradasi biru (`#075BBB` -> `#2986E6` -> `#B9DFFF`):** Memisahkan identitas resmi lintas instansi (Polri, Pemprov Jatim/Bapenda, Jasa Raharja) dan area kontrol global (notifikasi & profil) secara tegas dari area kerja di bawahnya.
2. **Sidebar navy (`#06234F`):** Memberikan jangkar navigasi berketkontras tinggi (15.43:1 untuk teks putih) agar puluhan menu pelayanan dan manajemen tetap mudah dipindai sepanjang shift kerja.
3. **Canvas `#F1F7FF` + Kartu `#FFFFFF` berborder `#D3E1F0`:** Mengurangi silau layar putih penuh saat dipakai petugas seharian, sekaligus membedakan panel data tanpa perlu bayangan tebal (shadow hanya untuk elevasi overlay seperti dropdown, modal, dan `ToastAlert`).
4. **Empat Blok Aksi Cepat (Biru, Hijau, Ungu, Oranye):** Memberikan pengenalan visual instan untuk 4 tugas tersering di Samsat (Buat Aduan, Cek Status, FAQ, Survei), dengan aksen warna dibatasi hanya pada ikon blok dan indikator status semantik.
5. **Satu Motif Identitas:** Lencana ikon melingkar/kotak bersudut `12px` dengan ikon putih crisp serta indikator status berpasangan (ikon + teks + warna semantik).

---

## 2. Palet Warna & Verifikasi Kontras WCAG 2.2 AA

> **Hasil Audit Kontras (`antislop-human/contrast-check.py`):** Beberapa warna cerah dari mockup (`#0874E8`, `#16A34A`, `#F59E0B`, `#EF4444`) gagal mencapai rasio **4.5:1** bila dipasangkan langsung dengan teks putih berukuran normal (`14px`). Oleh karena itu, sistem membedakan **warna permukaan ikon/aksen besar** (memenuhi `>= 3.0:1` atau menggunakan ikon gelap) dan **warna teks/tombol fungsional teraksesibilitas** (`>= 4.5:1`).

### 2.1 Core & Semantic Tokens

| Token CSS | Nilai Hex | Peran & Batasan Penggunaan | Pasangan Teks & Rasio Terhitung | Status WCAG AA |
| :--- | :--- | :--- | :--- | :--- |
| `--color-navy` | `#06234F` | Latar sidebar internal, header tabel gelap, fokus aktif | `#FFFFFF` di `#06234F` = **15.43:1** | PASS (AAA) |
| `--color-header-start` | `#075BBB` | Titik awal gradasi header atas & area branding kiri | `#FFFFFF` di `#075BBB` = **6.52:1** | PASS (AA) |
| `--color-header-end` | `#B9DFFF` | Titik akhir gradasi header kanan (wajib memakai scrim/teks gelap `#102044` atau overlay biru gelap di area kanan) | `#102044` di `#B9DFFF` = **11.18:1** (estimasi aman, teks header kanan memakai area biru gelap/scrim `#075BBB`) | PASS (dengan teks `#102044` / scrim) |
| `--color-action-blue` | `#0874E8` | Tile ikon besar Buat Aduan (`>= 48px`) & aksen batas aktif | `#FFFFFF` (ikon/teks besar `>=18px`) = **4.49:1** | PASS (Large/UI `>=3:1`) |
| `--color-action-blue-text` | `#0563CC` | Tombol primer, link aktif, dan pill menu aktif dengan teks putih ukuran normal (`14px`) | `#FFFFFF` di `#0563CC` = **5.73:1** | PASS (AA Normal) |
| `--color-canvas` | `#F1F7FF` | Latar belakang utama halaman dashboard & workspace | `#102044` di `#F1F7FF` = **14.85:1** | PASS (AAA) |
| `--color-surface` | `#FFFFFF` | Permukaan card, modal, panel tabel, input form | `#102044` di `#FFFFFF` = **16.00:1** | PASS (AAA) |
| `--color-border` | `#D3E1F0` | Garis batas kartu, input, pemisah baris tabel | Non-text border halus di `#FFFFFF` | Terlihat jelas |
| `--color-text-primary` | `#102044` | Judul halaman, angka KPI, nilai sel tabel utama | `#102044` di `#FFFFFF` = **16.00:1** | PASS (AAA) |
| `--color-text-muted` | `#475569` | Subjudul, label form sekunder, metadata timestamp | `#475569` di `#FFFFFF` = **7.58:1** | PASS (AA) |
| `--color-yellow-brand` | `#FFC928` | Pill slogan header ("Respons Cepat • Solusi Tepat • Layanan Lebih Baik") | `#102044` di `#FFC928` = **10.39:1** | PASS (AAA) |

### 2.2 Status & Quick Action Tokens

| Token Status | Tile Ikon Besar (3:1+) | Teks/Tombol Teraksesibilitas (4.5:1+) | Soft Badge Surface + Text |
| :--- | :--- | :--- | :--- |
| **Selesai / Cek Status (Green)** | `#16A34A` (3.30:1 large/UI) | `#15803D` (**5.02:1** dgn `#FFFFFF` & di atas `#FFFFFF`) | Bg `#DCFCE7` + Teks `#15803D` |
| **FAQ / Kepuasan (Purple)** | `#7046D9` (5.89:1) | `#6D28D9` (**7.10:1** di `#FFFFFF`) / `#7046D9` (**5.89:1** dgn `#FFFFFF`) | Bg `#EDE9FE` + Teks `#6D28D9` |
| **Dalam Proses / Survei (Orange)** | `#F59E0B` (**Dilarang teks putih di atas `#F59E0B` karena hanya 2.15:1**; gunakan ikon `#102044` atau border/accent saja) | `#B45309` (**5.02:1** di `#FFFFFF`) | Bg `#FEF3C7` + Teks `#92400E` (**6.37:1**) |
| **Lewat SLA / Error (Red)** | `#EF4444` (3.76:1 large/UI) | `#DC2626` (**4.83:1** dgn `#FFFFFF` & di atas `#FFFFFF`) | Bg `#FEE2E2` + Teks `#DC2626` |

> **Aturan Keras Antislop R-25:** Dilarang keras menempatkan teks putih berukuran normal (`< 18px` bold / `< 24px`) di atas `#F59E0B`, `#EF4444`, `#16A34A`, atau `#0874E8`. Selalu gunakan varian gelap yang teruji (`#92400E`, `#DC2626`, `#15803D`, `#0563CC`) untuk keterbacaan teks.

---

## 3. Tipografi & Skala Antarmuka

Mengacu pada **Impeccable (`operate.md`)** dan **UI/UX Pro Max (`Government / Analytics Dashboard`)**:
- **Keluarga Font Utama (UI & Data):** `Plus Jakarta Sans` (weights `400, 500, 600, 700, 800`), dimuat secara lokal via Vite/Fontsource atau `@font-face` agar tidak bergantung pada CDN eksternal saat jaringan kantor lambat. Fallback: `'Instrument Sans', system-ui, -apple-system, sans-serif`.
- **Keluarga Font Teknis (Monospace):** `JetBrains Mono` atau `Fira Code` **hanya** untuk nomor tiket (`SAPA-SBY-20261125-0001`), kode kantor, ID audit, dan angka tabular (`font-variant-numeric: tabular-nums`) pada KPI dan tabel agar kolom angka sejajar vertikal. Dilarang memakai font mono untuk judul pemasaran atau label navigasi (Antislop R-06).
- **Skala Tetap (`rem`, bukan `clamp` acak di dalam app shell):**
  - Judul Header / Page Title (`h1`): `1.5rem` (`24px`), `font-weight: 700`, `line-height: 1.25`
  - Section Title (`h2`): `1.0625rem` (`17px`), `font-weight: 700`, `line-height: 1.35`
  - KPI Primary Value: `1.75rem` (`28px`), `font-weight: 800`, `tabular-nums`
  - Body & Table Cell: `0.875rem` (`14px`), `font-weight: 400-500`, `line-height: 1.5`
  - Label / Helper / Badge: `0.75rem` (`12px`), `font-weight: 600` (tanpa tracking huruf berlebih pada huruf kapital)

---

## 4. Arsitektur Layout & Kesetiaan Mockup

### 4.1 Desktop (`>= 1280px`, referensi `desktop-dashboard.png`)

1. **Global Top Header (`height: 76px`, penuh lebar):**
   - Kiri: Logo `SAPA SAMSAT` (`public/mockup/branding/logo-sapa-samsat.png`, dimuat dengan `width`/`height` eksplisit) + separator vertikal + lambang instansi yang telah disetujui (Polri, Pemprov Jatim, Bapenda, Jasa Raharja).
   - Tengah: Judul **SAPA SAMSAT**, subjudul **Sistem Aduan, Pelayanan, dan Analisa (SAPA) Samsat**, dan pill kuning slogan **Respons Cepat • Solusi Tepat • Layanan Lebih Baik**.
   - Kanan (latar area kanan memakai biru `#075BBB` atau overlay kontras agar ikon putih & nama pengguna selalu `>= 4.5:1`): Tombol Notifikasi (badge hitungan real unread) + Dropdown Profil (Nama Pegawai, Jabatan/Penempatan aktif, Switch Penempatan jika multi-penempatan, Keluar).
2. **Collapsible Left Sidebar (`width: 248px` expanded / `76px` collapsed):**
   - Latar `#06234F`, seluruh item aktif memakai `#0563CC` dengan indikator pill radius `10px` dan penanda bentuk/teks tebal (bukan warna saja).
   - Grup menu dinamis sesuai **Role & Permission Spatie** (menu tidak berizin tidak dirender di UI dan tetap diblokir di backend):
     - **Beranda** (`/dashboard`)
     - **Layanan SAPA SAMSAT**: Buat Tiket Baru, Inbox / Tiket Masuk, Semua Tiket, Tugas Saya, Disposisi & Sub-ticket, Monitoring SLA & Eskalasi, Tiket Selesai, Pusat Pengetahuan (SOP & FAQ), Jadwal & Info Layanan.
     - **Manajemen & Analitik**: Analitik Pengaduan, Merit System (hanya role berwenang + jika aktif), Survei Kepuasan (P1), Laporan & Ekspor, Organisasi & Master Data, Manajemen Pengguna & Role/Scope, Audit Log, Pengaturan Sistem.
   - **Panel Bawah Sidebar (Data Terintegrasi):** Menampilkan status koneksi aktual tiap adaptor (`Terhubung`, `Siap / Sandbox`, atau `Belum Aktif - Mode Manual`). **Dilarang** menampilkan status hijau palsu bila API Regident/Bapenda/Jasa Raharja belum tersambung (Antislop R-36 / `setup.md` 7.5).
3. **Main Content Canvas (`#F1F7FF`):**
   - **Baris 1 (Hero + Quick Actions):**
     - Kiri (~60%): Hero Banner SAPA Samsat (`public/mockup/banners/hero-banner.png` untuk portal/referensi visual; di HTML memakai `<img>` dengan `fetchpriority="high"` dan dimensi eksplisit, **tidak** `loading="lazy"`). Pada tampilan internal operasional, dapat diringkas atau dilengkapi filter scope cepat.
     - Kanan (~40%): 4 Kartu Aksi Cepat sejajar (`Buat Aduan / Konsultasi`, `Cek Status Aduan`, `FAQ & SOP`, `Survei Kepuasan` atau `Tugas Saya` sesuai role). Seluruh kartu adalah `<Link>` / `<button>` asli dengan `cursor: pointer`, target klik penuh, dan status `Coming soon` eksplisit bila modul P1 belum diaktifkan.
   - **Baris 2 (Ringkasan Layanan / KPI Strip):**
     - Header baris: Judul `Ringkasan Layanan` + Filter ringkas `Periode`, `Wilayah/Kantor`, `Instansi` (semua nilai difilter dan divalidasi oleh backend scope).
     - 5 Kartu KPI sejajar (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-5`):
       1. Total Aduan (flow masuk periode)
       2. Selesai (`CLOSED` pertama kali periode)
       3. Dalam Proses (stock aktif: `OPEN`, `ASSIGNED`, `IN_PROGRESS`, `PENDING`, `RESOLVED`)
       4. Lewat SLA (`OVERDUE` aktif, dilengkapi catatan kaki bahwa nilai ini merupakan **subset dari Dalam Proses** agar tidak dijumlahkan ganda)
       5. Kepuasan Masyarakat (hanya tampil jika modul P1 Survei memiliki respons valid, atau menampilkan status jujur `Belum ada data survei pada periode ini`).
   - **Baris 3 (Analitik 3 Kolom):**
     - Tren Aduan & Penyelesaian (Line/Area Chart: Masuk vs Selesai, dengan judul pertanyaan yang jelas + tooltip aksesibel).
     - Topik Aduan (Donut/Stacked Chart <= 6 kategori + tabel legenda bernilai persentase & jumlah `N`).
     - Panel Ringkasan / Insight Terukur (berbasis statistik nyata backend + label periode & ukuran sampel `N`, bukan teks AI mengarang bebas).
   - **Baris 4 (Evaluasi & Laporan 3 Kolom + Optional Side Rail):**
     - Merit System Petugas (hanya terlihat oleh role berwenang pada modul aktif, atau berstatus `Menunggu Validasi Rumus` pada MVP P0).
     - Analisa Kepuasan / Indikator IKM (tampil bila aktif dan tervalidasi).
     - Laporan Periodik & Ekspor (daftar laporan tersedia + tombol unduh/buat job ekspor dengan feedback `ToastAlert`).

### 4.2 Tablet (`768px - 1279px`, referensi `tablet-desktop.png`)

- Sidebar berlipat menjadi **Horizontal Top Nav Bar** atau **Drawer Toggle** berlabel `"Menu"` (bukan hamburger tanpa label) dengan tombol `aria-expanded` dan dukungan `Escape`.
- Empat Quick Actions membentuk grid `4 kolom` (`grid-cols-2 md:grid-cols-4`).
- Lima KPI strip membentuk grid `2-3 kolom` adaptif (`flex-wrap` / `grid-cols-2 md:grid-cols-3 lg:grid-cols-5`).
- Baris analitik dan evaluasi reflow menjadi **2 kolom** (`grid-cols-1 md:grid-cols-2`), memastikan tidak ada tabel atau grafik yang terpotong horizontal.

### 4.3 Mobile (`< 768px`, referensi `mobile-beranda.png`, `mobile-buat-aduan.png`, `mobile-cek-status.png`, `mobile-faq-survei.png`)

- **Reflow Khusus Mobile (bukan desktop yang diperkecil, Antislop R-03):**
  - Header ringkas: Logo SAPA + lambang instansi + kartu sapaan pengguna (untuk internal) + lonceng notifikasi (`>= 44x44px` tap target).
  - Banner ringkas dengan rasio terjaga (`aspect-[3/1]`).
  - **Quick Action Grid 2x2:** 4 kartu berikon kotak warna (`#0874E8`, `#16A34A`, `#7046D9`, `#F59E0B`) + label tebal di kanan ikon, masing-masing tinggi minimal `68px` (`>= 44px` tap target).
  - **Ringkasan Layanan Mobile:** Grid `2x2` untuk 4 KPI utama agar teks dan angka tidak berdesakan.
  - **Halaman Sub-Flow Mobile (sesuai 3 mockup sub-halaman):**
    - *Buat Aduan / Konsultasi:* Topbar biru dengan tombol kembali (`<button>` / `<Link>` `44x44px`), kartu instruksi, form satu kolom dengan `<label for>` eksplisit, tanda `*` wajib, counter karakter (`0 / 1.000`), area upload lampiran (`JPG, PNG, PDF maks. 5 MB/file`), dan tombol submit `Kirim Aduan` penuh lebar di bawah (dengan padding bawah cukup agar tidak tertutup keyboard mobile atau bottom nav).
    - *Cek Status Aduan:* Input pencarian nomor tiket / verifikasi, kartu ringkasan status (`#ADN-2026-014572` sebagai contoh placeholder), timeline vertikal progres berikon status (hijau selesai, oranye aktif, abu menunggu) disertai teks status, dan kartu estimasi batas SLA.
    - *FAQ & Survei:* Pencarian FAQ, accordion keyboard-navigable (`aria-expanded`), dan kartu survei rating bintang 1-5 (`radio group` aksesibel dengan keyboard arrow, bukan div klik).
  - **Bottom Navigation Bar (`height: 64px + env(safe-area-inset-bottom)`):** 4 item maksimal (`Beranda`, `Aduan`/`Tugas`, `Notifikasi`, `Profil`), konten utama diberi `pb-24` agar item terakhir tidak tertutup bottom bar.

---

## 5. Pola Komponen Wajib & Feedback Sistem

### 5.1 Larangan Keras `window.alert` dan Penggantinya (`ToastAlert` + `ConfirmDialog`)

- **Aturan Wajib:** Penggunaan `window.alert()`, `window.confirm()`, dan `window.prompt()` **DILARANG KERAS** di seluruh kode React/TypeScript/JS.
- **Sistem `ToastAlert`:**
  - Posisi desktop: pojok kanan atas (`top-5 right-5`, `z-50`), mobile: atas tengah (`top-4 inset-x-4`) agar tidak tertutup keyboard atau bottom bar.
  - Varian: `success` (`#15803D`), `error` (`#DC2626`), `warning` (`#92400E` pada `#FEF3C7` border `#F59E0B`), `info` (`#0563CC`).
  - Aksesibilitas: `role="status"` (`aria-live="polite"`) untuk `info`/`success` dan `role="alert"` (`aria-live="assertive"`) untuk `error`/`warning`. Selalu memiliki tombol tutup ber-`aria-label="Tutup notifikasi"` dan dapat ditutup dengan `Escape`.
  - Auto-dismiss: `4500ms` (dengan pause saat hover/focus agar pengguna sempat membaca).
  - Integrasi Inertia: Dibaca otomatis dari shared prop `flash.toast` pada setiap redirect respons Laravel (`->with('toast', [...])`) maupun dipicu manual via `useToast()`.
- **Dialog Konfirmasi (`ConfirmDialog`):**
  - Dipakai untuk aksi berisiko atau tidak dapat dibatalkan dengan mudah (`Tutup Tiket`, `Batalkan Tiket`, `Cabut Sesi / Nonaktifkan Akun`, `Hapus Soft-Delete`).
  - Menggunakan `<dialog>` native atau portal dengan focus trap, `Escape` untuk batal, dan fokus kembali ke tombol pemicu saat ditutup.

### 5.2 Empat State Data Wajib (Antislop R-27)

Setiap halaman, tabel, grafik, dan panel detail wajib mendefinisikan keempat state ini:
1. **Loading State:** Skeleton layout yang cocok dengan bentuk komponen (baris tabel, kartu KPI, timeline), dilengkapi teks/aria `Memuat data...`. Hindari spinner kosong di tengah layar.
2. **Empty State:** Menjelaskan penyebab kosongnya data (misal belum ada tiket masuk, atau hasil filter tidak cocok) disertai satu tombol aksi nyata (`Buat Tiket Baru` atau `Reset Filter`).
3. **Error State:** Menjelaskan kesalahan yang terjadi secara ramah tanpa membocorkan stack trace, disertai tombol `Coba Lagi`.
4. **Permission Denied State (403 / Scope Mismatch):** Menampilkan pesan jelas bahwa akun/penempatan aktif tidak memiliki mandat akses ke kantor/instansi/tiket tersebut, tanpa tombol aksi mati.

---

## 6. Tata Kelola Motion (`motion/react` v12+)

- Wajib membungkus root aplikasi Inertia di `resources/js/app.tsx` (atau `.jsx`) dengan `<MotionConfig reducedMotion="user">` agar preferensi `prefers-reduced-motion` OS dihormati secara otomatis (Antislop R-39).
- Hanya menganimasikan properti GPU (`transform`: `x`, `y`, `scale`, dan `opacity`). Dilarang menganimasikan `width`, `height`, `top`, `left`, atau `box-shadow` berat per frame.
- **Resep Transisi `Operate` Mode (150ms-220ms):**
  - `ToastAlert` masuk/keluar: `{ initial: { opacity: 0, y: -12, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -8, scale: 0.98 }, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }`.
  - Modal / Drawer (`AnimatePresence`): backdrop `opacity` 150ms; panel `scale: 0.97 -> 1` atau slide `x` 200ms.
  - Indikator Tab / Menu Aktif: `layoutId="sidebar-active-pill"` dengan spring cepat `{ type: "spring", stiffness: 500, damping: 35 }`.
  - Tekan Tombol (`whileTap`): `{ scale: 0.98 }` hanya pada tombol aksi utama dan kartu aksi cepat; jangan menaruh `whileHover` yang mengubah ukuran layout sehingga memicu pergeseran elemen sekitar (CLS = 0).
- **Dilarang:** Animasi loop tanpa henti (`repeat: Infinity`) pada badge, dot notifikasi, atau kartu.

---

## 7. Checklist Pra-Rilis UI (Gabungan 4 Skill)

- [ ] Tidak ada karakter em dash (`U+2014`) di seluruh label UI dan salinan dokumen (Antislop R-02).
- [ ] Semua tombol, link, dropdown, modal, dan form memiliki perilaku nyata atau berlabel jelas `Segera Hadir` untuk modul P1/P2 (R-24, R-26).
- [ ] Tidak ada `window.alert`, `window.confirm`, atau `window.prompt`; seluruh feedback memakai `ToastAlert` dan `ConfirmDialog`.
- [ ] Rasio kontras setiap pasangan teks dan latar terverifikasi `>= 4.5:1` untuk teks normal dan `>= 3.0:1` untuk teks besar / komponen interaktif (R-25).
- [ ] Semua elemen interaktif memakai `<button>` / `<a href>` asli, memiliki `cursor: pointer` saat aktif, `cursor: not-allowed` saat nonaktif, focus ring terlihat jelas, dan `aria-label` untuk tombol ikon saja (R-32, R-39).
- [ ] Seluruh gambar mockup/ikon/logo memiliki `width`/`height` atau `aspect-ratio`, dan hero banner memakai `fetchpriority="high"` tanpa `loading="lazy"` (R-40).
- [ ] Teruji di lebar `375px`, `768px`, `1024px`, dan `1440px` tanpa horizontal overflow, teks terpotong, atau konten tertutup bottom bar mobile (R-03).
