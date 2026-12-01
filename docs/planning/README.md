# SAPA SAMSAT Jawa Timur - Master Planning Documentation

Direktori `docs/planning/` ini adalah blueprint teknis dan perencanaan implementasi lengkap untuk membangun aplikasi web **SAPA SAMSAT Jawa Timur** berdasarkan:
- `setup.md` (SRS & System Design Blueprint v1.1)
- `public/mockup/README.md` serta 6 layar mockup klien (`desktop-dashboard.png`, `tablet-desktop.png`, `mobile-beranda.png`, `mobile-buat-aduan.png`, `mobile-cek-status.png`, `mobile-faq-survei.png`)
- `PRODUCT.md` dan `DESIGN.md` di root proyek

---

## 1. Pilihan Arsitektur & Tech Stack Terkonfirmasi

| Layer | Teknologi & Standar | Catatan Status Repositori Saat Ini |
| :--- | :--- | :--- |
| **Backend Framework** | Laravel 13 (`^13.17`), PHP `^8.3` | Sudah terpasang di `composer.json` |
| **Frontend Bridge** | Inertia.js (`inertiajs/inertia-laravel` + `@inertiajs/react`) | Perlu diinstal pada Fase 1 Foundation |
| **UI Library & Styling** | React 19 + TypeScript (disarankan) + Tailwind CSS v4 (`@tailwindcss/vite`) | Tailwind v4 & Vite 8 sudah ada di `package.json`; React + TS perlu diinstal |
| **Animasi** | Motion (`motion/react` v12+) | Perlu diinstal pada Fase 1 (`npm install motion`) |
| **RBAC & Permission** | `spatie/laravel-permission` (konfigurasi UUID + custom `RoleGrant` / `AccessScope`) | Perlu diinstal & dikonfigurasi UUID sebelum migrasi pertama |
| **Database** | PostgreSQL (`pgsql`), UUIDv7/UUIDv4 PK, Composite & Partial Indexes, `SoftDeletes` | `.env.example` sudah mengarah ke `DB_CONNECTION=pgsql` |
| **Feedback UI** | Komponen kustom `ToastAlert` & `ConfirmDialog` (nol `window.alert`/`confirm`) | Dirancang di `05-frontend-react-inertia-components.md` |
| **Testing & Quality** | Pest v5 (`pestphp/pest` `^5.3`) + Laravel Pint (`^1.27`) | Sudah terpasang di `composer.json` |

---

## 2. Daftar Dokumen Perencanaan (`docs/planning/`)

| No | Dokumen | Cakupan Utama |
| :---: | :--- | :--- |
| **01** | [01-architecture-and-security.md](./01-architecture-and-security.md) | Modular monolith Laravel 13, boundary modul, pola **Security Controller** (FormRequest, Policy, server-derived scope, anti-IDOR, optimistic locking, private storage, rate limiting, audit log, masking PII). |
| **02** | [02-database-schema-postgresql.md](./02-database-schema-postgresql.md) | ERD lengkap, aturan PostgreSQL UUID PK, `SoftDeletes`, partial unique index (`WHERE deleted_at IS NULL`), composite/partial index terukur, Spatie UUID tables, dan anti-cycle validation. |
| **03** | [03-rbac-spatie-and-scope.md](./03-rbac-spatie-and-scope.md) | Pemetaan 12 role, permission granular Spatie, matriks otorisasi, `AuthorizationContext` & `ScopeResolver` (Instansi, Wilayah, Kantor, Unit, Penempatan Efektif, Delegasi, Kasus Sensitif). |
| **04** | [04-ticketing-workflow-and-sla.md](./04-ticketing-workflow-and-sla.md) | State machine tiket (`OPEN` sampai `CLOSED`/`REOPENED`/`CANCELLED`), penomoran unik atomik, parent ticket vs sub-task lintas instansi (Polri/Bapenda/Jasa Raharja), kalender SLA WIB, pause/resume, eskalasi idempotent, dan rumus metrik cohort. |
| **05** | [05-frontend-react-inertia-components.md](./05-frontend-react-inertia-components.md) | Struktur folder React/Inertia bersih, Layout AppShell responsif mockup-first, spesifikasi `ToastAlert` & `ConfirmDialog`, Motion (`motion/react`), Chart aksesibel, dan 4 state UI wajib. |
| **06** | [06-api-routes-and-contracts.md](./06-api-routes-and-contracts.md) | Peta rute Inertia (`web.php`) dan REST API v1 (`api.php`), shared Inertia props (`auth`, `flash.toast`), kontrak request/response, optimistic locking `version`, dan format error standar. |
| **07** | [07-implementation-roadmap-and-testing.md](./07-implementation-roadmap-and-testing.md) | Roadmap bertahap Fase 0-5 (prioritas **MVP P0 internal** lalu **P1** dan **P2**), matriks pengujian Pest v5 (Unit, Feature, Security/IDOR, Concurrency), verifikasi UI (`impeccable` + `antislop`), dan daftar pertanyaan validasi SOP/Klien. |

---

## 3. Ruang Lingkup Rilis Terkonfirmasi

- **Target Utama (MVP P0 Internal):**
  1. Autentikasi, manajemen sesi, & kesiapan MFA akun privileged (FR-01).
  2. Master Organisasi: Instansi, Wilayah pohon, Kantor Samsat, Unit organisasi pohon, Jabatan, Pangkat, Pegawai, Penempatan bertanggal efektif, Relasi atasan & koordinasi, Delegasi sementara (FR-02, FR-03).
  3. RBAC Spatie + `AccessScope` + Policy Engine deny-by-default.
  4. Ticketing Inti: Intake CSO, generator nomor tiket unik, Inbox & pencarian scoped, Disposisi & Sub-task lintas instansi, Timeline internal/publik & lampiran privat, State machine `OPEN` -> `CLOSED`/`REOPENED`/`CANCELLED` (FR-04 s.d. FR-08).
  5. SLA & Eskalasi dasar berbasis jam kerja `Asia/Jakarta` dan scheduler idempotent (FR-09).
  6. Dashboard berjenjang sesuai persona & scope, Ekspor laporan dasar async/terotorisasi, serta Audit Log append-only (FR-10 s.d. FR-12).
- **Fase Berikutnya (P1 & P2):**
  - **P1:** Portal tracking publik terbatas (FR-13), Survei kepuasan pascapenyelesaian (FR-14), SOP/FAQ/Template jawaban berversi (FR-15, FR-22), Notifikasi WhatsApp/Email resmi (FR-16), Merit system (FR-17), Analitik tren statistik (FR-18).
  - **P2:** AI Assistant berbasis SOP published dengan human review (FR-19), Integrasi resmi API Regident/Bapenda/Jasa Raharja (FR-20), Pengaduan mandiri masyarakat (FR-21).
