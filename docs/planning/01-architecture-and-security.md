# 01. Arsitektur Aplikasi & Standar Security Controller

> **Pola Inti:** Modular Monolith pada Laravel 13 (PHP 8.3+) + Inertia.js (React) + PostgreSQL, dengan batas domain tegas, *deny-by-default authorization*, dan audit trail transaksional.

---

## 1. Struktur Modul Backend (`app/Domain/` atau `app/Services/`)

Untuk menjaga modularitas tanpa kerumitan microservices pada fase MVP, kode domain diorganisasikan berdasarkan batas modul berikut:

```text
app/
├── Domain/
│   ├── IdentityAccess/     # Auth, sesi, MFA, RoleGrant, AccessScope, ScopeResolver
│   ├── Organization/       # Instansi, Wilayah, Kantor, Unit, Jabatan, Pegawai, Penempatan, Delegasi
│   ├── Ticketing/          # Intake, TicketNumberGenerator, Ticket, TicketTask, Comment, Attachment
│   ├── Workflow/           # TicketStateMachine, TransitionActions, EscalationAction
│   ├── Sla/                # BusinessCalendar, SlaPolicy, SlaCycleCalculator, Pause/Resume
│   ├── Notification/       # OutboxDispatcher, In-App & External Adapters (P1)
│   ├── Analytics/          # DashboardMetricsService, CohortAggregator, ReportJob
│   ├── Knowledge/          # SOP Digital, FAQ, Template Jawaban (P1)
│   └── Audit/              # AuditLogger (append-only), PII Masker
├── Http/
│   ├── Controllers/
│   │   ├── Web/            # Inertia Controllers (halaman UI internal & portal)
│   │   └── Api/V1/         # REST API Controllers (/api/v1/*)
│   ├── Middleware/
│   │   ├── HandleInertiaRequests.php
│   │   ├── EnsureActivePlacement.php
│   │   └── SecurityHeaders.php
│   └── Requests/           # FormRequest terpisah per aksi (authorize + rules + after)
├── Models/                 # Eloquent Models dengan HasUuids, SoftDeletes, Casts, Local Scopes
└── Policies/               # Laravel Policies terhubung ke Spatie Permission + AccessScope
```

---

## 2. Arsitektur Keamanan Berlapis (Security Controller Standard)

Semua endpoint internal (baik route Inertia `web.php` maupun REST `api/v1`) wajib menerapkan **6 Lapis Pengaman Controller**:

### Lapis 1: Middleware Autentikasi, Akun Aktif & Penempatan Efektif
- Pengguna harus terautentikasi (`auth:sanctum` / session web aktif) dengan `users.status === 'ACTIVE'`.
- Middleware `EnsureActivePlacement` memverifikasi bahwa pegawai memiliki minimal satu `assignment` aktif pada tanggal berjalan (`effective_from <= now() <= effective_to`), kecuali `Super Admin Teknis` yang dibatasi pada modul konfigurasi sistem.
- Saat pegawai keluar atau akun dinonaktifkan, seluruh sesi database/token langsung dicabut (`DB::table('sessions')->where('user_id', ...)->delete()` dan `tokens()->delete()`).

### Lapis 2: FormRequest Authorization & Validasi Ketat
- Controller **tidak pernah** menggunakan `$request->all()`. Selalu gunakan `$request->validated()` atau `$request->safe()->only([...])`.
- FormRequest mengeksekusi `authorize(): bool` sebelum validasi payload berjalan, dan menggunakan `after()` untuk validasi lintas-field (misalnya memastikan `target_assignment_id` adalah penempatan aktif yang berwenang atas unit/kantor target).
- **Aturan Anti-Tampering Client Input:** Nilai `origin_office_id`, `created_by`, `actor_assignment_id`, dan `role` **tidak boleh** dipercaya langsung dari payload klien tanpa verifikasi terhadap konteks penempatan aktif pengguna di server. Jika user hanya memiliki 1 penempatan aktif, server mengisinya otomatis; jika multi-penempatan, klien mengirim `assignment_id` aktif yang harus terbukti milik `auth()->id()` di database.

### Lapis 3: Policy & Scope Query (`Deny by Default`)
- Setiap method controller (`index`, `show`, `store`, `update`, `destroy`, dan custom action) wajib memanggil `Gate::authorize(...)` dengan Policy yang memeriksa **5 faktor**:
  1. Permission Spatie (`tickets.read`, `tickets.close`, dll.)
  2. Status aktif penempatan & delegasi sementara yang sah
  3. `AccessScope` (Provinsi / Wilayah / Kantor / Instansi / Unit / Milik Sendiri)
  4. Hubungan dengan tiket (pembuat, owner CSO, PIC sub-task aktif, atasan unit)
  5. Sensitivitas kasus (`sensitivity === 'RESTRICTED'` atau konflik kepentingan)
- Pada daftar dan pencarian (`index`), gunakan Eloquent Local Scope `Ticket::visibleTo($authContext)` agar tiket di luar mandat **tidak pernah** masuk ke hasil query maupun total hitungan pagination.
- Untuk akses tidak berwenang pada endpoint detail (`/tickets/{ticket}`), kebijakan default mengembalikan **403 Forbidden** pada internal API (atau **404 Not Found** pada endpoint publik/tracking untuk mencegah enumerasi ID).

### Lapis 4: Transaksi Database, Optimistic Locking & Atomic Lock
- Seluruh perubahan status tiket, pembuatan nomor tiket, penutupan tiket, dan penugasan PIC dibungkus dalam `DB::transaction(...)`.
- Perubahan tiket wajib memeriksa `version` (Optimistic Locking) untuk mencegah overwrite saat dua petugas membuka tiket yang sama bersamaan:

```php
<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\Workflow\Actions\TransitionTicketAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ticketing\TransitionTicketRequest;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class TicketTransitionController extends Controller
{
    public function __invoke(
        TransitionTicketRequest $request,
        Ticket $ticket,
        TransitionTicketAction $action,
    ): RedirectResponse {
        Gate::authorize('transition', [$ticket, $request->validated('to_status')]);

        $action->handle(
            ticket: $ticket,
            actor: $request->user(),
            toStatus: $request->validated('to_status'),
            expectedVersion: $request->integer('version'),
            reason: $request->validated('reason'),
            resolutionSummary: $request->validated('resolution_summary'),
        );

        return back()->with('toast', [
            'type' => 'success',
            'title' => 'Status tiket diperbarui',
            'message' => "Tiket {$ticket->public_number} berhasil diproses.",
        ]);
    }
}
```

- Jika `expected_version` tidak cocok dengan `tickets.version` saat `UPDATE ... WHERE id = ? AND version = ?`, backend melempar konflik versi (`409 Conflict` di API atau redirect error toast di Inertia).

### Lapis 5: Keamanan File Lampiran (Private Storage)
- Lampiran disimpan di disk privat (`storage/app/private` atau private S3-compatible bucket), **bukan** di `public/storage`.
- Validasi upload:
  - Allowlist MIME & konten nyata: `mimes:jpg,jpeg,png,pdf`, ukuran maksimal `5120` KB (5 MB), maksimal 5 file per tiket/komentar sesuai mockup `mobile-buat-aduan.png`.
  - Nama file diacak (UUID), ekstensi berasal dari MIME terverifikasi.
  - Kolom `scan_status` (`PENDING`, `CLEAN`, `QUARANTINED`). File berstatus `QUARANTINED` diblokir dari unduhan.
- Unduhan lampiran hanya melalui endpoint terotorisasi (`GET /attachments/{attachment}/download`) yang mengecek `Gate::authorize('view', $attachment->ticket)` lalu menghasilkan `Storage::temporaryUrl(...)` berdurasi singkat atau `response()->streamDownload(...)` dengan header `X-Content-Type-Options: nosniff` dan `Content-Disposition: attachment` (atau inline aman untuk PDF/gambar terverifikasi).

### Lapis 6: Audit Log Append-Only, Masking PII & Anti-Leakage
- Tabel `audit_logs` hanya mengizinkan operasi `INSERT` dari aplikasi (tidak ada endpoint `update`/`delete` maupun `SoftDeletes` untuk audit log).
- Data sensitif seperti `nik` atau `phone` di tabel `complainants`:
  - Disimpan terenkripsi menggunakan cast `'encrypted'` pada kolom `TEXT` (ditambah kolom `*_hash` HMAC-SHA256 untuk pencarian/dedup terbatas tanpa membuka plaintext).
  - **Dilarang keras** menulis NIK lengkap, nomor HP penuh, token tracking, password, atau isi lampiran ke `storage/logs/laravel.log` maupun `audit_logs.masked_diff`.
  - Gunakan utilitas `PiiMasker`: `3578********0001` untuk NIK dan `0812****8910` untuk nomor HP saat ditampilkan kepada role tanpa permission `pii.read`.

---

## 3. Perlindungan Tambahan (Web & API)

| Ancaman | Mitigasi Implementasi |
| :--- | :--- |
| **IDOR (Insecure Direct Object Reference)** | UUIDv7/UUIDv4 untuk seluruh PK + wajib `Gate::authorize()` + `scopeBindings()` pada nested route (`/tickets/{ticket}/tasks/{task}`). |
| **Privilege Escalation (Admin Lokal)** | Admin Samsat/Provinsi dilarang memberikan role atau `AccessScope` yang melebihi mandat miliknya sendiri (`GrantAuthorityValidator`). Super Admin Teknis tidak otomatis memiliki `pii.read` atau bypass isi tiket sensitif. |
| **N+1 Query & Data Exposure via Inertia Props** | `Model::preventLazyLoading(! app()->isProduction())` di `AppServiceProvider`; seluruh data ke React dikirim via Resource/DTO eksplisit, bukan mengoper model Eloquent mentah beserta semua relasinya. |
| **Brute Force Login & Tracking Publik** | `RateLimiter` spesifik: login `5/menit` per `login_id|ip`, public tracking `10/menit` per `ip` + `ticket_number`, dan header `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` ketat. |
| **CSRF & XSS** | Cookie `HttpOnly`, `SameSite=Lax`, proteksi XSRF bawaan Inertia/Axios, serta React automatic escaping (dilarang memakai `dangerouslySetInnerHTML` untuk input pengguna/komentar tiket). |
