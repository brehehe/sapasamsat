# 03. Desain RBAC Spatie Permission & Scope Engine

> **Prinsip Utama (`setup.md` Bagian 3 & 4):** Pisahkan secara tegas **Jabatan/Pangkat**, **Penempatan Organisasi**, dan **Permission Aplikasi**. Pangkat tidak otomatis menjadi permission. Super Admin Teknis tidak otomatis memiliki izin membaca detail aduan masyarakat yang bersifat sensitif.

---

## 1. Integrasi `spatie/laravel-permission` + `RoleGrant` + `AccessScope`

Spatie Permission sangat kuat untuk memeriksa *aksi apa* yang boleh dilakukan pengguna (`tickets.create`, `tickets.close`), tetapi sistem multi-kantor dan lintas instansi seperti SAPA Samsat Jawa Timur membutuhkan lapisan tambahan untuk menjawab **"pada wilayah, kantor, instansi, atau unit mana izin tersebut berlaku?"**.

### Arsitektur Evaluasi Otorisasi (`AuthorizationContext`)

1. **Role & Permission (Spatie):** Menyimpan daftar role resmi dan granular permission di tabel `roles`, `permissions`, `role_has_permissions`.
2. **Penempatan Aktif (`assignments`):** Menentukan di kantor mana (`office_id`), instansi mana (`organization_id`), dan unit mana (`org_unit_id`) pegawai bertugas pada saat ini.
3. **Mandat Role Terbatas Ruang Lingkup (`role_grants` + `access_scopes`):** Menghubungkan `user_id` + `role_id` + `assignment_id` + `access_scope_id` dengan tanggal berlaku (`valid_from`, `valid_until`).
4. **Delegasi Sementara (`delegations`):** Jika atasan/petugas cuti, delegasi yang berstatus `ACTIVE` dan disetujui (`approved_by`) memberikan subset permission dan scope terbatas selama rentang waktu tertentu.

> **Penting:** Untuk menyinkronkan cache Spatie dengan pembatasan waktu dan scope dinamis, permission dicek melalui Spatie (`$user->can(...)` / `Gate::forUser($user)`), lalu Policy memanggil `ScopeResolver` guna memverifikasi apakah target model (`Ticket`, `Office`, `ReportJob`, `User`) berada di dalam scope aktif milik pengguna.

---

## 2. Daftar Role & Scope Bawaan (12 Role)

| Kode Role | Nama Role | Scope Default | Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- |
| `super_admin` | Super Admin Teknis | `SYSTEM` (Konfigurasi) | Pengaturan sistem, backup/restore, kesehatan integrasi; akses isi tiket sensitif **diblokir** tanpa mandat eksplisit |
| `pimpinan_provinsi` | Pimpinan Provinsi | `PROVINCE` | Dashboard eksekutif agregat provinsi, perbandingan wilayah, pemantauan eskalasi strategis |
| `pimpinan_instansi` | Pimpinan Instansi | `ORGANIZATION` + descendants | Evaluasi kinerja unit dan eskalasi dalam instansi masing-masing (Polri / Bapenda / Jasa Raharja) |
| `admin_provinsi` | Admin Provinsi | `REGION` / `ORGANIZATION` delegasi | Pengelolaan master wilayah, kantor, unit, dan provisioning admin kantor |
| `koordinator_wilayah` | Koordinator Wilayah | `REGION` + descendant offices | Monitoring dan koordinasi operasional lintas kantor dalam satu wilayah kerja |
| `kepala_samsat` | Kepala / Koordinator Samsat | `OFFICE` | Pengawasan operasional kantor penugasan, eskalasi lokal, reopen terbatas |
| `admin_samsat` | Admin Samsat | `OFFICE` | Pengelolaan akun CSO/PIC lokal kantor penugasan dan jadwal layanan kantor |
| `supervisor_cso` | Supervisor CSO | `OFFICE` | Distribusi antrean, koreksi salah routing, verifikasi penutupan, cancel duplikat, supervisi SLA |
| `cso` | CSO (Customer Service Officer) | `OFFICE` | Pintu utama: intake tiket baru, penyelesaian kasus langsung, disposisi ke PIC, follow-up, verifikasi & close |
| `pic` | PIC Instansi | `ORG_UNIT` / Tugas Tertugaskan | Menerima disposisi/sub-task unit instansi, mencatat progres, meminta info tambahan, mengajukan `RESOLVED` |
| `auditor` | Auditor | `PROVINCE` / Mandat Audit | Akses read-only audit log dan laporan dengan masking PII otomatis |
| `masyarakat` | Masyarakat (Portal P1/P2) | `OWN_TICKETS` | Tracking progres publik terbatas & pengisian survei via token terverifikasi |

---

## 3. Kamus Permission Granular (`permissions`)

| Modul | Permission Name | Deskripsi Aksi |
| :--- | :--- | :--- |
| **Tiket** | `tickets.create` | Membuat tiket intake baru |
| | `tickets.read` | Melihat daftar & detail tiket dalam scope mandat |
| | `tickets.read_sensitive` | Membuka tiket bertanda `SENSITIVE` / `RESTRICTED` (misal aduan perilaku petugas) |
| | `tickets.assign` | Melakukan disposisi awal ke PIC atau unit instansi |
| | `tickets.comment_internal` | Menulis catatan internal / koordinasi antarpetugas |
| | `tickets.comment_public` | Menulis balasan yang layak tampil di tracking publik |
| | `tickets.resolve` | Mengajukan penyelesaian tiket atau sub-task |
| | `tickets.verify` | Memverifikasi penyelesaian sesuai SOP sebelum penutupan |
| | `tickets.close` | Menutup tiket secara resmi (`CLOSED`) |
| | `tickets.reopen` | Membuka kembali tiket yang sudah `CLOSED` (`REOPENED`) |
| | `tickets.cancel` | Membatalkan tiket duplikat / salah input (`CANCELLED`) |
| | `tickets.escalate` | Memicu eskalasi manual lintas level |
| | `tickets.export` | Membuat job ekspor data tiket |
| **Sub-Task** | `tasks.create` | Memecah parent ticket menjadi sub-task lintas instansi |
| | `tasks.assign` | Menugaskan atau mengalihkan PIC pada sub-task |
| | `tasks.update_progress` | Memperbarui progres atau mengubah status sub-task ke `PENDING` |
| | `tasks.resolve` | Mengajukan solusi penyelesaian sub-task |
| **Analitik & Laporan** | `dashboard.view_executive` | Mengakses dashboard agregat berjenjang |
| | `dashboard.view_operational` | Mengakses workspace antrean & beban petugas |
| | `reports.read` | Melihat dan mengunduh laporan periodik |
| | `merit.read` | Melihat skor merit petugas (khusus pimpinan/supervisor berwenang) |
| | `merit.review` | Melakukan review & koreksi manual skor merit (P1) |
| **Organisasi & User** | `org.manage` | Mengelola instansi, wilayah, kantor, unit, jabatan |
| | `placements.manage` | Mengelola penempatan, mutasi, atasan, dan delegasi |
| | `users.manage` | Membuat/menonaktifkan akun dan mencabut sesi dalam scope |
| | `roles.assign` | Memberikan role & scope (dilarang menaikkan hak melebihi mandat sendiri) |
| **Konfigurasi & Audit** | `categories.manage` | Mengelola kategori dan aturan routing disposisi |
| | `sla.manage` | Mengelola kalender kerja, hari libur, dan kebijakan SLA |
| | `knowledge.manage` | Mengelola draft/publish SOP digital, FAQ, dan template jawaban |
| | `audit.read` | Mengakses `audit_logs` secara read-only |
| | `pii.read` | Melihat NIK dan No. HP lengkap pelapor tanpa masking (diaudit ketat) |
| | `system.configure` | Konfigurasi teknis aplikasi dan status integrasi |

---

## 4. Matriks Kewenangan Operasional Inti (MVP P0)

Legenda: `Y` = Ya dalam scope; `T` = Terbatas/Bersyarat (misal hanya unit/tiket yang ditugaskan atau atas persetujuan); `-` = Ditolak default.

| Aksi | Pimpinan Prov/Inst | Admin Prov | Kepala Kantor | Admin Kantor | Supervisor CSO | CSO | PIC | Auditor | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Dashboard agregat | Y | T | Y | T | Y | T (kantor/pribadi) | T (tugas sendiri) | T | T (sistem) |
| Lihat detail tiket | T (non-PII default) | - | T | - | Y | Y | T (hanya yg ditugaskan) | T (masked) | - |
| Buat tiket (`OPEN`) | - | - | - | - | Y | Y | - | - | - |
| Disposisi / Sub-task | - | - | T | - | Y | Y | - | - | - |
| Update penanganan / `PENDING` | - | - | - | - | T | T | Y | - | - |
| Ajukan `RESOLVED` | - | - | - | - | T | T | Y | - | - |
| Verifikasi & `CLOSED` | - | - | - | - | Y | Y | - | - | - |
| `REOPENED` | - | - | T | - | Y | T | - | - | - |
| `CANCELLED` | - | - | T | - | Y | - | - | - | - |
| Eskalasi | T | - | Y | - | Y | Y | T | - | - |
| Kelola akun & scope lokal | - | Y (wilayah/inst) | T | Y (kantor) | - | - | - | - | Y (sistem) |
| Lihat audit log | T | T | T | - | T | - | - | Y | T (teknis) |

---

## 5. Aturan Kebijakan Khusus (Anti-Bypass & Kasus Sensitif)

1. **Kasus Sensitif (`SENSITIVE` / `RESTRICTED`):**
   - Aduan terkait dugaan pelanggaran perilaku petugas atau penyimpangan prosedur otomatis ditandai `sensitivity = 'RESTRICTED'`.
   - Tiket ini **dikecualikan** dari kueri reguler CSO lain maupun PIC unit terkait, dan dirutekan khusus ke unit pengawasan/atasan berwenang yang tidak memiliki konflik kepentingan (`owner_assignment_id !== accused_assignment_id`).
2. **Isolasi Lintas Instansi pada Sub-Task:**
   - Jika tiket balik nama dipecah menjadi Sub-Task A (Polri) dan Sub-Task B (Bapenda), PIC Bapenda **hanya** melihat deskripsi kebutuhan tugas untuk Bapenda dan metadata minimum parent ticket; lampiran khusus milik Polri atau catatan internal unit lain tidak otomatis terbuka tanpa izin eksplisit.
3. **Mutasi Pegawai & Retensi Sejarah:**
   - Saat penempatan lama berakhir (`effective_to` diisi), `ScopeResolver` langsung mencabut akses ke tiket kantor lama, tetapi `actor_assignment_snapshot` dan `ticket_events` historis tetap mempertahankan nama/jabatan petugas saat kejadian berlangsung.
   - Tiket aktif yang masih dipegang pegawai mutasi wajib dialihkan (`reassigned`) secara tercatat oleh Supervisor/Admin sebelum penempatan ditutup.
4. **Anti Self-Privilege Escalation:**
   - `RoleGrantPolicy::store()` menolak bila `grantor` mencoba memberikan permission atau scope di luar irisan (`intersection`) scope dan permission yang dimilikinya sendiri.
