# 06. Rute Aplikasi, Kontrak Inertia & API v1

> **Konvensi:** Rute Web Inertia (`routes/web.php`) melayani aplikasi UI utama dengan proteksi sesi + CSRF + Policy. Rute API (`/api/v1/*` di `routes/api.php`) disiapkan dengan kontrak konsisten untuk integrasi terotorisasi, komponen asinkron, dan pengujian otomatis.

---

## 1. Kontrak Shared Props Inertia (`HandleInertiaRequests.php`)

Setiap respons Inertia hanya mengirimkan data minimal yang relevan dan aman bagi pengguna aktif (tidak membocorkan tabel user/permission mentah):

```typescript
export interface SharedPageProps {
  auth: {
    user: {
      id: string;
      name: string;
      login_id: string;
      status: 'ACTIVE' | 'SUSPENDED' | 'INACTIVE';
    } | null;
    active_assignment: {
      id: string;
      office_id: string;
      office_code: string;
      office_name: string;
      organization_code: string;
      organization_name: string;
      org_unit_name: string;
      position_name: string;
    } | null;
    available_assignments: Array<{
      id: string;
      label: string;
    }>;
    roles: string[];
    permissions: string[];
    scope_summary: {
      type: 'SYSTEM' | 'PROVINCE' | 'REGION' | 'OFFICE' | 'ORGANIZATION' | 'ORG_UNIT' | 'OWN_TICKETS';
      label: string;
    } | null;
    unread_notifications_count: number;
  };
  flash: {
    toast?: {
      id?: string;
      type: 'success' | 'error' | 'warning' | 'info';
      title: string;
      message?: string;
    } | null;
  };
  integration_statuses: Array<{
    key: 'regident' | 'bapenda' | 'jasa_raharja' | 'whatsapp';
    label: string;
    status: 'CONNECTED' | 'SANDBOX' | 'NOT_ACTIVE';
  }>;
  features: {
    public_portal: boolean;
    survey: boolean;
    merit: boolean;
    ai_assistant: boolean;
  };
}
```

---

## 2. Daftar Rute Web Inertia (`routes/web.php`)

| Method | URI | Nama Rute | Middleware / Otorisasi | Tujuan |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/login` | `login` | `guest` | Halaman login + branding SAPA Samsat |
| `POST` | `/login` | `login.store` | `guest`, `throttle:login` | Autentikasi + pengecekan MFA jika privileged |
| `POST` | `/logout` | `logout` | `auth` | Cabut sesi & invalidasi token |
| `POST` | `/auth/switch-assignment` | `auth.switch-assignment` | `auth` | Ganti penempatan aktif milik user sendiri (tervalidasi DB) |
| `GET` | `/dashboard` | `dashboard` | `auth`, `active.placement` | Dashboard berjenjang sesuai persona & scope |
| `GET` | `/workspace` | `workspace` | `auth`, `active.placement` | Workspace operasional tugas aktif & antrean |
| `GET` | `/tickets` | `tickets.index` | `auth`, `active.placement` (`tickets.read`) | Inbox & semua tiket dalam scope |
| `GET` | `/tickets/create` | `tickets.create` | `auth`, `active.placement` (`tickets.create`) | Form intake buat tiket baru |
| `POST` | `/tickets` | `tickets.store` | `auth`, `active.placement` (`tickets.create`) | Simpan tiket + nomor unik + SLA + redirect + `ToastAlert` |
| `GET` | `/tickets/{ticket}` | `tickets.show` | `auth`, `active.placement`, `can:view,ticket` | Detail tiket, sub-task, timeline, SLA |
| `POST` | `/tickets/{ticket}/assign` | `tickets.assign` | `auth`, `active.placement` | Disposisi awal ke PIC/unit berwenang |
| `POST` | `/tickets/{ticket}/tasks` | `tickets.tasks.store` | `auth`, `active.placement` | Buat sub-task lintas instansi |
| `POST` | `/tickets/{ticket}/tasks/{task}/assign` | `tickets.tasks.assign` | `auth`, `active.placement`, `scopeBindings` | Assign/reassign PIC pada sub-task |
| `POST` | `/tickets/{ticket}/tasks/{task}/resolve` | `tickets.tasks.resolve` | `auth`, `active.placement`, `scopeBindings` | Ajukan penyelesaian sub-task |
| `POST` | `/tickets/{ticket}/comments` | `tickets.comments.store` | `auth`, `active.placement` | Tambah catatan internal / instansi / publik |
| `POST` | `/tickets/{ticket}/transition` | `tickets.transition` | `auth`, `active.placement` | Eksekusi perubahan status tervalidasi `version` |
| `POST` | `/tickets/{ticket}/escalate` | `tickets.escalate` | `auth`, `active.placement` | Eskalasi manual tercatat |
| `GET` | `/attachments/{attachment}/download` | `attachments.download` | `auth`, `active.placement` | Streaming/signed download file privat |
| `GET` | `/tasks` | `tasks.index` | `auth`, `active.placement` | Daftar tugas PIC saya/tim |
| `GET` | `/escalations` | `escalations.index` | `auth`, `active.placement` | Monitoring breach & eskalasi |
| `GET` | `/reports` | `reports.index` | `auth`, `active.placement` (`reports.read`) | Laporan periodik & daftar ekspor |
| `POST` | `/reports` | `reports.store` | `auth`, `active.placement` (`tickets.export`) | Buat job ekspor async XLSX/PDF |
| `GET` | `/reports/{reportJob}/download` | `reports.download` | `auth`, `active.placement` | Unduh hasil ekspor milik scope sah |
| `GET` | `/organization` | `organization.index` | `auth`, `active.placement` (`org.manage`) | Master organisasi, wilayah, kantor, unit, penempatan |
| `GET` | `/admin/users` | `admin.users.index` | `auth`, `active.placement` (`users.manage`) | Manajemen akun, penempatan, cabut sesi |
| `GET` | `/admin/roles` | `admin.roles.index` | `auth`, `active.placement` (`roles.assign`) | Matriks role Spatie & `role_grants` scope |
| `GET` | `/admin/audit-logs` | `admin.audit.index` | `auth`, `active.placement` (`audit.read`) | Audit log read-only ter-masking |

> **Rute Publik (Fase P1, diaktifkan melalui feature flag `features.public_portal`):** `/public/track`, `/public/surveys/{token}`, dan `/public/faq`.

---

## 3. Kontrak API v1 (`/api/v1/*`) & Penanganan Error

### 3.1 Standar Header & Mutasi Aman
- Endpoint mutasi kritis (`POST /api/v1/tickets`, `POST /api/v1/tickets/{ticket}/transition`, `POST /api/v1/tickets/{ticket}/assign`) mendukung header `Idempotency-Key: <uuid>` untuk mencegah duplikasi akibat retry jaringan.
- Endpoint perubahan state tiket wajib menyertakan `version` (expected version) di payload. Jika `version` database sudah berubah, server membalas HTTP **409 Conflict**.

### 3.2 Contoh Kontrak Request & Response (Data Ilustrasi)

**POST `/api/v1/tickets`** (CSO membuka tiket baru):
```json
{
  "service_type": "COMPLAINT",
  "channel": "WALK_IN",
  "category_id": "019363a8-7c10-7000-8000-000000000101",
  "subject": "Kendala verifikasi berkas mutasi masuk",
  "description": "Pelapor membawa berkas fiskal, namun data blokir belum sinkron di loket.",
  "priority": "NORMAL",
  "complainant": {
    "name": "Pelapor Contoh",
    "phone": "081200000000",
    "consent_given": true
  }
}
```
*Catatan keamanan:* Server mengambil `origin_office_id` dan `owner_assignment_id` langsung dari penempatan aktif CSO yang terautentikasi, bukan dari input bebas klien.

**Response `201 Created`:**
```json
{
  "data": {
    "id": "019363a8-9f21-7000-8000-000000000901",
    "public_number": "SAPA-DEMO-20261125-0001",
    "status": "OPEN",
    "priority": "NORMAL",
    "version": 1,
    "opened_at": "2026-11-25T06:30:00Z",
    "sla": {
      "response_due_at": "2026-11-25T08:30:00Z",
      "resolution_due_at": "2026-11-27T09:00:00Z"
    }
  }
}
```

**Response Konflik Versi `409 Conflict`:**
```json
{
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "Tiket telah diperbarui oleh petugas lain. Muat ulang data terbaru sebelum menyimpan perubahan.",
    "current_version": 2
  }
}
```

### 3.3 Standar Kode Status HTTP
- `400 / 422`: Kesalahan validasi input atau prasyarat state machine tidak terpenuhi.
- `401`: Sesi habis atau belum login.
- `403`: Role, permission Spatie, atau `AccessScope` tidak mengizinkan aksi (pada endpoint publik memakai `404` untuk anti-enumeration).
- `409`: Konflik optimistic locking `version` atau status sudah bertransisi.
- `429`: Melebihi batas `RateLimiter` (login, tracking publik, atau ekspor massal).
