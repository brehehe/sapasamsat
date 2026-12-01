import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
  Search,
  PlusCircle,
  ChevronRight,
  Filter,
  RotateCcw,
} from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { Category, Office } from '@/types';
import {
  Button,
  TicketStatusBadge,
  PriorityBadge,
  SlaBadge,
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
  Pagination,
  SearchInput,
  Select,
} from '@/components/ui';

interface TicketListItem {
  id: string;
  ticket_number: string;
  title: string;
  status: string;
  priority: string;
  channel: string;
  vehicle_plate_number?: string;
  complainant: {
    name: string;
    phone: string;
  };
  category: {
    id: string;
    name: string;
  };
  office: {
    id: string;
    name: string;
  };
  current_assignee?: string;
  sla_target_at?: string;
  is_overdue: boolean;
  created_at: string;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface IndexProps {
  tickets: {
    data: TicketListItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
  };
  filters: {
    status?: string;
    priority?: string;
    category_id?: string;
    office_id?: string;
    search?: string;
  };
  categories: Category[];
  offices: Office[];
}

export default function Index({ tickets, filters, categories, offices }: IndexProps) {
  const [search, setSearch] = useState(filters.search || '');
  const [status, setStatus] = useState(filters.status || '');
  const [priority, setPriority] = useState(filters.priority || '');
  const [categoryId, setCategoryId] = useState(filters.category_id || '');
  const [officeId, setOfficeId] = useState(filters.office_id || '');

  const handleFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    router.get(
      '/tickets',
      {
        search: search || undefined,
        status: status || undefined,
        priority: priority || undefined,
        category_id: categoryId || undefined,
        office_id: officeId || undefined,
      },
      { preserveState: true }
    );
  };

  const handleReset = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategoryId('');
    setOfficeId('');
    router.get('/tickets');
  };

  return (
    <AppShellLayout title="Daftar Tiket Aduan">
      <Head title="Daftar Tiket Aduan - SAPA Samsat Jatim" />

      <div className="space-y-4 sm:space-y-5">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 bg-white p-4 sm:p-5 rounded-2xl border border-blue-100/90 shadow-xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#002244] tracking-tight">
              Manajemen Tiket Aduan
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Kelola, pantau batas waktu SLA, dan tindak lanjuti aduan masyarakat secara real-time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/tickets/status">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<Search className="w-3.5 h-3.5 text-blue-700" />}
              >
                Cek Status Tracking
              </Button>
            </Link>
            <Link href="/tickets/create">
              <Button
                variant="primary"
                size="md"
                leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
              >
                Buat Aduan Baru
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter Panel dengan Komponen UI Standar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-blue-100/90 shadow-xs">
          <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {/* Search Input */}
            <div className="lg:col-span-2">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch('')}
                placeholder="Cari nomor, judul, nopol, pelapor..."
              />
            </div>

            {/* Status Select */}
            <div>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                placeholder="Semua Status"
                options={[
                  { value: 'submitted', label: 'Menunggu Verifikasi' },
                  { value: 'verified', label: 'Terverifikasi' },
                  { value: 'assigned', label: 'Ditugaskan' },
                  { value: 'in_progress', label: 'Diproses' },
                  { value: 'resolved', label: 'Selesai' },
                  { value: 'closed', label: 'Ditutup' },
                ]}
              />
            </div>

            {/* Priority Select */}
            <div>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                placeholder="Semua Prioritas"
                options={[
                  { value: 'urgent', label: 'Genting (Urgent)' },
                  { value: 'high', label: 'Tinggi (High)' },
                  { value: 'medium', label: 'Sedang (Medium)' },
                  { value: 'low', label: 'Rendah (Low)' },
                ]}
              />
            </div>

            {/* Category Select */}
            <div>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                placeholder="Semua Kategori"
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                leftIcon={<Filter className="w-3.5 h-3.5" />}
                className="flex-1"
              >
                Filter
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleReset}
                title="Reset Filter"
                className="px-3"
              >
                <RotateCcw className="w-3.5 h-3.5 text-zinc-600" />
              </Button>
            </div>
          </form>
        </div>

        {/* Tabel Data Tiket Menggunakan Table Standard UI */}
        <TableContainer>
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Nomor Tiket</TableHead>
                <TableHead>Judul & Kategori</TableHead>
                <TableHead>Pelapor & Nopol</TableHead>
                <TableHead>Kantor Samsat</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Waktu Dibuat</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {tickets.data.length === 0 ? (
                <TableEmpty
                  colSpan={8}
                  title="Tidak ada tiket yang cocok"
                  description="Coba sesuaikan kata kunci pencarian atau ubah kriteria filter di atas."
                />
              ) : (
                tickets.data.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-mono font-bold text-blue-800">
                      {ticket.ticket_number}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="font-bold text-zinc-900 truncate">{ticket.title}</div>
                      <div className="text-[11px] text-zinc-500 font-medium">{ticket.category.name}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-zinc-800">{ticket.complainant.name}</div>
                      {ticket.vehicle_plate_number ? (
                        <div className="font-mono text-[10.5px] text-blue-900 font-bold bg-blue-50/70 border border-blue-200/60 px-1.5 py-0.5 rounded inline-block mt-0.5">
                          {ticket.vehicle_plate_number}
                        </div>
                      ) : (
                        <div className="text-[11px] text-zinc-400">{ticket.complainant.phone}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-zinc-600 font-medium">
                      {ticket.office.name}
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={ticket.priority} />
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge status={ticket.status} />
                    </TableCell>
                    <TableCell>
                      <div className="text-zinc-600 text-[11px]">{ticket.created_at}</div>
                      {ticket.is_overdue && (
                        <div className="mt-1">
                          <SlaBadge isOverdue={true} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/tickets/${ticket.id}`}>
                        <Button
                          variant="secondary"
                          size="xs"
                          rightIcon={<ChevronRight className="w-3 h-3 text-blue-700" />}
                        >
                          Buka
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Terstandarisasi */}
          <Pagination
            currentPage={tickets.current_page}
            lastPage={tickets.last_page}
            total={tickets.total}
            links={tickets.links}
          />
        </TableContainer>
      </div>
    </AppShellLayout>
  );
}
