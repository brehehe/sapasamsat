# 05. Arsitektur Frontend React + Inertia, ToastAlert & Motion

> **Panduan Skill:** `DESIGN.md`, **UI/UX Pro Max**, **Impeccable (Operate Mode)**, **Antislop (DURING Mode)**, dan **Framer Motion (`motion/react` v12+)**.

---

## 1. Struktur Direktori Frontend (`resources/js/`)

Komponen dipecah secara rapi dengan tanggung jawab tunggal (*single responsibility*), menghindari komponen monolitik beratus-ratus baris:

```text
resources/js/
├── app.tsx                             # Entry Inertia + <MotionConfig reducedMotion="user"> + <ToastProvider>
├── types/
│   ├── index.d.ts                      # Shared Inertia props (auth, scope, flash.toast, enums)
│   ├── ticket.ts                       # Tipe Ticket, TicketTask, TicketEvent, SlaCycle
│   └── organization.ts                 # Tipe Office, Organization, OrgUnit, Assignment
├── hooks/
│   ├── useToast.ts                     # Hook untuk memicu ToastAlert secara imperatif & dari flash Inertia
│   ├── usePermission.ts                # Helper can('tickets.close') & hasScope(...) untuk kontrol visibilitas UI
│   └── useDebounce.ts                  # Debounce filter pencarian agar hemat request Inertia
├── layouts/
│   ├── AppShellLayout.tsx              # Header gradasi + Sidebar navy + Mobile drawer + Bottom bar
│   ├── AuthLayout.tsx                  # Layout halaman login & verifikasi MFA bertema SAPA Samsat
│   └── PublicPortalLayout.tsx          # Layout portal tracking & FAQ publik (Fase P1)
├── components/
│   ├── ui/
│   │   ├── Button.tsx                  # Varian aksesibel (#0563CC primer, #DC2626 bahaya, dll.) + loading state
│   │   ├── StatusBadge.tsx             # Badge status dengan Ikon + Teks + Warna WCAG AA (R-25)
│   │   ├── Card.tsx                    # Kartu #FFFFFF border #D3E1F0 radius 12px
│   │   ├── FormField.tsx               # Wrapper <label htmlFor>, input/select/textarea, error text, counter
│   │   ├── DataStateWrapper.tsx        # Menangani 4 state wajib: LoadingSkeleton, EmptyState, ErrorState, DeniedState
│   │   └── Pagination.tsx              # Kontrol pagination keyboard-accessible
│   ├── feedback/
│   │   ├── ToastAlert.tsx              # Komponen ToastAlert individual dengan AnimatePresence & role="alert"/"status"
│   │   ├── ToastContainer.tsx          # Portal container top-right (desktop) / top-center (mobile)
│   │   └── ConfirmDialog.tsx           # Pengganti mutlak window.confirm() dengan <dialog>/focus-trap & Escape
│   ├── navigation/
│   │   ├── TopHeader.tsx               # Logo SAPA, lambang instansi, slogan kuning, notifikasi, profil switcher
│   │   ├── SidebarNav.tsx              # Sidebar navy (#06234F) collapsible + panel Data Terintegrasi jujur
│   │   └── MobileBottomNav.tsx         # Navigasi bawah mobile (>= 44px tap target, safe-area padding)
│   ├── dashboard/
│   │   ├── HeroBannerCard.tsx          # Banner SAPA (fetchpriority="high", dimensi eksplisit) + 4 Quick Actions
│   │   ├── KpiStrip.tsx                # 5 Kartu KPI + catatan subset Overdue + filter Scope/Periode
│   │   ├── TrendChartCard.tsx          # Line/Area chart Masuk vs Selesai + tabel ringkas aksesibel
│   │   ├── TopicDonutCard.tsx          # Donut kategori <= 6 slice + legenda persentase & jumlah N
│   │   ├── AnalyticalInsightCard.tsx   # Insight terukur berbasis data backend + catatan periode & sampel N
│   │   └── ReportsQuickList.tsx        # Daftar laporan periodik & tombol ekspor (feedback ToastAlert)
│   └── tickets/
│       ├── TicketFiltersBar.tsx        # Pencarian, status, prioritas, SLA overdue, kantor
│       ├── TicketTable.tsx             # Tabel desktop + card reflow otomatis untuk viewport mobile
│       ├── TicketTimeline.tsx          # Timeline kronologis (sesuai mockup mobile-cek-status.png)
│       ├── SubTaskPanel.tsx            # Daftar sub-task lintas instansi (Polri/Bapenda/Jasa Raharja)
│       └── AttachmentDropzone.tsx      # Upload privat JPG/PNG/PDF maks 5MB/file, maks 5 file
└── pages/
    ├── Auth/Login.tsx
    ├── Dashboard/Index.tsx             # Beranda adaptif per role (CSO, PIC, Supervisor, Pimpinan, Admin, Auditor)
    ├── Workspace/Index.tsx             # Antrean aktif & tugas perlu perhatian hari ini
    ├── Tickets/
    │   ├── Index.tsx                   # Daftar semua tiket / inbox scoped
    │   ├── Create.tsx                  # Form intake tiket (desktop 2-kolom rapi / mobile 1-kolom sesuai mockup)
    │   └── Show.tsx                    # Detail lengkap, disposisi, sub-task, timeline, SLA, aksi transisi
    ├── Tasks/Index.tsx                 # Tugas Saya (untuk PIC lintas instansi)
    ├── Escalations/Index.tsx           # Monitoring SLA & Eskalasi
    ├── Reports/Index.tsx               # Laporan & Job Ekspor
    ├── Organization/Index.tsx          # Master instansi, wilayah, kantor, unit, penempatan, delegasi
    ├── Admin/
    │   ├── Users/Index.tsx
    │   ├── Roles/Index.tsx
    │   ├── Settings/Index.tsx
    │   └── AuditLogs/Index.tsx
    └── Errors/StatusPage.tsx           # Halaman 403, 404, 500 konsisten dengan tema SAPA Samsat
```

---

## 2. Pengganti Mutlak `window.alert` & `window.confirm`: `ToastAlert` + `ConfirmDialog`

Aturan proyek melarang keras `window.alert()`, `window.confirm()`, dan `window.prompt()`.

### 2.1 Spesifikasi `ToastAlert` (`components/feedback/ToastAlert.tsx`)
1. **Sinkronisasi Otomatis dengan Laravel Inertia Flash:**
   - Setiap controller web yang melakukan mutasi mengembalikan `->with('toast', ['type' => 'success', 'title' => '...', 'message' => '...'])`.
   - `AppShellLayout` (atau `ToastFlashListener` di dalam provider) memantau `usePage().props.flash?.toast` melalui `useEffect` dan mendorongnya ke antrean toast (maksimal 3 toast tampil bersamaan agar tidak menutupi layar).
2. **Pemanggilan Imperatif di Client (`useToast()`):**
   - Dipakai untuk validasi file terlalu besar di client, salin nomor tiket (`toast.info('Nomor tiket disalin', ticket.public_number)`), atau kegagalan jaringan Inertia (`onError`).
3. **Aksesibilitas & Interaksi:**
   - `type === 'error' || type === 'warning'` memakai `role="alert"` (`aria-live="assertive"`).
   - `type === 'success' || type === 'info'` memakai `role="status"` (`aria-live="polite"`).
   - Auto-dismiss `4500ms` dengan timer dijeda otomatis saat pointer hover atau keyboard focus berada di dalam toast.
   - Tombol tutup eksplisit `<button type="button" aria-label="Tutup notifikasi">` dengan target klik `>= 44x44px` di mobile, serta mendukung tombol `Escape` untuk menutup toast terbaru.
4. **Warna Terverifikasi WCAG AA (bukan warna mentah yang gagal kontras):**
   - `success`: Latar `#FFFFFF`, aksen ikon `#15803D`, border `#86EFAC`, teks `#102044`
   - `error`: Latar `#FEF2F2`, aksen ikon `#DC2626`, border `#FCA5A5`, teks `#991B1B`
   - `warning`: Latar `#FFFBEB`, aksen ikon `#B45309`, border `#FCD34D`, teks `#92400E`
   - `info`: Latar `#EFF6FF`, aksen ikon `#0563CC`, border `#93C5FD`, teks `#102044`

### 2.2 Spesifikasi `ConfirmDialog` (`components/feedback/ConfirmDialog.tsx`)
- Menggantikan seluruh `window.confirm()` untuk aksi berisiko (`Tutup Tiket`, `Batalkan Tiket`, `Buka Kembali Tiket`, `Cabut Sesi User`, `Nonaktifkan Penempatan`).
- Menggunakan elemen `<dialog>` atau modal dengan focus trap, judul jelas, deskripsi konsekuensi aksi, input alasan opsional/wajib (sesuai aturan state machine), tombol batal fokus awal untuk aksi destruktif, dan dukungan penutupan via `Escape`.

---

## 3. Tata Kelola Framer Motion (`motion/react` v12+)

- **Import Baku:** `import { MotionConfig, motion, AnimatePresence } from 'motion/react';`
- **Root Wrapper di `app.tsx`:**
  ```tsx
  <MotionConfig reducedMotion="user">
    <ToastProvider>
      <App {...props} />
    </ToastProvider>
  </MotionConfig>
  ```
- **Standar Animasi `Operate` Mode (MOTION 1):**
  - Durasi cepat `0.16s` hingga `0.22s` dengan easing `[0.22, 1, 0.36, 1]` agar petugas loket tidak pernah menunggu animasi selesai sebelum mengklik.
  - Gunakan `AnimatePresence` untuk:
    1. Daftar `ToastAlert` (slide Y `-10px` + opacity).
    2. `ConfirmDialog` & Drawer detail/filter mobile (opacity backdrop + slide/scale halus).
    3. Ekspansi accordion FAQ / detail sub-task (opacity + translateY halus, bukan animasi `height: auto` yang memicu reflow berat jika tidak memakai `layout`).
  - Gunakan `layoutId="sidebar-active-pill"` pada item menu sidebar aktif agar perpindahan antarhalaman terasa halus.
  - **Larangan Mutlak:** Jangan gunakan `whileHover={{ scale: ... }}` pada baris tabel atau card yang berdekatan jika menyebabkan layout shift; gunakan transisi warna latar/border CSS (`transition-colors duration-150`). Jangan gunakan animasi `repeat: Infinity` pada dot notifikasi atau ikon (Antislop R-19).

---

## 4. Kesetiaan Komponen terhadap 6 Mockup Klien & Aturan Responsif

| Layar Mockup | Perilaku Implementasi Nyata | Catatan Antislop & Aksesibilitas |
| :--- | :--- | :--- |
| `desktop-dashboard.png` | Header gradasi biru + Sidebar navy (`248px`) + Hero banner & 4 quick action + 5 KPI + 3 panel analitik + 3 panel evaluasi/laporan. | Panel kanan `Layanan Samsat Digital` yang berisi ilustrasi HP pada mockup **dihapus sebagai hiasan statis** dan diganti panel aksi/status portal yang fungsional sesuai `setup.md` 7.5. Angka mockup tidak boleh di-hardcode sebagai data live. |
| `tablet-desktop.png` | Sidebar berlipat menjadi bar navigasi atas / drawer toggle `"Menu"`; 4 quick action sejajar; KPI wrap 2-3 kolom; analitik 2 kolom. | Pastikan dropdown `Layanan Samsat` dan `Manajemen & Analitik` dapat dibuka dengan `Enter`/`Space` dan ditutup `Escape`, tidak hover-only. |
| `mobile-beranda.png` | Header ringkas + kartu sapaan user + banner aspect 3:1 + grid Quick Action 2x2 + grid KPI 2x2 + tombol `Layanan Samsat Digital` + Bottom Nav 4 item. | Konten diberi `pb-24` agar item terbawah tidak tertutup bottom nav; seluruh tap target minimal `44x44px`. |
| `mobile-buat-aduan.png` | Form 1 kolom dengan ikon input kiri, `<label htmlFor>`, tanda `*`, counter `0 / 1.000`, dropzone upload maks 5 file (5 MB), tombol submit biru penuh lebar. | Catatan `setup.md` 5.1: NIK & No. HP dibuat **opsional/kondisional sesuai kategori & SOP** di form intake CSO (tidak wajib mutlak untuk konsultasi ringan kecuali disahkan SOP). |
| `mobile-cek-status.png` | Input cari tiket + kartu ringkasan tiket + timeline vertikal dengan ikon & badge status teks + kartu estimasi SLA. | Setiap titik timeline menampilkan ikon + teks status (`Selesai`, `Dalam Proses`, `Menunggu`), bukan kode warna saja. |
| `mobile-faq-survei.png` | Pencarian FAQ + accordion pertanyaan + widget rating bintang 1-5 + textarea saran `0/500`. | Accordion memakai `<button aria-expanded>` dan panel ber-`aria-controls`; rating bintang memakai `<fieldset>` + radio group agar bisa dipilih via tombol panah keyboard. |
