SAPA SAMSAT Jawa Timur
Software Requirements Specification & System Design Blueprint
Versi: 1.1 — Revisi kesetiaan UI/UX terhadap mockup klien
Tanggal: 25 November 2026
Nama: Sahabat Pelayanan dan Aduan Samsat (SAPA Samsat)
Konsep: Integrated Complaint Handling & Service Performance Management System
Status: Usulan teknis untuk validasi klien dan SOP; bukan SOP resmi.
1. Ringkasan eksekutif
SAPA Samsat adalah aplikasi web terpusat, multi-instansi, multi-kantor, multi-role, multi-level hierarchy, dan responsive untuk mendokumentasikan konsultasi, kendala dan pengaduan masyarakat secara transparan, sistematis, terukur, dan dapat diaudit. Petugas Customer Service Officer (CSO) menjadi pintu masuk utama pelayanan. Setiap pengaduan dicatat sebagai tiket, ditindaklanjuti sampai selesai, kemudian ditutup dengan dokumentasi solusi.

Sistem dirancang untuk dapat diperluas ke seluruh kantor Samsat Jawa Timur serta mendukung koordinasi Polri, Bapenda dan Jasa Raharja tanpa menyatukan rantai komando internal ketiga instansi tersebut. Pimpinan memperoleh dashboard eksekutif berjenjang; petugas memperoleh workspace operasional yang efisien.
1.1 Dasar kebutuhan dan status validasi
ID	Kebutuhan	Dasar	Status
K-01	Petugas CSO sebagai pengguna utama	WhatsApp klien	Terkonfirmasi
K-02	Open ticket saat menerima masalah; close setelah selesai	WhatsApp klien	Terkonfirmasi
K-03	Pencatatan sistematis dan transparan	Brief klien	Terkonfirmasi
K-04	Cakupan seluruh Jawa Timur	WhatsApp klien	Arah pengembangan disepakati
K-05	Dashboard elegan dan mewah	Brief dan mockup	Terkonfirmasi
K-06	Hierarki atasan/bawahan, admin berjenjang, lintas instansi	Diskusi perancangan	Arah desain pengguna; struktur resmi belum divalidasi
K-07	SLA, merit, IKM, data mining, laporan, FAQ, integrasi	Mockup	Kandidat fitur; detail belum dikonfirmasi
K-08	Portal masyarakat dan akses mobile	Mockup	Kandidat fitur, bukan kanal utama yang terkonfirmasi
K-09	SOP digital	Klien menyebut sudah menyusun SOP	Dokumen belum tersedia


Angka, nama petugas dan statistik dalam mockup adalah ilustrasi desain, bukan data aktual yang telah diverifikasi. Seluruh aturan operasional tambahan di bawah merupakan usulan sampai SOP dan pemilik kewenangan menyetujuinya.
2. Tujuan, ruang lingkup, dan indikator keberhasilan
- Setiap kasus yang diterima tercatat dengan nomor unik, waktu, kantor dan penanggung jawab.
- Memastikan tiket tidak ditutup sebelum penyelesaian diverifikasi sesuai SOP.
- Menyediakan riwayat tindakan yang dapat ditelusuri, termasuk disposisi, eskalasi dan perubahan status.
- Mengukur backlog, respons, penyelesaian, kepatuhan SLA dan kualitas layanan secara konsisten.
- Memungkinkan koordinasi lintas instansi dengan pembatasan akses data.
- Mendukung perluasan kantor tanpa deployment atau database terpisah per kantor.
- Menyediakan laporan agregat dan tracking terbatas untuk transparansi, bukan publikasi identitas pelapor.
Di luar MVP: penggantian sistem transaksi pajak/Regident/SWDKLLJ, pembayaran, aplikasi mobile native, integrasi produksi yang belum disetujui, dan keputusan otomatis AI atas pengaduan.
3. Arsitektur organisasi
3.1 Prinsip
Pisahkan empat dimensi: instansi/struktur komando, wilayah/kantor, jabatan/pangkat, dan role aplikasi. Pangkat bukan permission. Super Admin teknis bukan otomatis pimpinan organisasi. Relasi koordinasi tidak sama dengan relasi komando. Seorang pegawai dapat memiliki beberapa penempatan dengan masa berlaku dan scope berbeda.
```mermaid
flowchart TD
  SA[Super Admin Teknis] -. administrasi sistem .-> SYS[SAPA Samsat Jatim]
  GOV[Pengarah / Pimpinan Berwenang] -. pengawasan sesuai mandat .-> SYS
  SYS --> COORD[Koordinasi Layanan Provinsi]
  COORD --- P[Polri / Regident]
  COORD --- B[Bapenda]
  COORD --- J[Jasa Raharja]
  COORD --> W[Wilayah / Koordinator jika diperlukan]
  W --> O[Kantor Samsat]
  O --> K[Kepala / Koordinator Kantor]
  K --> S[Supervisor SAPA]
  K -. administrasi .-> A[Admin Kantor]
  S --> C[CSO]
  P --> PP[PIC Polri sesuai penempatan]
  B --> BP[PIC Bapenda sesuai penempatan]
  J --> JP[PIC Jasa Raharja sesuai penempatan]
  C -. disposisi layanan .-> PP
  C -. disposisi layanan .-> BP
  C -. disposisi layanan .-> JP
```
Diagram adalah model aplikasi, bukan bagan jabatan resmi. Hierarki internal setiap instansi dikelola terpisah; koordinasi kantor menghubungkan penugasan lintas instansi. Koordinator wilayah bersifat opsional.
3.2 Entitas dan relasi organisasi
Entitas	Relasi dan fungsi
Instansi	Memiliki unit, jabatan, pegawai; M:N dengan kantor
Wilayah	Pohon wilayah melalui parent_id; satu wilayah dapat memiliki banyak kantor
Kantor	Identitas Samsat, wilayah, status aktif, jam layanan
Unit organisasi	Pohon unit per instansi; parent_id tidak boleh membentuk siklus
Jabatan	Jabatan struktural/fungsional; terhubung unit sesuai penugasan
Pangkat/golongan	Atribut administratif opsional sesuai instansi
Pegawai	Identitas pegawai; terpisah dari akun login
Penempatan	Pegawai, instansi, unit, kantor, jabatan, atasan, tanggal efektif
Relasi komando	Atasan langsung antarpenempatan; riwayat efektif
Relasi koordinasi	Antarunit/instansi untuk routing dan kerja sama; bukan komando
Delegasi	Pengganti sementara, batas tindakan, scope, masa berlaku, persetujuan


3.3 Pengelolaan perubahan organisasi
Admin berwenang membuat unit, mengubah penempatan, menetapkan atasan, menonaktifkan jabatan, dan mengelola delegasi. Validasi: tidak boleh siklus atasan, tidak boleh scope melebihi mandat pemberi, perubahan efektif bertanggal, tidak menghapus riwayat lama. Mutasi pegawai tidak mengubah identitas historis penangan tiket; tiket aktif harus dialihkan secara tercatat. Akun pegawai keluar dinonaktifkan dan sesi dicabut.
4. Role, permission, dan data scope
4.1 Role usulan
Role	Scope utama	Tanggung jawab
Super Admin Teknis	Sistem	Konfigurasi, provisioning, pemulihan; akses isi tiket hanya bila diberi mandat terpisah
Pimpinan Provinsi	Provinsi sesuai mandat	Dashboard agregat, pengawasan, eskalasi strategis
Pimpinan Instansi	Instansi dan unit turunannya	Evaluasi dan eskalasi dalam instansi
Admin Provinsi	Wilayah/instansi yang didelegasikan	Master data, kantor, akun dan role terbatas
Koordinator Wilayah	Kantor dalam wilayah mandat	Monitoring dan koordinasi
Kepala/Koordinator Samsat	Kantor penugasan	Pengawasan operasional dan eskalasi
Admin Samsat	Kantor penugasan	Pengelolaan pengguna lokal dan konfigurasi yang diizinkan
Supervisor CSO	Tim/kantor	Distribusi, verifikasi, supervisi, eskalasi
CSO	Kantor dan tiket yang berwenang	Intake, open, follow-up, disposisi, close sesuai SOP
PIC	Penugasan tiket/unit	Penanganan dan pengajuan resolved
Auditor	Scope audit yang disetujui	Read-only log dan laporan; masking data
Masyarakat	Tiket milik sendiri dengan verifikasi	Tracking, survei, intake mandiri bila disetujui


4.2 Matriks permission awal
Legenda: Y = diizinkan dalam scope; T = terbatas/bersyarat; — = tidak diberikan secara default. P = pimpinan, AP = admin provinsi, K = kepala/koordinator, AK = admin kantor, S = supervisor, C = CSO, I = PIC, A = auditor. Super Admin memiliki permission konfigurasi teknis tersendiri, bukan bypass otomatis data bisnis.
Aksi	P	AP	K	AK	S	C	I	A
Dashboard agregat	Y	T	Y	Y	Y	T	T	T
Lihat detail tiket	T	T	T	T	Y	Y	T	T
Buat tiket	—	—	—	T	Y	Y	—	—
Disposisi/assign	—	—	T	T	Y	Y	—	—
Update penanganan	—	—	—	—	T	T	Y	—
Ajukan resolved	—	—	—	—	T	T	Y	—
Verifikasi/close	—	—	—	—	Y	Y	—	—
Reopen	—	—	T	—	Y	T	—	—
Eskalasi	T	—	Y	—	Y	Y	T	—
Kelola akun lokal	—	Y	T	Y	—	—	—	—
Kelola role/scope	—	T	—	T	—	—	—	—
Ekspor laporan	T	T	T	T	T	—	—	T
Lihat audit log	T	T	T	—	T	—	—	Y


Permission granular: tickets.create, tickets.read, tickets.assign, tickets.comment, tickets.resolve, tickets.verify, tickets.close, tickets.reopen, tickets.escalate, tickets.export, reports.read, users.manage, roles.assign, org.manage, sla.manage, audit.read, pii.read.
4.3 Kebijakan otorisasi
Deny by default. Evaluasi akun aktif + penempatan efektif + permission + scope instansi/kantor/unit + hubungan dengan tiket + kondisi status dan sensitivitas. Penugasan lintas instansi hanya membuka data minimum yang dibutuhkan. Akses agregat tidak otomatis memberikan detail identitas. Semua list, pencarian, detail, ekspor, file, notifikasi dan API harus menerapkan aturan yang sama di server. Jangan mempercayai office_id atau role dari klien. Admin tidak boleh menaikkan hak sendiri atau memberikan hak di luar mandat. Akses darurat jika diperlukan harus terbatas waktu, beralasan, disetujui dan diaudit.
5. Business process dan workflow tiket
```mermaid
flowchart TD
  M[Masyarakat datang ke CSO] --> O[Open ticket dan bukti penerimaan]
  O --> T[Identifikasi dan klasifikasi]
  T --> Q{Dapat diselesaikan CSO?}
  Q -->|Ya| R[Catat solusi / Resolved]
  Q -->|Tidak| D[Disposisi ke PIC berwenang]
  D --> I[In Progress]
  I --> W{Butuh informasi tambahan?}
  W -->|Ya| P[Pending dengan alasan]
  P --> I
  W -->|Tidak| X{Masalah selesai?}
  X -->|Belum| E[Follow-up / eskalasi bila perlu]
  E --> I
  X -->|Ya| R
  R --> V{Verifikasi sesuai SOP}
  V -->|Belum valid| I
  V -->|Valid| C[Closed]
  C --> S[Survei opsional dan laporan]
  C -->|Reopen sesuai aturan| I
```
5.1 Intake
CSO mencatat jenis layanan (pengaduan, konsultasi, bantuan), kanal, kantor asal, identitas/kontak minimum bila diperlukan, kategori/subkategori, judul, kronologi, lampiran, prioritas, waktu penerimaan. Sistem menghasilkan nomor tiket unik (contoh SAPA-SBY-20261125-0001, format final configurable), snapshot kebijakan SLA, status OPEN dan bukti penerimaan. Konsultasi sederhana dapat langsung diselesaikan dan ditutup melalui langkah verifikasi yang sah. Tidak wajib memasukkan NIK atau nomor polisi kecuali dibutuhkan dan diotorisasi.
5.2 Status dan transisi
Dari	Ke	Aktor usulan	Syarat
—	OPEN	CSO	Field wajib dan scope valid
OPEN	ASSIGNED	CSO/Supervisor	PIC/unit aktif dan berwenang
OPEN/ASSIGNED	IN_PROGRESS	CSO/PIC	Mulai penanganan; timestamp respons bila relevan
IN_PROGRESS	PENDING	PIC/CSO	Alasan, pihak ditunggu, waktu follow-up
PENDING	IN_PROGRESS	PIC/CSO	Informasi diterima atau alasan pending selesai
OPEN/IN_PROGRESS	RESOLVED	CSO/PIC	Solusi dan bukti bila diwajibkan
RESOLVED	IN_PROGRESS	CSO/Supervisor	Verifikasi gagal dengan alasan
RESOLVED	CLOSED	CSO/Supervisor	Verifikasi selesai, seluruh tugas wajib resolved, ringkasan solusi
CLOSED	REOPENED	CSO/Supervisor	Alasan dan ketentuan SOP
REOPENED	IN_PROGRESS	CSO/PIC	Penanggung jawab dan SLA siklus baru
OPEN/ASSIGNED	CANCELLED	Supervisor	Duplikat/salah input dengan alasan dan referensi bila ada


OVERDUE, ESCALATED dan prioritas merupakan atribut/flag, bukan status lifecycle yang saling meniadakan. Reassignment tidak menghapus riwayat maupun otomatis mereset SLA. Closed tidak boleh diedit diam-diam; koreksi melalui event resmi. Cancelled tidak dihitung sebagai solved. Mekanisme ketika pelapor tidak dapat dihubungi perlu SOP (tidak otomatis dianggap selesai).
5.3 Disposisi dan koordinasi lintas instansi
Routing menggunakan aturan kategori + kantor + instansi + unit + jenis masalah. CSO dapat menyelesaikan kasus sendiri jika kompeten atau memilih PIC dari daftar berwenang. PIC dapat menerima, meminta informasi, mengajukan pengalihan dengan alasan, mencatat progres dan mengajukan resolved. Supervisor menangani kasus tanpa PIC, salah routing dan penugasan ulang. Routing manual tersedia bila aturan tidak cocok; perubahan terekam.

Contoh kategori (usulan): STNK/BPKB/Regident → Polri; pajak kendaraan → Bapenda; SWDKLLJ → Jasa Raharja; keluhan fasilitas atau perilaku petugas → unit pengaduan yang berwenang. Kasus sensitif diarahkan lewat jalur khusus dengan visibilitas terbatas dan menghindari konflik kepentingan.
5.4 Parent ticket dan sub-task lintas instansi
Satu pengaduan masyarakat = satu parent ticket. Jika melibatkan beberapa unit, buat sub-task/sub-ticket internal dengan PIC, status, SLA, data minimum dan dependensi sendiri. Contoh balik nama: Polri verifikasi dokumen, Bapenda verifikasi pajak, Jasa Raharja verifikasi SWDKLLJ. Parent tetap dimiliki CSO; dapat resolved hanya ketika semua tugas wajib selesai atau dibatalkan dengan persetujuan berwenang. Tugas opsional tidak memblokir jika aturan menyatakan demikian. Parent dihitung satu kali dalam statistik pengaduan; sub-task dihitung terpisah sebagai beban kerja. Pelapor hanya melihat progres yang layak dipublikasikan.
5.5 SLA dan eskalasi
Konfigurasi per kategori, prioritas, jenis layanan, kantor/instansi bila perlu; target respons pertama dan penyelesaian dipisahkan. Kalender kerja, hari libur, timezone Asia/Jakarta, aturan pause/resume dan pengecualian harus dapat diatur. Simpan deadline, versi kebijakan, interval pause, waktu breach. Pending tidak otomatis menghentikan SLA kecuali kebijakan mengizinkan. Response time = waktu respons substantif pertama dikurangi waktu penerimaan sesuai kalender; resolution time = waktu resolved dikurangi waktu penerimaan sesuai kalender dan pause yang sah. Simpan juga elapsed time untuk audit.

Eskalasi: PIC → atasan PIC → koordinator kantor/instansi → pimpinan berwenang sesuai aturan. Jalur komando dan koordinasi dipisahkan; tidak semua kasus harus naik sampai provinsi. Trigger: belum ditangani, mendekati deadline, breach, kasus berulang, prioritas tinggi, atau eskalasi manual. Threshold contoh 75%/90% hanya usulan konfigurasi. Scheduler idempotent, deduplikasi notifikasi, catat penerima dan alasan. Eskalasi tidak mengubah status tiket tanpa tindakan sah.
6. Kebutuhan fungsional per modul
Prioritas P0 = fondasi/MVP usulan; P1 = peningkatan; P2 = lanjutan bergantung persetujuan dan data.
ID	Modul / fitur	Prioritas	Kriteria hasil
FR-01	Autentikasi, reset, sesi, MFA admin	P0	Akun terverifikasi; sesi dapat dicabut
FR-02	Master instansi, wilayah, kantor, unit, jabatan, pangkat	P0	Hierarki valid, kantor dapat ditambah tanpa deploy
FR-03	Pegawai, penempatan, atasan, role, scope	P0	Akses sesuai penempatan efektif
FR-04	Intake dan nomor tiket	P0	Nomor unik, bukti penerimaan, audit event
FR-05	Inbox, filter, pencarian, detail tiket	P0	Hanya hasil yang diizinkan
FR-06	Disposisi, assign, reassign, sub-task	P0	PIC sah, riwayat tidak hilang
FR-07	Timeline, catatan internal/publik, lampiran	P0	Akses file dan visibilitas per event
FR-08	Resolve, verifikasi, close, reopen, cancel	P0	State machine dan validasi server
FR-09	SLA, kalender, reminder, eskalasi dasar	P0	Deadline dan breach dapat diaudit
FR-10	Dashboard berjenjang	P0	Agregasi sesuai scope dan periode
FR-11	Laporan dasar dan ekspor	P0	Hasil sesuai filter, audit ekspor
FR-12	Audit, keamanan dan backup	P0	Log tindakan kritis dan uji restore
FR-13	Tracking publik terbatas	P1	Verifikasi token/OTP; tanpa PII berlebih
FR-14	Survei kepuasan	P1	Satu respons per undangan/siklus sesuai aturan
FR-15	SOP, FAQ, template, knowledge base	P1	Versi dan persetujuan konten
FR-16	Notifikasi WhatsApp/email	P1	Provider sah, opt-in bila relevan, delivery log
FR-17	Merit system	P1	Rumus transparan, review manusia
FR-18	Analitik topik dan tren statistik	P1	Data dapat ditelusuri dan difilter
FR-19	AI assistant, klasifikasi dan ringkasan	P2	Referensi SOP, review petugas
FR-20	Integrasi Regident/Bapenda/Jasa Raharja	P2	API resmi, izin, monitoring dan fallback
FR-21	Pengaduan mandiri masyarakat	P2	Intake publik, anti-spam, verifikasi dan triase
FR-22	Jadwal/informasi layanan dan tautan digital	P1	Konten terverifikasi dan dapat diperbarui


6.1 Dashboard dan definisi metrik
Metrik	Definisi usulan
Tiket masuk	Parent ticket dibuat dalam periode, exclude data uji
Tiket selesai	Parent ticket pertama kali closed dalam periode; tampilkan reopen terpisah
Backlog	Tiket aktif pada akhir periode, termasuk pending dan resolved belum closed
Overdue aktif	Tiket aktif yang melampaui deadline berlaku; subset backlog
Kepatuhan SLA	Jumlah siklus selesai memenuhi SLA / siklus selesai yang memiliki SLA; tampilkan N dan pengecualian
Rata-rata respons/penyelesaian	Durasi pada cohort yang memiliki timestamp valid; tampilkan median/P90 bila cukup
Closure rate cohort	Tiket dari cohort masuk yang closed pada tanggal cut-off / total tiket eligible cohort
Reopen rate	Tiket cohort closed yang dibuka kembali dalam jendela observasi / tiket eligible cohort
Kepuasan	Rata-rata respons survei valid + jumlah respons dan response rate


Jangan menjumlahkan backlog dan overdue sebagai kategori terpisah jika overdue subset backlog. Pisahkan metrik flow (masuk/keluar selama periode) dan stock (aktif pada tanggal tertentu). Dashboard mendukung filter tanggal, wilayah, kantor, instansi, kategori, kanal, prioritas; drill-down sesuai akses. Perbandingan kantor menyertakan volume, denominators, dan periode yang sama.
6.2 Knowledge base dan SOP digital
Upload/kelola dokumen, kategori, versi, pemilik konten, tanggal berlaku, status draft/review/published/retired, pencarian dan checklist. Hanya versi published yang digunakan untuk rekomendasi. Simpan versi SOP yang dipakai pada penanganan. FAQ publik terpisah dari SOP internal. Template jawaban dapat diedit CSO dan disetujui pengelola konten.
6.3 Survei dan merit
Survei pascapenyelesaian via QR/link terverifikasi; indikator contoh: kecepatan, kemudahan, keramahan, kejelasan, kualitas solusi. Skala 1–5 untuk feedback internal. IKM resmi tidak boleh disamakan otomatis dengan konversi rating 1–5; metode resmi perlu validasi instansi. Tampilkan jumlah responden, respons rate dan periode.

Merit usulan: SLA 30%, kualitas solusi 25%, respons 20%, kepuasan 15%, dokumentasi 10%. Nilai tiap komponen dinormalisasi 0–100 dengan definisi dan data sumber yang disetujui. Jangan memberi nilai nol otomatis saat data hilang; tandai belum cukup data. Pertimbangkan kompleksitas kasus, beban kerja, dependensi eksternal, reopen dan audit kualitas. Simpan versi rumus, periode, komponen, review dan mekanisme koreksi. Tidak digunakan sebagai keputusan disiplin otomatis. Ranking hanya untuk pihak berwenang.
6.4 Data mining dan AI
Mulai dari statistik kategori, tren, pola waktu, repeat issue, distribusi SLA dan perbandingan unit. Tahap lanjut: klasifikasi teks, clustering topik, sentiment, ringkasan, rekomendasi dan prediksi jika data cukup. Insight harus mencantumkan periode, jumlah sampel, metode dan keterbatasan; korelasi bukan bukti penyebab. AI assistant berbasis SOP yang disetujui (retrieval dengan referensi versi/halaman), kontrol akses dokumen, masking PII, evaluasi jawaban, human review dan fallback. AI tidak boleh menutup tiket, mengubah hak akses, menentukan kesalahan pegawai atau memberikan keputusan resmi secara mandiri. Data sensitif tidak dikirim ke provider eksternal tanpa persetujuan dan pengamanan yang sesuai.
6.5 Laporan dan notifikasi
Laporan harian/mingguan/bulanan/tahunan, backlog, SLA, kategori, instansi, kantor, petugas, survei dan audit; ekspor XLSX/PDF sesuai scope, masking, tanggal cut-off dan definisi metrik. Jadwal laporan opsional. Notifikasi in-app saat assign, komentar relevan, reminder SLA, eskalasi, resolved, reopen; kanal eksternal setelah integrasi disetujui. Hindari detail sensitif pada pesan; gunakan link terautentikasi. Simpan delivery status, retry terbatas dan dedup key.
7. Information architecture dan rancangan halaman
7.1 Sidebar internal
SAPA SAMSAT JAWA TIMUR
├── Overview
│   ├── Dashboard Executive
│   └── Dashboard Operasional
├── Pelayanan
│   ├── Buat Tiket Baru
│   ├── Inbox / Tiket Masuk
│   ├── Semua Tiket
│   ├── Tugas Saya
│   ├── Disposisi & Sub-ticket
│   ├── Monitoring SLA & Eskalasi
│   └── Tiket Selesai
├── Analitik & Evaluasi
│   ├── Analitik Pengaduan
│   ├── Data Mining & AI
│   ├── Merit System
│   ├── Survei Kepuasan
│   └── Laporan & Ekspor
├── Pusat Pengetahuan
│   ├── SOP Digital
│   ├── FAQ & Knowledge Base
│   └── Template Jawaban
├── Organisasi & Master Data
│   ├── Instansi, Wilayah & Kantor
│   ├── Struktur Organisasi & Unit
│   ├── Jabatan & Pangkat/Golongan
│   ├── Pegawai, Penempatan & Delegasi
│   ├── Kategori & Routing
│   └── Kebijakan SLA & Kalender
└── Administrasi
    ├── Akun, Role & Permission
    ├── Scope Akses
    ├── Integrasi & Notifikasi
    ├── Audit Log
    └── Pengaturan Sistem
Menu disembunyikan sesuai role, tetapi otorisasi tetap wajib di backend. Modul fase lanjut tidak perlu ditampilkan sebelum aktif.
7.2 Daftar halaman dan konten
Halaman / rute konseptual	Komponen utama
/login	Branding, login, reset, MFA sesuai role
/dashboard	KPI, filter scope, tren, topik, backlog, insight, laporan
/workspace	Tugas aktif, antrean, tiket perlu perhatian, quick create
/tickets/new	Form intake, kontak minimum, kategori, lampiran, routing
/tickets	Table, pencarian, status, priority, SLA, pagination, filter tersimpan
/tickets/:id	Header nomor/status, kronologi, PIC, sub-task, timeline, SLA, aksi sah
/tasks	Tugas saya/tim, status, deadline, accept/update/resolve
/escalations	Breach, level, penerima, follow-up, riwayat
/analytics	Tren, kategori, wilayah, drill-down, metode metrik
/merit	Periode, skor komponen, volume, review dan koreksi
/surveys	Rekap respons, indikator, jumlah responden
/reports	Filter, preview, ekspor, riwayat job
/knowledge	Pencarian, SOP, FAQ, template, versi
/organization	Tree unit, relasi atasan, penempatan, delegasi
/admin/users	Akun, status, penempatan, role, scope
/admin/roles	Permission matrix, scope, audit perubahan
/admin/settings	Master kategori, SLA, routing, jam layanan, integrasi
/admin/audit	Aktor, aksi, objek, waktu, filter, akses read-only
/public/track	Nomor tiket + verifikasi, progres terbatas
/public/survey/:token	Survei satu kali sesuai kebijakan
/public/faq	FAQ dan informasi layanan publik


7.3 Dashboard per persona
- Pimpinan provinsi: KPI strategis, perbandingan wilayah, tren, backlog, SLA, kualitas layanan, eskalasi penting; default agregat.
- Pimpinan instansi: data instansi sendiri dan penanganan terkait, perbandingan unit dalam mandat.
- Kepala/koordinator kantor: performa kantor, volume petugas, kasus tertunda, kebutuhan koordinasi.
- Supervisor: queue, workload, tiket unassigned, deadline, verifikasi resolved, eskalasi.
- CSO: tombol buat tiket, tiket yang dikawal, follow-up hari ini, pencarian cepat, template/SOP.
- PIC: tugas yang ditugaskan, prioritas, deadline, catatan progres dan submit solusi.
- Admin teknis: kesehatan sistem, konfigurasi, akun dan integrasi, bukan otomatis semua detail pengaduan.
7.4 Design system — mockup-first (wajib)
Mockup klien adalah referensi visual utama, bukan sekadar inspirasi. Pertahankan komposisi, identitas, warna, ikon layanan, dan susunan panel. Penyempurnaan hanya untuk konsistensi, keterbacaan, responsivitas, aksesibilitas dan kebutuhan operasional. Jangan mengganti dengan template admin generik, dark mode dominan, atau desain minimalis yang menghilangkan ciri mockup.
Token	Nilai usulan (aproksimasi visual)	Penggunaan
Navy	#06234F	Sidebar, teks judul
Header blue	#075BBB	Gradasi header bersama biru muda #B9DFFF
Active blue	#0874E8	Menu aktif dan quick action aduan
Green	#16A34A	Cek status, selesai
Purple	#7046D9	FAQ, kepuasan
Orange	#F59E0B	Survei, dalam proses
Red	#EF4444	Lewat SLA
Yellow	#FFC928	Slogan, aksen identitas
Background	#F1F7FF	Canvas dashboard
Surface	#FFFFFF	Card dengan gradasi putih-biru sangat halus
Border	#D3E1F0	Batas panel
Text	#102044	Teks utama


Font Plus Jakarta Sans atau Inter, judul tebal, ikon putih pada blok warna atau lingkaran KPI, radius 10–14 px, shadow lembut, gradasi terkendali. Gunakan aset logo, lambang dan foto resmi yang telah disetujui; jangan menyalin foto atau lambang dari mockup sebagai aset produksi tanpa izin. Warna di atas adalah estimasi, bukan brand guideline resmi.
7.5 Komposisi dashboard desktop sesuai mockup
┌──────────────────────────────────────────────────────────────────────────────┐
│ Logo SAPA | Lambang instansi | SAPA SAMSAT + slogan       Notifikasi | Profil │
├───────────────┬──────────────────────────────────────────────────────────────┤
│ Beranda       │ [Banner SAPA & tiga instansi] [Aduan] [Status] [FAQ] [Survei] │
│ Layanan SAPA  │ Ringkasan Layanan                     Periode | Scope        │
│ Aduan         │ [Total] [Selesai] [Dalam proses] [Lewat SLA] [Kepuasan]       │
│ Cek status    │ [Tren masuk/selesai] [Donut topik] [Insight otomatis]         │
│ FAQ           │ [Merit System     ] [Gauge IKM  ] [Laporan periodik]         │
│ Layanan       │                                                              │
│ Jadwal & info │                                                              │
│ Survei        │                                                              │
│ Manajemen     │                                                              │
│ & Analitik    │                                                              │
│ Data terintegrasi                                                            │
└───────────────┴──────────────────────────────────────────────────────────────┘
- Header penuh lebar: logo SAPA di kiri, lambang instansi sesuai aset resmi, judul dan slogan “Respons Cepat • Solusi Tepat • Layanan Lebih Baik”, notifikasi dan profil di kanan.
- Sidebar navy sekitar 235–255 px, ikon putih, menu aktif biru terang; kelompok Layanan SAPA SAMSAT dan Manajemen & Analitik mengikuti mockup. Menu tambahan hierarki, disposisi, SLA, role dan audit ditempatkan sebagai submenu sesuai kewenangan.
- Hero: banner SAPA dengan representasi Polri, Bapenda, Jasa Raharja di kiri; empat quick action dengan ikon besar dan label di kanan. Untuk CSO, Buat Aduan/Konsultasi membuka form open ticket; untuk role lain aksi mengikuti permission.
- Lima KPI sejajar pada layar lebar: total aduan, selesai, dalam proses, lewat SLA, kepuasan masyarakat. Definisi KPI mengikuti bagian analitik; jika overdue merupakan subset backlog, jelaskan overlap, jangan menjumlahkan seolah eksklusif.
- Baris analitik: grafik garis tren, donut topik, panel insight otomatis. Baris bawah: tabel merit, gauge kepuasan dan rincian indikator, daftar laporan dengan tombol unduh.
- Panel Data Terintegrasi di sidebar bawah menampilkan status koneksi sebenarnya; integrasi belum aktif diberi status yang jujur.
- Filter periode, kantor, wilayah, instansi ditambahkan secara ringkas tanpa mengubah komposisi utama. Semua data mengikuti scope backend.
- Mockup memperlihatkan ilustrasi ponsel di kanan; ini merupakan referensi tampilan mobile terpisah, bukan elemen ponsel dekoratif permanen di dashboard produksi.
7.6 Responsive dan konsistensi seluruh halaman
Desktop lebar (usulan >= 1440 px): susunan panel mengikuti mockup. Desktop lebih kecil: KPI dan panel dapat wrap. Tablet: sidebar collapsible, grid dua kolom sesuai ruang. Mobile: banner ringkas, quick action grid 2x2 (biru/hijau/ungu/oranye), tombol Layanan Samsat Digital jika tersedia, bottom navigation Beranda/Aduan/Notifikasi/Profil untuk portal masyarakat; workspace internal menyesuaikan role dan tetap mendukung open/close ticket. Grafik dan panel menjadi satu kolom jika diperlukan. Jangan mengecilkan dashboard desktop menjadi gambar statis.

Detail tiket: gunakan header, sidebar, palet dan card yang sama; tampilkan nomor/status, kronologi, timeline, PIC, sub-ticket, SLA, dan aksi sesuai state. Form, tabel, manajemen organisasi, laporan, login dan konfigurasi harus konsisten dengan identitas mockup, bukan halaman dengan tema berbeda.

Semua halaman wajib memiliki loading, empty, error, permission denied dan success state; navigasi keyboard, focus visible, label form, status dengan teks/ikon selain warna, dan target aksesibilitas WCAG 2.2 AA (belum diaudit). Data mockup hanya untuk demo berlabel, tidak boleh menjadi data produksi. IKM resmi, insight dan merit hanya tampil sebagai hasil aktual bila metode dan data sudah disetujui.
7.7 Acceptance criteria UI/UX
- [ ] Header gradasi biru, identitas SAPA, sidebar navy dan aksen empat warna layanan sesuai referensi.
- [ ] Dashboard desktop mempertahankan hero, empat quick action, lima KPI, tiga panel analitik dan tiga panel evaluasi dalam urutan mockup.
- [ ] Mobile mengikuti konsep kartu layanan 2x2 dan navigasi bawah; semua aksi yang ditampilkan benar-benar berfungsi sesuai role.
- [ ] Role dan scope mengubah isi dan menu tanpa menghilangkan identitas visual; backend tetap menegakkan otorisasi.
- [ ] Panel fitur belum aktif tidak menampilkan angka atau status integrasi fiktif sebagai data aktual.
- [ ] Review visual berdampingan dengan mockup pada desktop dan mobile sebelum persetujuan klien.
8. Arsitektur teknis
Usulan awal: modular monolith dengan API terpusat dan database relasional. Lebih sederhana untuk MVP daripada microservices; batas modul jelas agar dapat dipisahkan kemudian. Stack belum dipilih klien.
```mermaid
flowchart LR
  U[Browser Internal] --> G[HTTPS / Reverse Proxy]
  M[Portal Publik] --> G
  G --> F[Web UI Responsive]
  F --> API[Application API]
  API --> AUTH[Auth dan Policy Engine]
  API --> DB[(Relational Database)]
  API --> OBJ[(Private Object Storage)]
  API --> Q[Queue / Outbox]
  Q --> WK[Background Workers]
  WK --> DB
  WK --> N[Notification Adapters]
  WK --> INT[Approved External API Adapters]
  API --> OBS[Logs / Metrics / Audit]
  WK --> OBS
```

Pilihan stack referensi (tidak mengikat): Laravel + PostgreSQL + Redis + Vue/React/Inertia atau NestJS + PostgreSQL + React/Next.js. Pilih berdasarkan kompetensi tim, standar infrastruktur instansi, maintainability, deployment dan anggaran. PostgreSQL untuk relasi dan transaksi; object storage privat untuk lampiran; Redis/queue untuk job; scheduler untuk SLA; API REST berversi. Pisahkan development, staging dan production. Konfigurasi via environment dan secret manager; tidak menyimpan secret di repo.

Batas modul backend: Identity & Access, Organization, Ticketing, Workflow, SLA, Notification, Knowledge, Survey, Reporting, Merit, Analytics, Integration, Audit. Transaksi database mengikat perubahan tiket dan event audit/outbox. Gunakan optimistic locking/version untuk menghindari overwrite concurrent. Job eksternal bersifat retryable dan idempotent. Dashboard agregat dapat memakai cache/materialized view dengan freshness yang ditampilkan dan scope cache yang aman. Tidak memerlukan API eksternal untuk fungsi ticketing dasar.
9. Model data konseptual
```mermaid
erDiagram
  ORGANIZATIONS ||--o{ ORG_UNITS : owns
  REGIONS ||--o{ OFFICES : contains
  OFFICES ||--o{ OFFICE_ORGANIZATIONS : joins
  ORGANIZATIONS ||--o{ OFFICE_ORGANIZATIONS : joins
  EMPLOYEES ||--o{ ASSIGNMENTS : placed
  ORG_UNITS ||--o{ ASSIGNMENTS : contains
  OFFICES ||--o{ ASSIGNMENTS : hosts
  POSITIONS ||--o{ ASSIGNMENTS : holds
  EMPLOYEES ||--o| USERS : account
  USERS ||--o{ ROLE_GRANTS : receives
  ROLES ||--o{ ROLE_GRANTS : grants
  ASSIGNMENTS ||--o{ ROLE_GRANTS : scopes
  OFFICES ||--o{ TICKETS : originates
  USERS ||--o{ TICKETS : creates
  TICKETS ||--o{ TICKET_TASKS : contains
  TICKETS ||--o{ TICKET_EVENTS : records
  TICKETS ||--o{ SLA_CYCLES : measures
  TICKETS ||--o{ SURVEY_INVITATIONS : generates
  TICKET_TASKS ||--o{ TASK_ASSIGNMENTS : assigned
  ASSIGNMENTS ||--o{ TASK_ASSIGNMENTS : receives
```

9.1 Data dictionary awal
PK id UUID/ULID atau bigint sesuai standar tim. FK memakai referential integrity. Timestamp disimpan UTC, ditampilkan WIB. Kolom created_at/updated_at dan actor bila relevan; data historis tidak dihapus sembarangan.
Tabel	Kolom utama (konseptual)
organizations	id, code, name, type, active
regions	id, parent_id, code, name, active
offices	id, region_id, code, name, address, timezone, active
office_organizations	office_id, organization_id, effective_from, effective_to
org_units	id, organization_id, parent_id, code, name, active
positions	id, organization_id, name, type, active
ranks	id, organization_id, code, name, sort_order
employees	id, organization_id, employee_ref, name, rank_id, active
users	id, employee_id, login_id, password_hash/identity_ref, status
assignments	id, employee_id, office_id, org_unit_id, position_id, supervisor_assignment_id, effective_from, effective_to
coordination_links	from_unit_id, to_unit_id, purpose, effective dates
delegations	grantor_assignment_id, delegate_assignment_id, scope, permission set, expiry, approver
roles	id, code, name, description
permissions	id, code, description
role_permissions	role_id, permission_id
role_grants	id, user_id, role_id, assignment_id, scope_id, valid_from, valid_until
access_scopes	id, scope_type, region_id/office_id/organization_id/unit_id, include_descendants
categories	id, parent_id, code, name, sensitivity, active
routing_rules	id, category_id, origin_office_id, target_org_unit_id, priority, version, active
complainants	id, name/contact encrypted where required, consent/notice metadata, retention_class
tickets	id, public_number, origin_office_id, complainant_id nullable, created_by, owner_assignment_id, category_id, service_type, channel, subject, description, priority, sensitivity, status, version, opened_at, resolved_at, closed_at
ticket_tasks	id, ticket_id, target_unit_id, subject, required, status, resolution, resolved_at
task_assignments	id, task_id, assignee_assignment_id, assigned_by, assigned_at, ended_at, reason
ticket_events	id, ticket_id, task_id nullable, actor_user_id, actor_assignment_snapshot, event_type, from_status, to_status, visibility, metadata, created_at
ticket_comments	id, ticket_id, task_id nullable, author_id, body, visibility
attachments	id, ticket_id, task_id nullable, object_key, mime, size, scan_status, visibility, uploader_id
sla_policies	id, version, criteria, response_target, resolution_target, calendar_id, pause_rules, effective dates
business_calendars	id, timezone, working_hours, holiday_rules
sla_cycles	id, ticket_id/task_id, policy_version, cycle_no, started_at, response_due_at, resolution_due_at, first_response_at, breach_at, ended_at
sla_pauses	id, cycle_id, started_at, ended_at, reason, approved_by
escalations	id, ticket_id/task_id, level, target_assignment_id, reason, status, triggered_at
notifications	id, recipient_id/contact_ref, channel, template, status, dedup_key, sent_at
outbox_events	id, event_type, payload, status, retry_count, next_attempt_at
knowledge_documents	id, title, category_id, owner_unit_id, visibility
knowledge_versions	id, document_id, version, content_ref, status, approver_id, effective_at
faq_items	id, question, answer, visibility, status, version
survey_invitations	id, ticket_id, token_hash, expires_at, used_at, cycle_no
survey_responses	id, invitation_id, answers, feedback, submitted_at
merit_scores	id, assignment_id, period, formula_version, component_values, score, review_status
report_jobs	id, requested_by, scope_snapshot, filters, status, object_key, expires_at
audit_logs	id, actor_id, action, resource_type, resource_id, scope, masked_diff, outcome, request_id, timestamp
integration_logs	id, provider, operation, correlation_id, outcome, duration, masked_error


Constraints: unique ticket number; unique code dalam domain; unique survey response/invitation; supervisor dan unit tidak boleh siklus; penempatan harus konsisten dengan instansi/unit/kantor; role grant harus memiliki scope sah; task hanya dapat diassign ke penempatan aktif yang berwenang. Index kandidat: tickets(origin_office_id,status,opened_at), tickets(category_id,opened_at), task_assignments(assignee_assignment_id,ended_at), sla_cycles(resolution_due_at,ended_at), ticket_events(ticket_id,created_at). Full-text search harus tetap scoped; hindari indexing PII yang tidak diperlukan. Skema di atas belum merupakan migration final; normalisasi field JSON, FK nullable dan aturan lintas entitas harus diputuskan pada desain detail.
10. Kontrak API awal
Prefix /api/v1. Semua endpoint internal membutuhkan autentikasi dan policy server; public endpoint memakai verifikasi/rate limit. Pagination, filtering, sorting dan format error konsisten. ID tidak dianggap sebagai bukti kewenangan.
Method	Endpoint	Fungsi
POST	/auth/login	Login
POST	/auth/logout	Cabut sesi
GET	/me	Profil, scope dan permission efektif
GET/POST	/organizations	Master instansi
GET/POST	/offices	Master kantor
GET/POST	/org-units	Hierarki unit
GET/POST	/assignments	Penempatan dan atasan
POST	/role-grants	Delegasi role dan scope
GET/POST	/tickets	List scoped / open ticket
GET	/tickets/{id}	Detail scoped
POST	/tickets/{id}/assign	Disposisi awal
POST	/tickets/{id}/tasks	Buat sub-task
POST	/tasks/{id}/assign	Assign/reassign PIC
POST	/tasks/{id}/resolve	Ajukan solusi tugas
POST	/tickets/{id}/comments	Catatan internal/publik
POST	/tickets/{id}/attachments	Upload terkontrol
POST	/tickets/{id}/transition	Perubahan status tervalidasi
POST	/tickets/{id}/escalate	Eskalasi
GET	/tickets/{id}/timeline	Riwayat sesuai visibilitas
GET	/dashboard	Agregat scoped
GET	/analytics	Analitik scoped
POST	/reports	Buat job ekspor
GET	/reports/{id}	Status/download terotorisasi
GET/POST	/knowledge	Dokumen dan pencarian
POST	/public/tracking/verify	Verifikasi akses tracking
GET	/public/tracking	Progres via sesi/token terverifikasi
POST	/public/surveys/{token}	Kirim survei


Contoh request pembuatan tiket (data fiktif):
{
  "origin_office_id": "office-demo",
  "service_type": "COMPLAINT",
  "channel": "WALK_IN",
  "category_id": "category-demo",
  "subject": "Kendala verifikasi berkas",
  "description": "Pelapor membutuhkan bantuan verifikasi dokumen.",
  "priority": "NORMAL"
}
Contoh response 201 Created:
{
  "id": "ticket-demo",
  "public_number": "SAPA-DEMO-0001",
  "status": "OPEN",
  "version": 1
}
Aksi mutasi kritis menggunakan idempotency key dan/atau expected version. Error standar: 400/422 validasi, 401 belum login, 403 tidak berwenang (atau 404 untuk mencegah enumerasi sesuai kebijakan), 409 konflik versi/transisi, 429 rate limit. Jangan bocorkan detail internal pada error.
11. Keamanan, privasi, dan kebutuhan nonfungsional
Area	Persyaratan usulan
Auth	Password hash kuat atau SSO resmi; MFA privileged accounts; session timeout dan revoke
Authorization	RBAC + scope + relationship + contextual checks; uji akses horizontal dan vertikal
Data	TLS, enkripsi penyimpanan dan field sensitif sesuai risiko, key management terpisah
Lampiran	Private bucket, signed URL singkat setelah auth, allowlist tipe/ukuran, scan malware, quarantine
Audit	Append-only/tamper-evident untuk aksi kritis; catat login, scope, perubahan role, tiket, ekspor dan akses sensitif
Privasi	Minimisasi data, masking, batas tujuan, kebijakan retensi/penghapusan dan legal hold yang disetujui
Portal	Token acak berentropi tinggi/OTP, expiry, rate limit, anti-enumeration, data minimum
Reliability	Backup terjadwal terenkripsi, restore test, monitoring queue dan SLA scheduler
Accessibility	Responsive, keyboard, kontras, label, status tidak hanya warna
Performance	Target awal p95 API baca standar ≤ 1 detik dan dashboard ≤ 3 detik pada beban uji yang disepakati; ekspor async
Availability	Target awal 99,5% per bulan sebagai bahan diskusi; RPO/RTO dan jam layanan disepakati sebelum produksi
Maintainability	Modular code, automated test, lint, migration, API documentation, runbook


Target numerik bukan SLA yang sudah dijanjikan. Kapasitas pengguna serentak, volume tiket, ukuran file, infrastruktur, kebijakan data instansi dan persyaratan hukum harus divalidasi sebelum final. Jangan menyimpan password, token, NIK lengkap atau isi sensitif dalam application logs. Jangan menganggap kepatuhan formal telah terpenuhi hanya dari rancangan ini.
12. Integrasi lintas instansi
Integrasi	Tujuan potensial	Prasyarat
Regident Polri	Verifikasi informasi layanan/dokumen	API dan mandat akses resmi
Bapenda	Verifikasi kendala pajak	API, data sharing dan scope
Jasa Raharja	Verifikasi kendala SWDKLLJ	API dan persetujuan pihak terkait
WhatsApp/email	Bukti tiket, follow-up, reminder	Provider resmi, template, kebijakan kontak
SSO instansi	Login pegawai	Identity provider dan mapping akun


Gunakan adapter per provider, timeout, retry dengan backoff, circuit breaker bila dibutuhkan, correlation ID, audit dan fallback manual. Integrasi awal read-only kecuali izin perubahan eksplisit. Tidak melakukan scraping sistem internal atau mengasumsikan akses API tersedia. Data dari provider diberi sumber dan timestamp; konflik data ditangani manual sesuai SOP. Ticketing harus tetap berjalan ketika integrasi eksternal gagal.
13. User stories dan acceptance criteria
ID	User story	Acceptance criteria
US-01	CSO ingin mencatat pengaduan	Given CSO aktif di kantor A, when form valid dikirim, then satu tiket OPEN bernomor unik dibuat dan event tercatat
US-02	CSO ingin meneruskan kasus	Given tiket aktif, when memilih PIC sah, then penugasan tercatat dan PIC menerima notifikasi
US-03	PIC ingin menyelesaikan tugas	Given tugas ditugaskan kepadanya, when solusi valid dikirim, then tugas RESOLVED dan CSO mendapat pemberitahuan
US-04	CSO ingin menutup tiket	Given semua tugas wajib selesai dan verifikasi valid, when close, then status CLOSED; jika syarat gagal, close ditolak
US-05	Supervisor ingin menangani SLA	Given deadline terlampaui, when scheduler berjalan ulang, then satu breach/escalation event per trigger tercatat tanpa duplikasi
US-06	Pimpinan ingin membandingkan kantor	Given scope provinsi sah, when filter periode, then agregat hanya mencakup kantor berwenang dan definisi metrik konsisten
US-07	Admin ingin memindahkan pegawai	Given mutasi efektif, when penempatan lama berakhir, then akses lama dicabut dan riwayat tiket tetap utuh
US-08	Masyarakat ingin tracking	Given nomor tiket benar tetapi verifikasi salah, then detail tidak dibuka; verifikasi sah hanya menampilkan progres publik
US-09	Auditor ingin menelusuri perubahan	Given scope audit sah, when membuka log, then aktor, waktu, aksi dan objek tersedia tanpa data sensitif berlebih
US-10	Admin ingin menambah kantor	Given permission sah, when kantor dibuat dan instansi dikaitkan, then kantor dapat digunakan tanpa perubahan kode


14. Strategi pengujian
- Unit test: policy, state machine, nomor tiket, SLA kalender/pause, routing, definisi metrik, siklus hierarki.
- Integration test: transaksi tiket + event/outbox, konkurensi close, retry queue, upload, ekspor, notifikasi.
- Security test: akses tiket kantor lain, PIC instansi lain, grant escalation, IDOR, attachment URL, export leakage, public token brute force, session revocation.
- End-to-end: pengaduan langsung selesai; disposisi satu PIC; multi-instansi; pending/resume; breach/escalation; verifikasi gagal; close/reopen; cancel duplikat; mutasi petugas.
- Data test: overdue subset backlog, parent tidak dihitung ulang karena sub-task, cohort dan reopened konsisten, data uji dikecualikan.
- Nonfunctional: load test pada volume disepakati, responsive, accessibility, restore backup, gangguan provider.
- UAT: CSO, PIC tiga instansi, supervisor, admin kantor, pimpinan dan auditor menjalankan skenario sesuai SOP; dokumentasikan bukti dan persetujuan.
15. Roadmap implementasi
Fase	Deliverable	Exit criteria
0 — Discovery	Validasi SOP, struktur dan mandat, data dictionary, prototype	Persetujuan scope MVP, matriks hak akses dan flow
1 — Foundation	Auth, organisasi, kantor, penempatan, role/scope, audit	Uji isolasi data dan hierarki lulus
2 — Core Ticketing	Intake, disposisi, tugas, timeline, lifecycle, SLA dasar	Skenario end-to-end dan penutupan valid lulus
3 — MVP Pilot	Dashboard, laporan dasar, deployment, training CSO	UAT pilot, restore test, SOP operasional, sign-off
4 — Service Excellence	Tracking publik, survei, SOP digital, notifikasi, merit dan analitik statistik	Validasi metode dan keamanan tiap modul
5 — Intelligent Samsat	AI assistant, data mining lanjutan, integrasi resmi, rollout Jatim	Persetujuan data/API, evaluasi AI, readiness kantor


Estimasi waktu dan biaya tidak ditetapkan karena jumlah anggota tim, stack, infrastruktur, SOP, volume dan kesiapan integrasi belum diketahui. MVP dapat dipilotkan di kantor yang ditunjuk klien, lalu rollout bertahap. Hindari memulai AI sebelum data ticketing berkualitas dan definisi metrik stabil.
16. Operasional dan tata kelola
Tetapkan product owner lintas instansi, pemilik SOP, admin teknis, admin kantor, pemilik kategori/routing, petugas keamanan dan pemilik data. Buat runbook onboarding/offboarding, mutasi, gangguan sistem, backup/restore, incident response, penanganan akses darurat, koreksi tiket, perubahan SLA dan rilis aplikasi. Training berbeda untuk CSO, PIC, supervisor dan pimpinan. Gunakan staging dengan data sintetis, bukan salinan PII produksi tanpa pengamanan. Setiap perubahan SOP/role/SLA memiliki versi, persetujuan, tanggal berlaku dan audit.
17. Risiko dan mitigasi
Risiko	Mitigasi
SOP belum tersedia	State machine dan hak akses dianggap provisional; validasi sebelum implementasi final
Hierarki lintas instansi tidak sama	Pisahkan command chain, koordinasi dan scope; konfigurasi dinamis
Admin terlalu berkuasa	Least privilege, pemisahan tugas, audit, approval untuk perubahan kritis
Tiket ditutup demi target	Verifikasi, alasan, reopen, review kualitas dan merit berimbang
Data sensitif bocor	Minimization, masking, scoped query, private attachments, security tests
SLA tidak adil	Kalender, pause, dependensi dan pengecualian eksplisit
Statistik menyesatkan	Definisi metrik, cohort, denominator dan data quality checks
API eksternal tidak siap	Adapter dan fallback manual; tidak menjadi dependensi MVP
AI salah rekomendasi	SOP sumber resmi, human review, evaluasi dan pembatasan tindakan
Adopsi petugas rendah	Form ringkas, pilot, training, feedback, perbaikan UX


18. Pertanyaan validasi klien dan SOP
1. Siapa pemilik sistem dan pemegang kewenangan pengawasan lintas instansi?
2. Bagaimana bagan organisasi resmi Polri, Bapenda dan Jasa Raharja untuk pelayanan Samsat? Apakah ada koordinator wilayah?
3. Siapa yang boleh membuat akun, memberikan role, mengalihkan penempatan, dan melihat data lintas kantor?
4. Apakah semua konsultasi/bantuan juga wajib menjadi tiket? Bagaimana pengaduan anonim?
5. Apa kategori, subkategori, prioritas, dan kanal pengaduan resmi?
6. Apakah CSO bisa menyelesaikan langsung? Siapa PIC dan siapa yang berhak disposisi?
7. Apa syarat resolved, verifikasi, close, reopen dan cancel? Bagaimana jika masyarakat tidak dapat dihubungi?
8. Apakah satu tiket boleh memiliki beberapa PIC/instansi dan ketergantungan tugas?
9. Berapa SLA respons dan penyelesaian per kategori? Jam kerja, pause, hari libur, eskalasi?
10. Bagaimana penanganan keluhan sensitif terkait perilaku petugas atau dugaan pelanggaran?
11. Apakah masyarakat hanya tracking atau boleh membuat tiket online? Perlu akun/OTP?
12. Apa indikator survei/IKM dan metode merit yang disetujui?
13. Apa jenis laporan wajib, penerima dan jadwalnya?
14. Data pribadi apa yang benar-benar dibutuhkan dan berapa retensinya? Siapa pemilik data dan approver ekspor?
15. Apakah integrasi API, SSO, WhatsApp dan infrastruktur tersedia? Apa persyaratan keamanan hosting?
16. Kantor mana menjadi pilot, berapa petugas, estimasi volume tiket dan target rollout?
17. Apakah aset logo, warna, nama resmi, dan panduan branding telah disetujui?
19. Definition of Done MVP
- [ ] Struktur instansi/kantor/atasan dan role/scope disetujui.
- [ ] SOP inti ticketing, SLA dan eskalasi disahkan pemilik proses.
- [ ] CSO dapat open hingga close sesuai skenario nyata dan seluruh tindakan tercatat.
- [ ] Disposisi lintas instansi tidak membuka data di luar mandat.
- [ ] Dashboard berjenjang dan laporan menggunakan definisi metrik teruji.
- [ ] Uji akses lintas kantor/instansi, audit, attachment dan concurrency lulus.
- [ ] Backup/restore, monitoring, dokumentasi dan prosedur insiden siap.
- [ ] UAT pilot dan pelatihan petugas selesai; pemilik proses memberikan sign-off.
20. Kesimpulan
Fondasi yang harus dibangun terlebih dahulu adalah Organization & Hierarchy Management, User/Role/Scope Management, serta Ticketing & Workflow Management. SLA, dashboard, laporan dan audit menjadi bagian penting MVP. Portal publik, merit, AI dan integrasi dikembangkan bertahap setelah fondasi stabil dan mandat disepakati.

SAPA Samsat harus mempertahankan pengalaman sederhana bagi masyarakat: satu pintu CSO, satu nomor pengaduan, koordinasi internal yang tidak membebani pelapor, dan penutupan tiket setelah penyelesaian yang sah. Hierarki membantu pengawasan dan eskalasi, bukan menambah birokrasi tanpa kebutuhan.
Catatan sumber: rancangan disusun dari brief pengguna, mockup SAPA Samsat yang diberikan, kutipan percakapan WhatsApp dengan Pak Budi tanggal 25 November 2026, serta diskusi konseptual dalam percakapan ini. Tidak ada SOP resmi, bagan jabatan resmi, akses API, data produksi atau hasil pengujian yang diterima. Semua desain teknis, role, target, formula, rute, model database dan prioritas yang tidak dikonfirmasi tersebut merupakan usulan untuk review.