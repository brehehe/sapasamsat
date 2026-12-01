# 04. Alur Tiket, State Machine, Sub-Task Lintas Instansi & Mesin SLA

> **Acuan:** `setup.md` Bagian 5 & 6.1. Seluruh aturan transisi ditegakkan di backend (`TicketStateMachine` & `TransitionTicketAction`), bukan hanya disembunyikan di UI.

---

## 1. Diagram State Machine Tiket Utama

```mermaid
stateDiagram-v2
  [*] --> OPEN : CSO Intake Valid
  OPEN --> ASSIGNED : Disposisi ke PIC / Unit
  OPEN --> IN_PROGRESS : CSO Tangani Langsung
  OPEN --> RESOLVED : Konsultasi Sederhana Selesai
  OPEN --> CANCELLED : Supervisor Batalkan (Duplikat/Salah Input)
  ASSIGNED --> IN_PROGRESS : PIC Mulai Penanganan
  ASSIGNED --> CANCELLED : Supervisor Batalkan
  IN_PROGRESS --> PENDING : Butuh Info / Pihak Ketiga
  PENDING --> IN_PROGRESS : Info Diterima / Lanjut Proses
  IN_PROGRESS --> RESOLVED : Solusi Diajukan + Bukti
  RESOLVED --> IN_PROGRESS : Verifikasi Gagal (Alasan Wajib)
  RESOLVED --> CLOSED : Verifikasi Valid & Sub-Task Wajib Selesai
  CLOSED --> REOPENED : Buka Kembali Sesuai SOP
  REOPENED --> IN_PROGRESS : Penetapan PIC & Siklus SLA Baru
```

> **Catatan Atribut Non-Status:** `OVERDUE`, `ESCALATED`, dan `PRIORITY` (`LOW`, `NORMAL`, `HIGH`, `URGENT`) adalah **flag/atribut independen**, bukan status lifecycle. Tiket `IN_PROGRESS` atau `PENDING` dapat berstatus `is_overdue = true` secara bersamaan tanpa mengubah state lifecycle-nya.

---

## 2. Tabel Validasi Transisi Status

| Dari | Ke | Aktor Sah | Prasyarat Server | Efek Transaksional |
| :--- | :--- | :--- | :--- | :--- |
| `(baru)` | `OPEN` | `CSO`, `Supervisor` | Field wajib terisi, `origin_office_id` tervalidasi dari penempatan aktif | Generate `public_number`, mulai `sla_cycle` #1, catat `ticket_events` (`TICKET_OPENED`) |
| `OPEN` | `ASSIGNED` | `CSO`, `Supervisor` | Target `assignee_assignment_id` atau `org_unit_id` aktif dan memiliki relasi koordinasi/kantor sah | Buat `ticket_tasks` / `task_assignments`, catat event, antrekan `outbox_events` notifikasi PIC |
| `OPEN` / `ASSIGNED` | `IN_PROGRESS` | `CSO`, `PIC` | Aktor adalah owner/assignee sah | Jika `first_responded_at` masih null, catat timestamp respons pertama di `tickets` & `sla_cycles` |
| `IN_PROGRESS` | `PENDING` | `PIC`, `CSO` | `reason`, `waiting_party` (`PELAPOR` / `INSTANSI_LAIN`), dan `follow_up_at` wajib | Catat event; jika `sla_policies.pause_rules` mengizinkan pause untuk alasan tersebut, buat `sla_pauses` |
| `PENDING` | `IN_PROGRESS` | `PIC`, `CSO` | Ada catatan tindak lanjut / informasi diterima | Tutup `sla_pauses` aktif dan hitung ulang `response_due_at` / `resolution_due_at` |
| `OPEN` / `IN_PROGRESS` | `RESOLVED` | `CSO`, `PIC` | `resolution_summary` wajib; jika melibatkan sub-task wajib, seluruh sub-task wajib harus sudah `RESOLVED` atau `CANCELLED` | Set `resolved_at`, hentikan jam penyelesaian SLA (menunggu verifikasi sesuai kebijakan) |
| `RESOLVED` | `IN_PROGRESS` | `CSO`, `Supervisor` | `reason` penolakan verifikasi wajib | Catat event `VERIFICATION_FAILED`, kirim notifikasi kembali ke PIC |
| `RESOLVED` | `CLOSED` | `CSO`, `Supervisor` | Verifikasi selesai, semua `ticket_tasks` (`is_required = true`) berstatus `RESOLVED`/`CANCELLED`, ringkasan solusi terisi | Set `closed_at`, tutup `sla_cycles.ended_at`, opsional antrekan undangan survei (P1). **Data inti tiket terkunci dari edit diam-diam.** |
| `CLOSED` | `REOPENED` | `CSO`, `Supervisor`, `Kepala Kantor` | `reason` wajib sesuai ketentuan SOP | Catat event `TICKET_REOPENED` tanpa menghapus riwayat penutupan siklus sebelumnya |
| `REOPENED` | `IN_PROGRESS` | `CSO`, `PIC` | PIC penanggung jawab ditetapkan | Buat `sla_cycles` baru (`cycle_no + 1`) |
| `OPEN` / `ASSIGNED` | `CANCELLED` | `Supervisor`, `Kepala Kantor` | `reason` wajib (duplikat/salah input) + referensi nomor tiket induk jika duplikat | Tutup `sla_cycles.ended_at`; tiket `CANCELLED` **tidak pernah** dihitung sebagai `Selesai/Solved` |

---

## 3. Generator Nomor Tiket Unik Atomik

- Format configurable: `SAPA-{OFFICE_CODE}-{YYYYMMDD}-{SEQ_4_DIGIT}` (contoh: `SAPA-SBYT-20261125-0001`).
- Implementasi aman konkurensi di PostgreSQL (`TicketNumberGenerator`):
  1. Jalankan di dalam `DB::transaction()`.
  2. Lakukan `INSERT INTO ticket_sequences (office_id, sequence_date, last_value) VALUES (?, ?, 1) ON CONFLICT (office_id, sequence_date) DO UPDATE SET last_value = ticket_sequences.last_value + 1 RETURNING last_value;`.
  3. Pendekatan `UPSERT ... RETURNING` PostgreSQL ini bebas race condition tanpa perlu tabel lock panjang dan menjamin nomor urut tidak pernah bentrok meskipun puluhan CSO menekan simpan di milidetik yang sama.

---

## 4. Parent Ticket & Sub-Task Lintas Instansi

Skenario nyata di Samsat sering melibatkan lebih dari satu instansi (contoh: pengaduan **Balik Nama Kendaraan**):
- **Satu Parent Ticket** dimiliki dan dikawal oleh CSO penerima (`owner_assignment_id`), sehingga masyarakat hanya memegang **satu nomor tiket**.
- CSO/Supervisor membuat sub-task internal (`ticket_tasks`):
  - Task 1 (`target_organization = POLRI`, `is_required = true`): Verifikasi keabsahan berkas STNK/BPKB/Regident.
  - Task 2 (`target_organization = BAPENDA`, `is_required = true`): Verifikasi tunggakan/blokir pajak daerah.
  - Task 3 (`target_organization = JASA_RAHARJA`, `is_required = true`): Verifikasi kewajiban SWDKLLJ.
- **Aturan Ketergantungan & Statistik:**
  - Parent ticket **tidak boleh** bertransisi ke `RESOLVED`/`CLOSED` selama masih ada `ticket_tasks` dengan `is_required = true` yang berstatus selain `RESOLVED` atau `CANCELLED`.
  - Dalam statistik pengaduan masyarakat (`Total Aduan`, `Selesai`, `Backlog`), parent ticket dihitung **1 kali**. Beban kerja per instansi/petugas dihitung terpisah berdasarkan `ticket_tasks` / `task_assignments`.
  - Pengalihan tugas (`reassign`) menutup baris `task_assignments` lama dengan mengisi `ended_at` dan membuat baris baru, sehingga jejak penanggung jawab sebelumnya tetap utuh dan SLA **tidak** otomatis reset.

---

## 5. Mesin SLA & Eskalasi Idempotent

### 5.1 Perhitungan Kalender Bisnis (`Asia/Jakarta`)
- Saat tiket dibuat (`opened_at` UTC), sistem menyalin referensi `sla_policy_id` dan `policy_version` ke `sla_cycles` (snapshot kebijakan agar perubahan aturan SLA di masa depan tidak merusak perhitungan tiket lama).
- `BusinessCalendarCalculator` menghitung `response_due_at` dan `resolution_due_at` dengan melompati jam di luar jam layanan kantor (`offices.service_hours`) dan hari libur pada `business_calendars.holiday_dates` berdasarkan zona waktu `Asia/Jakarta`, lalu mengonversi hasilnya kembali ke UTC untuk disimpan.
- `PENDING` **tidak** menghentikan SLA secara otomatis kecuali `sla_policies.pause_rules` mengizinkan alasan pending tersebut dan tercatat di `sla_pauses`.

### 5.2 Scheduler Eskalasi Idempotent
- Scheduled command (`php artisan sapa:check-sla-escalations`, dijalankan tiap 5 menit dengan `withoutOverlapping()`):
  1. Memindai `sla_cycles` aktif (`WHERE ended_at IS NULL`) melalui partial index PostgreSQL.
  2. Menghitung progres waktu kerja terpakai:
     - **75% terpakai:** Pengingat awal ke PIC dan CSO owner (`THRESHOLD_75`).
     - **90% terpakai:** Peringatan kritis ke PIC dan Supervisor CSO (`THRESHOLD_90`).
     - **> 100% (`now() > resolution_due_at`):** Set `tickets.is_overdue = true`, catat `sla_cycles.breach_at`, dan buat eskalasi ke atasan langsung PIC (`supervisor_assignment_id`) serta Kepala Kantor (`BREACH`).
  3. **Jaminan Anti-Duplikasi:** Setiap eskalasi membangun `dedup_key = "{sla_cycle_id}:{trigger_type}:level_{level}"` dengan constraint `UNIQUE (dedup_key)` di database (`insertOrIgnore`), sehingga pengulangan scheduler tidak pernah mengirim notifikasi atau mencatat eskalasi ganda.

---

## 6. Definisi Metrik Dashboard & Cohort (`setup.md` 6.1)

Semua metrik analitik selalu mengecualikan `is_test_data = true` dan dibatasi oleh `AccessScope` pengguna:

| Metrik | Tipe | Rumus Baku |
| :--- | :--- | :--- |
| **Tiket Masuk** | Flow | Jumlah parent ticket dengan `opened_at` di dalam rentang periode |
| **Tiket Selesai** | Flow | Jumlah parent ticket yang **pertama kali** mencapai `closed_at` di dalam periode (`REOPENED` ditampilkan sebagai metrik terpisah agar tidak memanipulasi angka selesai) |
| **Backlog (Dalam Proses)** | Stock | Jumlah parent ticket yang masih aktif (`OPEN`, `ASSIGNED`, `IN_PROGRESS`, `PENDING`, `RESOLVED`, `REOPENED`) pada tanggal cut-off akhir periode |
| **Overdue Aktif** | Stock (Subset) | Jumlah tiket dalam **Backlog** yang memiliki `is_overdue = true`. **Wajib** diberi keterangan sebagai subset backlog, dilarang dijumlahkan sebagai kategori terpisah |
| **Kepatuhan SLA** | Ratio | `(Jumlah siklus selesai memenuhi resolution_due_at) / (Total siklus selesai yang memiliki SLA)`, disertai tampilan jumlah sampel `N` |
| **Closure Rate Cohort** | Cohort | `(Tiket masuk pada cohort periode yang sudah CLOSED pada cut-off) / (Total tiket eligible cohort, tidak termasuk CANCELLED)` |
| **Reopen Rate** | Cohort | `(Tiket cohort CLOSED yang masuk status REOPENED dalam jendela observasi) / (Total tiket cohort CLOSED)` |
