# 07. Roadmap Implementasi, Strategi Pengujian & Validasi Klien

---

## 1. Rencana Instalasi Dependensi Awal (Fase 1)

Saat implementasi Fase 1 dimulai, paket berikut perlu dipasang dan diverifikasi versinya terhadap Laravel 13 & PHP 8.3+:

1. **Backend (Composer):**
   - `inertiajs/inertia-laravel` (adapter Inertia sisi Laravel)
   - `spatie/laravel-permission` (RBAC dengan konfigurasi UUID PK)
   - `laravel/sanctum` (jika autentikasi token `/api/v1` digunakan oleh klien eksternal)
   - `maatwebsite/excel` / `openspout/openspout` & `barryvdh/laravel-dompdf` (ekspor laporan XLSX/PDF di Fase 3)
2. **Frontend (NPM):**
   - `react`, `react-dom`, `@types/react`, `@types/react-dom`, `typescript`
   - `@inertiajs/react`, `@vitejs/plugin-react`
   - `motion` (`motion/react` v12+)
   - `lucide-react` (ikon UI konsisten ukuran `16px`/`20px`/`24px` sebagai pendamping aset gambar mockup yang sah)
   - `recharts` atau `chart.js` + `react-chartjs-2` (grafik Tren & Donut dengan legenda aksesibel)

---

## 2. Roadmap Implementasi Bertahap (Sesuai Scope MVP P0 Terkonfirmasi)

| Fase | Ruang Lingkup & Deliverable | Kriteria Kelulusan (Exit Criteria) |
| :--- | :--- | :--- |
| **Fase 0: Discovery & Validasi SOP** | Validasi SOP tiket, struktur instansi/kantor resmi, aset logo resmi, peninjauan `PRODUCT.md`, `DESIGN.md`, dan `docs/planning/`. | Sign-off daftar role/scope MVP P0, aturan transisi status, dan aset branding resmi. |
| **Fase 1: Foundation (Auth, Org, Spatie RBAC & App Shell)** | Setup PostgreSQL + UUID + `SoftDeletes`, migrasi Organisasi/Wilayah/Kantor/Unit/Penempatan/Delegasi, Spatie UUID + `RoleGrant` + `AccessScope`, Login/Sesi/Audit Log, serta App Shell React/Inertia (`TopHeader`, `SidebarNav`, `ToastAlert`, `ConfirmDialog`). | Uji isolasi scope antar-kantor/instansi lulus; anti-cycle unit/atasan lulus; nol `window.alert`. |
| **Fase 2: Core Ticketing, Sub-Task & SLA Engine** | Generator nomor tiket atomik, Intake CSO, Inbox & Pencarian scoped, Disposisi & Sub-Task lintas instansi, Lampiran privat, State Machine (`OPEN` s.d. `CLOSED`/`REOPENED`/`CANCELLED`), Kalender SLA `Asia/Jakarta` & Scheduler eskalasi idempotent. | Seluruh 9 skenario end-to-end (langsung selesai, multi-instansi, pending, breach, verifikasi gagal, reopen, cancel, mutasi) lulus di Pest. |
| **Fase 3: MVP Pilot (Dashboard, Laporan & UAT)** | Dashboard berjenjang per persona sesuai mockup, definisi metrik cohort teruji, Job ekspor laporan async terotorisasi, backup/restore test, serta training CSO & PIC pilot. | UAT pilot kantor Samsat ditandatangani; `impeccable detect` dan `antislop` Delivery Gate PASS; p95 API baca `<= 1s` & dashboard `<= 3s` pada beban uji pilot. |
| **Fase 4: Service Excellence (P1)** | Portal tracking publik terbatas (token/OTP + anti-enumeration), Survei kepuasan pascapenyelesaian, SOP Digital/FAQ/Template berversi, Notifikasi WhatsApp/Email resmi, Merit System (dengan human review), & Analitik tren. | Validasi metode IKM & merit oleh instansi; uji brute-force token tracking lulus. |
| **Fase 5: Intelligent Samsat (P2)** | Pengaduan mandiri masyarakat (anti-spam), AI Assistant berbasis SOP published (human-in-the-loop), Data mining lanjutan, & Adapter API resmi Regident/Bapenda/Jasa Raharja. | Persetujuan API & keamanan PII lintas instansi; fallback manual tetap berfungsi saat API eksternal mati. |

---

## 3. Strategi Pengujian Menyeluruh (Pest v5 + UI Audit)

### 3.1 Backend Test Suite (`tests/Unit` & `tests/Feature` dengan Pest v5)
1. **Unit Tests:**
   - Validasi seluruh transisi legal & ilegal pada `TicketStateMachine`.
   - `BusinessCalendarCalculator`: hitung deadline melompati akhir pekan & hari libur WIB, serta perhitungan pause SLA.
   - Anti-cycle detector pada `OrgUnit`, `Region`, dan `Assignment` supervisor.
   - `PiiMasker` untuk masking NIK & nomor telepon.
2. **Feature & Concurrency Tests:**
   - Pembuatan nomor tiket paralel (`ticket_sequences` atomik tanpa duplikat).
   - Optimistic locking: dua request `transition` dengan `version = 1` bersamaan -> request kedua harus mendapat `409 Conflict`.
   - Parent ticket ditolak menuju `CLOSED` apabila salah satu `ticket_tasks` wajib masih `IN_PROGRESS`.
   - Scheduler SLA dijalankan 2x berturut-turut -> hanya menghasilkan 1 baris `escalations` dan 1 notifikasi per `dedup_key`.
3. **Security & Authorization Tests (Wajib):**
   - CSO Kantor A mencoba `GET /tickets/{id}` atau `POST /tickets/{id}/transition` milik Kantor B -> wajib `403`.
   - PIC Bapenda mencoba membaca lampiran khusus sub-task Polri tanpa mandat -> wajib `403`.
   - Admin Samsat mencoba memberi role `pimpinan_provinsi` atau scope `PROVINCE` -> wajib ditolak.
   - Pengiriman `origin_office_id` palsu di payload `POST /tickets` -> harus diabaikan/ditolak dan tetap memakai penempatan aktif user.
   - Unduhan `/attachments/{id}/download` untuk file `QUARANTINED` atau lintas scope -> wajib ditolak.
   - Mutasi penempatan (set `effective_to` lampau) langsung mencabut akses tiket kantor lama sambil menjaga snapshot historis `ticket_events`.

### 3.2 Frontend & Quality Verification (Wajib Sebelum Rilis UI)
- Jalankan `vendor/bin/pint --format agent` setelah perubahan PHP.
- Jalankan `npm run build` dan cek tidak ada error console/TypeScript.
- Jalankan `impeccable detect --json <target>` untuk memverifikasi kontras, tipografi, dan kepatuhan desain.
- Lakukan click-through verifikasi sesuai **Antislop Delivery Gate** pada breakpoint `375px`, `768px`, `1024px`, dan `1440px`, termasuk pengujian navigasi keyboard (`Tab`, `Enter`, `Space`, `Escape`), 4 data state (`loading`, `empty`, `error`, `permission-denied`), serta verifikasi `ToastAlert` dan `ConfirmDialog`.

---

## 4. Daftar Pertanyaan Validasi Terbuka untuk Klien & Pemilik SOP

Sebelum Fase 2 dikunci ke produksi, konfirmasikan hal berikut bersama tim Samsat Jawa Timur (Polri, Bapenda, Jasa Raharja):
1. Pengesahan format baku nomor tiket dan apakah seluruh konsultasi ringan wajib dibuka sebagai tiket.
2. Daftar final kategori aduan, prioritas, dan aturan pending (kapan SLA boleh di-pause bila menunggu masyarakat).
3. Batas waktu SLA respons pertama dan penyelesaian per kategori serta jalur eskalasi resmi per instansi.
4. Kebijakan penanganan keluhan sensitif (dugaan pelanggaran perilaku petugas) dan batas retensi/penghapusan PII (NIK & nomor HP).
5. Persetujuan penggunaan logo resmi Polri, Pemprov Jatim, Bapenda, Jasa Raharja, dan foto petugas untuk menggantikan aset ilustrasi di `public/mockup/`.
