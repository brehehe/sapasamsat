import React from 'react';
import { Link } from '@inertiajs/react';
import { FileSpreadsheet, Download, ExternalLink } from 'lucide-react';
import { Modal, Button } from '@/components/ui';

interface LaporanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LaporanModal({ isOpen, onClose }: LaporanModalProps) {
  const reports = [
    { title: 'Laporan Mingguan Samsat Jatim', period: 'Periode 1 - 7 Nov 2026', type: 'mingguan', size: '1,4 MB PDF' },
    { title: 'Laporan Bulanan Evaluasi Pelayanan', period: 'Bulan November 2026', type: 'bulanan', size: '3,8 MB PDF' },
    { title: 'Laporan Tahunan Kinerja Tripartit', period: 'Tahun Anggaran 2026', type: 'tahunan', size: '12,5 MB PDF' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pusat Unduhan Dokumen Laporan Resmi"
      subtitle="Format dokumen resmi terverifikasi digital standar Bapenda Jatim"
      icon={<FileSpreadsheet className="w-5 h-5 text-cyan-600" />}
      size="md"
      footer={
        <div className="flex items-center justify-between w-full">
          <Link
            href="/reports"
            onClick={onClose}
            className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
          >
            <span>Halaman Laporan Lengkap</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      <div className="space-y-2.5">
        {reports.map((rep) => (
          <div key={rep.title} className="p-3 rounded-2xl bg-white border border-blue-100/90 hover:border-blue-300 transition-all flex items-center justify-between shadow-2xs">
            <div>
              <p className="font-bold text-xs text-zinc-900">{rep.title}</p>
              <p className="text-[10px] text-zinc-400">{rep.period} • {rep.size}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <a
                href={`/reports/download/${rep.type}?format=csv`}
                className="px-2 py-1 rounded-lg text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
                title="Unduh CSV"
              >
                CSV
              </a>
              <a
                href={`/reports/download/${rep.type}`}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0074CC] hover:bg-blue-700 text-white flex items-center gap-1 transition-colors shadow-2xs"
              >
                <Download className="w-3 h-3" />
                <span>Unduh</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
