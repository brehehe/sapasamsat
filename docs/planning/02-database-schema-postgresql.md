# 02. Desain Database PostgreSQL (UUID, Indexing & SoftDeletes)

> **Engine:** PostgreSQL 16+  
> **Konvensi Utama:** Seluruh Primary Key menggunakan `UUID` (Laravel `HasUuids` / UUIDv7 terurut waktu untuk performa B-Tree index), seluruh timestamp menggunakan `timestamptz` (disimpan UTC, diformat `Asia/Jakarta` WIB di UI), dan entitas master/operasional menerapkan `SoftDeletes` (`deleted_at`) kecuali tabel append-only (`ticket_events`, `audit_logs`, `integration_logs`).

---

## 1. Entity Relationship Diagram (Konseptual)

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ ORG_UNITS : owns
  ORGANIZATIONS ||--o{ POSITIONS : defines
  ORGANIZATIONS ||--o{ RANKS : defines
  ORGANIZATIONS ||--o{ EMPLOYEES : employs
  REGIONS ||--o{ REGIONS : parent
  REGIONS ||--o{ OFFICES : contains
  OFFICES ||--o{ OFFICE_ORGANIZATIONS : joins
  ORGANIZATIONS ||--o{ OFFICE_ORGANIZATIONS : joins
  EMPLOYEES ||--o| USERS : has_account
  EMPLOYEES ||--o{ ASSIGNMENTS : placed_in
  OFFICES ||--o{ ASSIGNMENTS : hosts
  ORG_UNITS ||--o{ ASSIGNMENTS : unit
  POSITIONS ||--o{ ASSIGNMENTS : holds
  ASSIGNMENTS ||--o{ ASSIGNMENTS : supervises
  USERS ||--o{ ROLE_GRANTS : granted
  ROLES ||--o{ ROLE_GRANTS : maps
  ACCESS_SCOPES ||--o{ ROLE_GRANTS : scopes
  ASSIGNMENTS ||--o{ ROLE_GRANTS : binds_to
  OFFICES ||--o{ TICKETS : originates
  CATEGORIES ||--o{ TICKETS : classifies
  COMPLAINANTS ||--o{ TICKETS : submits
  USERS ||--o{ TICKETS : creates
  TICKETS ||--o{ TICKET_TASKS : splits_into
  TICKET_TASKS ||--o{ TASK_ASSIGNMENTS : assigned_to
  ASSIGNMENTS ||--o{ TASK_ASSIGNMENTS : handles
  TICKETS ||--o{ TICKET_EVENTS : logs
  TICKETS ||--o{ TICKET_COMMENTS : discusses
  TICKETS ||--o{ ATTACHMENTS : attaches
  TICKETS ||--o{ SLA_CYCLES : tracks
  SLA_CYCLES ||--o{ SLA_PAUSES : pauses
  TICKETS ||--o{ ESCALATIONS : triggers
```

---

## 2. Konfigurasi UUID & SoftDeletes di Laravel + PostgreSQL

### 2.1 Aturan UUID Primary Key & Spatie Permission
- Seluruh model domain memakai trait `Illuminate\Database\Eloquent\Concerns\HasUuids` (Laravel 13 menghasilkan UUIDv7 secara default via `Str::orderedUuid()` / `Str::uuid7()`, sehingga penyisipan B-Tree PostgreSQL tidak mengalami fragmentasi acak seperti UUIDv4).
- **Spatie Laravel Permission (`spatie/laravel-permission`):**
  - Sebelum menjalankan migrasi Spatie, aktifkan `uuid` di migrasi Spatie:
    - Tabel `roles`: `id` (`uuid` PK), `name`, `guard_name`, `code` (unique), `description`, `timestampsTz()`, `softDeletesTz()`.
    - Tabel `permissions`: `id` (`uuid` PK), `name`, `guard_name`, `module`, `description`, `timestampsTz()`.
    - Pivot `model_has_roles` & `model_has_permissions`: ganti kolom `model_id` menjadi `uuid('model_uuid')` (atau konfigurasikan `column_names.model_morph_key => 'model_uuid'` di `config/permission.php`), dan `role_id` / `permission_id` bertipe `uuid`.
    - Gunakan model kustom `App\Models\Role` (`extends Spatie\Permission\Models\Role` + `use HasUuids, SoftDeletes`) dan `App\Models\Permission` (`extends Spatie\Permission\Models\Permission` + `use HasUuids`), lalu daftarkan pada `config/permission.php`.

### 2.2 Aturan SoftDeletes & Partial Unique Index PostgreSQL
Pada PostgreSQL, `UNIQUE (code)` biasa akan menolak pembuatan ulang kode yang sama setelah record di-soft-delete. Karena itu, setiap kolom unik pada tabel ber-`SoftDeletes` **wajib** memakai **PostgreSQL Partial Unique Index**:

```sql
CREATE UNIQUE INDEX offices_code_unique_active
    ON offices (code)
    WHERE deleted_at IS NULL;
```

Dalam Laravel Migration:
```php
$table->unique('code')->whereNull('deleted_at'); // atau DB::statement() untuk portabilitas eksplisit PostgreSQL
```

---

## 3. Kamus Tabel Inti, Kolom, SoftDeletes & Strategi Indexing

### 3.1 Modul Organisasi & Kepegawaian

| Tabel | Kolom Kunci & Atribut | SoftDeletes | Index & Constraint Utama |
| :--- | :--- | :---: | :--- |
| `organizations` | `id` (uuid PK), `code` (varchar 32), `name`, `type` (`POLRI`, `BAPENDA`, `JASA_RAHARJA`, `PEMPROV`), `is_active` | Ya | Partial unique `(code) WHERE deleted_at IS NULL` |
| `regions` | `id` (uuid PK), `parent_id` (uuid nullable FK self), `code`, `name`, `level` (`PROVINCE`, `KOORWIL`, `KAB_KOTA`), `is_active` | Ya | Partial unique `(code) WHERE deleted_at IS NULL`; Index `(parent_id)` |
| `offices` | `id` (uuid PK), `region_id` (uuid FK), `code` (e.g. `SBY-TIMUR`), `name`, `address`, `timezone` (default `Asia/Jakarta`), `service_hours` (jsonb), `is_active` | Ya | Partial unique `(code) WHERE deleted_at IS NULL`; Index `(region_id, is_active)` |
| `office_organizations` | `id` (uuid PK), `office_id` (uuid FK), `organization_id` (uuid FK), `effective_from` (date), `effective_to` (date nullable) | Ya | Index `(office_id, organization_id, effective_to)` |
| `org_units` | `id` (uuid PK), `organization_id` (uuid FK), `parent_id` (uuid nullable FK self), `code`, `name`, `is_active` | Ya | Partial unique `(organization_id, code) WHERE deleted_at IS NULL`; Index `(organization_id, parent_id)` |
| `positions` | `id` (uuid PK), `organization_id` (uuid FK), `name`, `type` (`STRUCTURAL`, `FUNCTIONAL`), `is_active` | Ya | Index `(organization_id, is_active)` |
| `ranks` | `id` (uuid PK), `organization_id` (uuid FK), `code`, `name`, `sort_order` | Ya | Index `(organization_id, sort_order)` |
| `employees` | `id` (uuid PK), `organization_id` (uuid FK), `rank_id` (uuid nullable FK), `employee_ref` (NIP/NRP terenkripsi/terbatas), `employee_ref_hash` (char 64), `full_name`, `is_active` | Ya | Partial unique `(organization_id, employee_ref_hash) WHERE deleted_at IS NULL` |
| `users` | `id` (uuid PK), `employee_id` (uuid nullable FK), `login_id` (varchar 100), `email`, `password`, `status` (`ACTIVE`, `SUSPENDED`, `INACTIVE`), `mfa_enabled`, `mfa_secret` (encrypted), `last_login_at` | Ya | Partial unique `(login_id) WHERE deleted_at IS NULL`; Partial unique `(email) WHERE deleted_at IS NULL` |
| `assignments` | `id` (uuid PK), `employee_id` (uuid FK), `office_id` (uuid FK), `org_unit_id` (uuid FK), `position_id` (uuid FK), `supervisor_assignment_id` (uuid nullable FK self), `is_primary`, `effective_from` (timestamptz), `effective_to` (timestamptz nullable) | Ya | Index `(employee_id, effective_from, effective_to)`; Index `(office_id, org_unit_id) WHERE deleted_at IS NULL AND effective_to IS NULL`; Index `(supervisor_assignment_id)` |
| `coordination_links` | `id` (uuid PK), `from_unit_id` (uuid FK), `to_unit_id` (uuid FK), `purpose`, `effective_from`, `effective_to` | Ya | Index `(from_unit_id, to_unit_id)` |
| `delegations` | `id` (uuid PK), `grantor_assignment_id` (uuid FK), `delegate_assignment_id` (uuid FK), `scope_id` (uuid FK), `permission_subset` (jsonb), `starts_at`, `ends_at`, `approved_by` (uuid FK), `status` (`PENDING`, `ACTIVE`, `REVOKED`, `EXPIRED`) | Ya | Index `(delegate_assignment_id, status, starts_at, ends_at)` |

### 3.2 Modul RBAC Scope Extension (Spatie + Mandate Scope)

| Tabel | Kolom Kunci & Atribut | SoftDeletes | Index & Constraint Utama |
| :--- | :--- | :---: | :--- |
| `roles` (Spatie) | `id` (uuid PK), `name`, `code`, `guard_name`, `description` | Ya | Partial unique `(name, guard_name) WHERE deleted_at IS NULL` |
| `permissions` (Spatie) | `id` (uuid PK), `name`, `guard_name`, `module`, `description` | Tidak | Unique `(name, guard_name)` |
| `access_scopes` | `id` (uuid PK), `scope_type` (`SYSTEM`, `PROVINCE`, `REGION`, `OFFICE`, `ORGANIZATION`, `ORG_UNIT`, `OWN_TICKETS`), `region_id` (nullable), `office_id` (nullable), `organization_id` (nullable), `org_unit_id` (nullable), `include_descendants` (bool) | Ya | Index `(scope_type, office_id, organization_id, region_id)` |
| `role_grants` | `id` (uuid PK), `user_id` (uuid FK), `role_id` (uuid FK), `assignment_id` (uuid nullable FK), `access_scope_id` (uuid FK), `granted_by` (uuid FK), `valid_from` (timestamptz), `valid_until` (timestamptz nullable) | Ya | Index `(user_id, valid_from, valid_until) WHERE deleted_at IS NULL`; Index `(assignment_id, role_id)` |

### 3.3 Modul Ticketing, Workflow & SLA

| Tabel | Kolom Kunci & Atribut | SoftDeletes | Index & Constraint Utama |
| :--- | :--- | :---: | :--- |
| `categories` | `id` (uuid PK), `parent_id` (uuid nullable FK), `code`, `name`, `default_sensitivity` (`NORMAL`, `SENSITIVE`, `RESTRICTED`), `is_active` | Ya | Partial unique `(code) WHERE deleted_at IS NULL`; Index `(parent_id, is_active)` |
| `routing_rules` | `id` (uuid PK), `category_id` (uuid FK), `origin_office_id` (uuid nullable FK), `target_org_unit_id` (uuid FK), `priority` (int), `version` (int), `is_active` | Ya | Index `(category_id, origin_office_id, is_active, priority)` |
| `complainants` | `id` (uuid PK), `name` (text encrypted), `phone_encrypted` (text), `phone_hash` (char 64), `nik_encrypted` (text nullable), `nik_hash` (char 64 nullable), `consent_given_at`, `retention_class` | Ya | Index `(phone_hash)` (jangan index plaintext PII!); Index `(nik_hash)` |
| `ticket_sequences` | `office_id` (uuid), `sequence_date` (date), `last_value` (int), PK `(office_id, sequence_date)` | Tidak | Digunakan dengan `lockForUpdate()` untuk nomor tiket atomik anti-duplikat |
| `tickets` | `id` (uuid PK), `public_number` (varchar 40), `origin_office_id` (uuid FK), `complainant_id` (uuid nullable FK), `created_by` (uuid FK), `owner_assignment_id` (uuid FK), `category_id` (uuid FK), `service_type` (`COMPLAINT`, `CONSULTATION`, `ASSISTANCE`), `channel` (`WALK_IN`, `PHONE`, `WHATSAPP`, `PORTAL`), `subject` (varchar 255), `description` (text), `priority` (`LOW`, `NORMAL`, `HIGH`, `URGENT`), `sensitivity` (`NORMAL`, `SENSITIVE`, `RESTRICTED`), `status` (`OPEN`, `ASSIGNED`, `IN_PROGRESS`, `PENDING`, `RESOLVED`, `CLOSED`, `REOPENED`, `CANCELLED`), `is_overdue` (bool), `is_escalated` (bool), `is_test_data` (bool), `version` (int default 1), `opened_at`, `first_responded_at`, `resolved_at`, `closed_at` | Ya | Partial unique `(public_number) WHERE deleted_at IS NULL`; Composite inbox: `(origin_office_id, status, opened_at DESC) WHERE deleted_at IS NULL`; Analitik kategori: `(category_id, opened_at) WHERE deleted_at IS NULL AND is_test_data = false`; Owner workload: `(owner_assignment_id, status) WHERE deleted_at IS NULL`; Overdue partial index: `(origin_office_id, opened_at) WHERE is_overdue = true AND deleted_at IS NULL`; GIN Full-Text Search pada `to_tsvector('indonesian', subject || ' ' || description)` (tidak menyertakan PII!) |
| `ticket_tasks` | `id` (uuid PK), `ticket_id` (uuid FK), `target_organization_id` (uuid FK), `target_org_unit_id` (uuid FK), `subject`, `is_required` (bool), `status` (`OPEN`, `ASSIGNED`, `IN_PROGRESS`, `PENDING`, `RESOLVED`, `CANCELLED`), `resolution_note` (text nullable), `resolved_at`, `version` (int) | Ya | Index `(ticket_id, status, is_required)`; Index `(target_org_unit_id, status)` |
| `task_assignments` | `id` (uuid PK), `task_id` (uuid FK), `assignee_assignment_id` (uuid FK), `assigned_by` (uuid FK), `assigned_at`, `ended_at` (timestamptz nullable), `reason` | Tidak | Partial index aktif: `(assignee_assignment_id) WHERE ended_at IS NULL`; Index `(task_id, assigned_at DESC)` |
| `ticket_events` | `id` (uuid PK), `ticket_id` (uuid FK), `task_id` (uuid nullable FK), `actor_user_id` (uuid FK), `actor_assignment_snapshot` (jsonb), `event_type`, `from_status`, `to_status`, `visibility` (`INTERNAL`, `PUBLIC`), `metadata` (jsonb), `created_at` (timestamptz) | **Tidak** (Append-only) | Index `(ticket_id, created_at ASC)`; Index `(ticket_id, visibility, created_at ASC)` |
| `ticket_comments` | `id` (uuid PK), `ticket_id` (uuid FK), `task_id` (uuid nullable FK), `author_user_id` (uuid FK), `body` (text), `visibility` (`INTERNAL`, `AGENCY_ONLY`, `PUBLIC`), `created_at`, `updated_at` | Ya | Index `(ticket_id, visibility, created_at ASC)` |
| `attachments` | `id` (uuid PK), `ticket_id` (uuid FK), `task_id` (uuid nullable FK), `comment_id` (uuid nullable FK), `uploader_id` (uuid FK), `disk` (`private`), `object_key`, `original_name_masked`, `mime_type`, `size_bytes`, `sha256`, `scan_status` (`PENDING`, `CLEAN`, `QUARANTINED`), `visibility` | Ya | Index `(ticket_id, scan_status) WHERE deleted_at IS NULL` |
| `business_calendars` | `id` (uuid PK), `name`, `timezone` (`Asia/Jakarta`), `working_hours` (jsonb), `holiday_dates` (jsonb), `is_default` | Ya | Index `(is_default) WHERE deleted_at IS NULL` |
| `sla_policies` | `id` (uuid PK), `version` (int), `name`, `criteria` (jsonb), `response_target_minutes` (int), `resolution_target_minutes` (int), `business_calendar_id` (uuid FK), `pause_rules` (jsonb), `effective_from`, `effective_to`, `is_active` | Ya | Index `(is_active, effective_from, effective_to)` |
| `sla_cycles` | `id` (uuid PK), `ticket_id` (uuid nullable FK), `task_id` (uuid nullable FK), `sla_policy_id` (uuid FK), `policy_version` (int), `cycle_no` (int), `started_at`, `response_due_at`, `resolution_due_at`, `first_response_at`, `paused_total_seconds` (int), `breach_at`, `ended_at` | Tidak | Partial index scheduler breach: `(resolution_due_at) WHERE ended_at IS NULL AND breach_at IS NULL`; Index `(ticket_id, cycle_no)` |
| `sla_pauses` | `id` (uuid PK), `sla_cycle_id` (uuid FK), `started_at`, `ended_at`, `reason`, `approved_by` (uuid nullable FK) | Tidak | Index `(sla_cycle_id, ended_at)` |
| `escalations` | `id` (uuid PK), `ticket_id` (uuid FK), `task_id` (uuid nullable FK), `sla_cycle_id` (uuid FK), `level` (int), `trigger_type` (`THRESHOLD_75`, `THRESHOLD_90`, `BREACH`, `MANUAL`), `target_assignment_id` (uuid FK), `reason`, `status` (`OPEN`, `ACKNOWLEDGED`, `RESOLVED`), `dedup_key` (varchar 120), `triggered_at` | Tidak | Unique `(dedup_key)` untuk jaminan idempotensi scheduler; Index `(target_assignment_id, status)` |

### 3.4 Modul Notifikasi, Outbox, Laporan & Audit

| Tabel | Kolom Kunci & Atribut | SoftDeletes | Index & Constraint Utama |
| :--- | :--- | :---: | :--- |
| `outbox_events` | `id` (uuid PK), `event_type`, `payload` (jsonb), `status` (`PENDING`, `PROCESSING`, `SENT`, `FAILED`), `retry_count`, `next_attempt_at`, `created_at` | Tidak | Partial index worker: `(next_attempt_at) WHERE status IN ('PENDING', 'FAILED')` |
| `notifications` | `id` (uuid PK), `recipient_user_id` (uuid FK), `ticket_id` (uuid nullable FK), `channel` (`IN_APP`, `EMAIL`, `WHATSAPP`), `title`, `body_summary`, `action_url`, `dedup_key`, `read_at`, `sent_at`, `status` | Tidak | Partial unique `(dedup_key) WHERE dedup_key IS NOT NULL`; Inbox notif: `(recipient_user_id, read_at, created_at DESC)` |
| `report_jobs` | `id` (uuid PK), `requested_by` (uuid FK), `scope_snapshot` (jsonb), `filters` (jsonb), `format` (`XLSX`, `PDF`), `status` (`QUEUED`, `PROCESSING`, `READY`, `FAILED`), `object_key`, `expires_at`, `created_at` | Ya | Index `(requested_by, created_at DESC)` |
| `audit_logs` | `id` (uuid PK), `actor_user_id` (uuid nullable FK), `action` (varchar 80), `resource_type` (varchar 80), `resource_id` (uuid nullable), `scope_snapshot` (jsonb), `masked_diff` (jsonb), `outcome` (`SUCCESS`, `DENIED`, `ERROR`), `request_id` (uuid), `ip_address` (inet), `created_at` (timestamptz) | **Tidak** (Append-only) | Index `(resource_type, resource_id, created_at DESC)`; Index `(actor_user_id, created_at DESC)`; Index `(action, created_at DESC)` |

---

## 4. Validasi Integritas Hierarki PostgreSQL (Anti-Cycle)

Untuk mencegah siklus pada struktur pohon (`regions.parent_id`, `org_units.parent_id`, dan `assignments.supervisor_assignment_id`):
1. **Validasi Aplikasi (Service Layer):** Sebelum menyimpan `parent_id` atau `supervisor_assignment_id`, jalankan `WITH RECURSIVE` CTE atau traversal berbatas kedalaman (maks. 20 level) untuk memastikan calon parent tidak merupakan turunan dari node saat ini dan `parent_id !== id`.
2. **Database Check Constraint Dasar:** `ALTER TABLE org_units ADD CONSTRAINT org_units_no_self_parent CHECK (parent_id IS NULL OR parent_id <> id);` (diterapkan sama pada `regions` dan `assignments`).
3. **Konsistensi Penempatan:** `assignments.org_unit_id` harus milik `organization` yang terdaftar aktif pada `office_organizations` untuk `assignments.office_id`.
