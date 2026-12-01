---
name: sapasamsat-ui-standard
description: "Standar Desain UI/UX Resmi SAPA Samsat Jawa Timur. Menggabungkan arsitektur UI/UX Pro Max, Impeccable Craft, Antislop Filters, Framer Motion, Gemini Frontend Design, dan Baseline UI untuk seluruh antarmuka web."
license: MIT
metadata:
  author: SAPA Samsat Tim Pengembang
  version: "1.0.0"
---

# SAPA Samsat Standard UI/UX System

Panduan baku dan acuan utama antarmuka pengguna (UI/UX) untuk aplikasi **SAPA Samsat** (Sistem Layanan Pengaduan & Aspirasi Samsat Terpadu Jawa Timur). Panduan ini memadukan 6 pilar desain kelas dunia:
1. **UI/UX Pro Max**: Skema warna institusi, hierarki data, dan variasi komponen teruji.
2. **Impeccable**: Ketelitian tingkat produksi, konsistensi mode *Operate*, dan perhatian terhadap detail tepi.
3. **Antislop**: Bebas dari template AI generik, larangan em dash, dan penolakan teknik dekorasi tanpa fungsi.
4. **Framer Motion**: Animasi mikro bertujuan (*purposeful animation*), transisi compositor-only, dan feedback interaktif <= 200ms.
5. **Gemini Frontend Design**: Disiplin tipografi 3 ukuran tubuh, angka tabular, dan tata letak yang berkarakter.
6. **Baseline UI**: Utility `cn()`, aksesibilitas ARIA, token tema Tailwind v4, dan struktur dialog yang aman.

---

## 1. Identitas Visual & Desain Token (Design Tokens)

### 1.1 Palet Warna Utama
- **Primary Navy (Brand Foundation)**: `#001D4A` (Background sidebar, teks judul kontras tinggi)
- **Primary Royal Blue (Core Action)**: `#0074CC` / `#005AA3` (Tombol utama, tab aktif, link)
- **Accent Sky / Cyan**: `#0284C7` / `#06B6D4` (Highlight data mining, ikon pelengkap)
- **Soft Canvas (Page Background)**: `#F0F6FD` / `#EBF2FA` (Latar belakang workspace)
- **Card Surface**: `#FFFFFF` dengan garis tepi halus `border-blue-100/90` dan bayangan lembut `shadow-xs`

### 1.2 Warna Semantik (Semantic State Colors)
- **Selesai / Sukses**: Emerald (`#10B981` / background `#F4FBF7` / border `#A7F3D0`)
- **Proses / Peringatan**: Amber (`#F59E0B` / background `#FFFDF5` / border `#FDE68A`)
- **Overdue SLA / Bahaya**: Red (`#EF4444` / background `#FFF8F8` / border `#FECACA`)
- **Penugasan / Kategori**: Indigo & Purple (`#6366F1` / `#8B5CF6`)

### 1.3 Skala Tipografi Terstandarisasi
- **Font Sans Utama**: `Plus Jakarta Sans`, `Instrument Sans`, `system-ui`, sans-serif.
- **Font Numeric / Kode**: Gunakan `tabular-nums` untuk angka statistik, persentase SLA, dan nomor tiket (`font-mono`).
- **Skala Ukuran**:
  - Judul Halaman (`h1`): `text-xl sm:text-2xl font-black text-[#002244]`
  - Judul Seksi / Modul (`h2`/`h3`): `text-xs sm:text-sm font-bold text-zinc-900`
  - Angka Metrik KPI: `text-lg sm:text-xl font-black text-[#002244]`
  - Body Text: `text-xs text-zinc-600 leading-relaxed`
  - Micro Label / Pill: `text-[9.5px]` atau `text-[10px] font-bold`

---

## 2. Pustaka Komponen Baku (`@/components/ui`)

Seluruh halaman wajib mengimpor komponen dari `@/components/ui`:

### 2.1 Buttons (`Button`)
```tsx
import { Button } from '@/components/ui';

// Varian: primary, secondary, outline, danger, success, ghost
<Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
  Buat Tiket Baru
</Button>
```

### 2.2 Badges (`Badge`, `TicketStatusBadge`, `PriorityBadge`, `SlaBadge`)
```tsx
import { TicketStatusBadge, PriorityBadge, SlaBadge } from '@/components/ui';

<TicketStatusBadge status={ticket.status} />
<PriorityBadge priority={ticket.priority} />
<SlaBadge isOverdue={ticket.is_overdue} />
```

### 2.3 Cards (`Card`, `CardHeader`, `CardTitle`, `StatCard`)
```tsx
import { Card, CardHeader, CardTitle, CardContent, StatCard } from '@/components/ui';

<StatCard
  title="Total Aduan"
  value="2.846"
  icon={<MessageSquare className="w-3.5 h-3.5" />}
  badgeText="+12,6% bln lalu"
  variant="blue"
/>
```

### 2.4 Form Controls (`Input`, `SearchInput`, `Select`, `Textarea`, `Checkbox`, `FormField`)
```tsx
import { FormField, Input, Select, SearchInput } from '@/components/ui';

<FormField label="Nama Pelapor" required error={errors.name}>
  <Input value={data.name} onChange={(e) => setData('name', e.target.value)} />
</FormField>
```

### 2.5 Tables & Pagination (`TableContainer`, `Table`, `Pagination`)
```tsx
import { TableContainer, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty, Pagination } from '@/components/ui';

<TableContainer>
  <Table>
    <TableHeader>
      <tr>
        <TableHead>Nomor</TableHead>
        <TableHead>Judul</TableHead>
      </tr>
    </TableHeader>
    <TableBody>
      {items.length === 0 ? (
        <TableEmpty colSpan={2} />
      ) : (
        items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.code}</TableCell>
            <TableCell>{item.title}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
  <Pagination currentPage={page} lastPage={last} total={total} links={links} />
</TableContainer>
```

### 2.6 Modal & Dialog (`Modal`)
```tsx
import { Modal } from '@/components/ui';

<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Detail Data" size="md">
  Konten modal interaktif...
</Modal>
```

### 2.7 Charts & Visualisasi (`TrendLineChart`, `DonutChart`, `HalfGauge`, `ProgressBar`)
```tsx
import { TrendLineChart, DonutChart, HalfGauge } from '@/components/ui';

<TrendLineChart data={trendPoints} />
<DonutChart segments={segments} centerLabel="2.846" centerSublabel="Aduan" />
<HalfGauge score={95.2} statusText="Sangat Baik" />
```

---

## 3. Aturan Ketat Antislop & Baseline

1. **Nol Em Dash**: Jangan pernah menggunakan karakter em dash (`—`). Gunakan pemisah tanda kurung `()`, titik dua `:`, atau bullet `•`.
2. **Nol Browser Alert**: Dilarang memanggil `window.alert()` atau `window.confirm()`. Wajib menggunakan `ToastAlert` atau dialog konfirmasi berbasis Framer Motion.
3. **Kinerja Animasi**: Hanya menganimasikan properti compositor (`opacity`, `transform`/`scale`/`y`). Jangan pernah menganimasikan `width`, `height`, atau `padding`.
4. **Respon Cepat**: Waktu transisi tombol atau hover tidak boleh melebihi `200ms`.
5. **Aksesibilitas**: Tombol hanya-ikon wajib memiliki atribut `aria-label`. Input harus memiliki label yang dapat dihubungkan dengan id.

---

## 4. Standar Modularisasi Berkas TSX & Arsitektur Folder (File Splitting & Multi-Tab Standard)

Untuk menjaga keterbacaan, kemudahan pemeliharaan, dan arsitektur *clean code*, seluruh antarmuka web SAPA Samsat wajib mengikuti aturan pemisahan berkas berikut:

### 4.1 Batasan Panjang Baris Berkas (File Size Ceiling)
- **Target Ideal**: Berkas TSX berkisar antara **150 hingga 300 baris kode**.
- **Ambang Batas Maksimal**: **400 baris**. Jika sebuah berkas komponen atau halaman melebihi 400 baris, berkas tersebut **wajib** direfaktor dan dipecah ke dalam folder sub-komponen.

### 4.2 Struktur Folder untuk Halaman Multi-Tab & Berseksi Panjang
Jika sebuah halaman memiliki beberapa Tab, langkah wizard, atau seksi berderet panjang:
1. **Struktur Berbasis Tab (`pages/[Modul]/tabs/`)**:
   - Pisahkan setiap tampilan tab ke dalam file tersendiri: `TabInformasi.tsx`, `TabRiwayat.tsx`, `TabTugas.tsx`.
   - Gunakan `index.ts` di folder `tabs/` untuk mengekspor seluruh komponen tab.
2. **Struktur Seksi Dashboard (`pages/[Modul]/sections/`)**:
   - Seksi dashboard yang kaya data dipisahkan ke dalam folder `sections/` (contoh: `HeroBannerSection.tsx`, `QuickActionsSection.tsx`, `MetricsSummarySection.tsx`, `AnalyticsChartsSection.tsx`, `MeritAndSatisfactionSection.tsx`, `DigitalServicesSection.tsx`).
3. **Struktur Panel Halaman Detail (`pages/[Modul]/components/`)**:
   - Halaman detail seperti tiket memisahkan panel sub-task, kronologi audit trail, komentar, dan sidebar data ke dalam sub-folder `components/` (contoh: `TicketTasksPanel.tsx`, `TicketTimelinePanel.tsx`, `TicketCommentsPanel.tsx`, `TicketDetailsSidebar.tsx`).

### 4.3 Pemisahan Modal & Dialog Interaktif
1. **Modal Global / Shell**: Modal fitur yang dapat dipicu dari menu sidebar atau layout utama ditempatkan di `resources/js/components/modals/` (contoh: `JadwalModal.tsx`, `AnalitikModal.tsx`, `DataMiningModal.tsx`, `MeritModal.tsx`, `LaporanModal.tsx`, `PenggunaModal.tsx`, `IntegrasiModal.tsx`, `PengaturanModal.tsx`).
2. **Modal Spesifik Halaman**: Modal yang hanya berkaitan dengan satu alur halaman ditempatkan di `pages/[Modul]/modals/` (contoh: `DashboardMeritModal.tsx`, `DashboardFaqModal.tsx`, `DashboardSurveiModal.tsx`).

### 4.4 Pola Arsitektur Orchestrator (Single Responsibility)
- Halaman utama (misalnya `Dashboard/Index.tsx` atau `Tickets/Show.tsx`) bertindak murni sebagai **Orchestrator**:
  - Mengelola state global/parent (misal: modal aktif, status aktif, form submit).
  - Mengatur susunan grid dan layout wrapper.
  - Mengoper props dan event handler ke sub-komponen seksi, tab, atau modal.
- Dengan arsitektur ini, halaman utama menjadi sangat ringkas, bersih (di bawah 150-300 baris), dan setiap bagian kode mudah diuji serta dipelihara.

