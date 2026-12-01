import React, { useState } from 'react';
import { Database, Search, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Modal, Button, Input } from '@/components/ui';

interface IntegrasiModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function IntegrasiModal({ isOpen, onClose }: IntegrasiModalProps) {
  const [nopol, setNopol] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const services = [
    { name: 'ERI Korlantas Polri (Regident Ranmor)', status: 'ONLINE', ping: '18ms', uptime: '99,98%' },
    { name: 'SIMBADA Bapenda Jatim (Pajak Kendaraan)', status: 'ONLINE', ping: '12ms', uptime: '99,99%' },
    { name: 'DASI-JR Jasa Raharja (Asuransi SWDKLLJ)', status: 'ONLINE', ping: '22ms', uptime: '99,95%' },
    { name: 'Payment Gateway Bank Jatim & QRIS', status: 'ONLINE', ping: '28ms', uptime: '99,99%' },
  ];

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nopol.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/integration/check?nopol=${encodeURIComponent(nopol.trim())}`);
      const data = await res.json();
      if (data.success) {
        setResult(data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Integrasi Data Samsat Terpadu"
      subtitle="Konektivitas live API 3 instansi pembina: Polri, Bapenda, dan Jasa Raharja"
      icon={<Database className="w-5 h-5 text-emerald-600" />}
      size="lg"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="space-y-4 text-xs">
        {/* Form Pengecekan Nopol Terpadu */}
        <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-[#002244] flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-blue-700" />
              <span>Simulasi Uji Integrasi Nopol Ranmor</span>
            </span>
            <span className="text-[10px] text-zinc-500 font-medium">Auto-Query 3 Gateway</span>
          </div>

          <form onSubmit={handleCheck} className="flex gap-2">
            <input
              type="text"
              placeholder="Masukkan Nopol, misal: L 1234 AB"
              value={nopol}
              onChange={(e) => setNopol(e.target.value.toUpperCase())}
              className="flex-1 px-3 py-1.5 rounded-xl border border-zinc-200 text-xs font-bold uppercase bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={loading}
              leftIcon={<Search className="w-3.5 h-3.5" />}
            >
              Cek Data
            </Button>
          </form>

          {/* Hasil Pengecekan Integrasi */}
          {result && (
            <div className="mt-3 p-3 rounded-xl bg-white border border-blue-100 space-y-2 text-[11px]">
              <div className="flex items-center justify-between pb-1.5 border-b border-zinc-100">
                <span className="font-black text-xs text-zinc-900">Nopol: {result.nopol}</span>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>3 Gateway Sinkron</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {/* Polri */}
                <div className="p-2 rounded-lg bg-blue-50/60 border border-blue-100">
                  <span className="font-bold text-blue-900 block text-[10px] uppercase">1. ERI Korlantas Polri</span>
                  <p className="font-black text-zinc-900 mt-0.5">{result.polri?.vehicle_name || 'HONDA VARIO 160'}</p>
                  <p className="text-[9.5px] text-zinc-500">STNK s.d: {result.polri?.stnk_expiry}</p>
                  <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 mt-1">
                    {result.polri?.block_status}
                  </span>
                </div>

                {/* Bapenda */}
                <div className="p-2 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span className="font-bold text-emerald-900 block text-[10px] uppercase">2. Bapenda Jatim</span>
                  <p className="font-black text-zinc-900 mt-0.5">Total: Rp {Number(result.bapenda?.total_bayar || 367000).toLocaleString('id-ID')}</p>
                  <p className="text-[9.5px] text-zinc-500">Jatuh Tempo: {result.bapenda?.due_date}</p>
                  <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800 mt-1">
                    Bebas Denda Aktif
                  </span>
                </div>

                {/* Jasa Raharja */}
                <div className="p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                  <span className="font-bold text-amber-900 block text-[10px] uppercase">3. Jasa Raharja</span>
                  <p className="font-black text-zinc-900 mt-0.5">SWDKLLJ Terjamin</p>
                  <p className="text-[9.5px] text-zinc-500">Klaim: {result.jasa_raharja?.claim_count || 0}</p>
                  <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 mt-1">
                    UU No. 34/1964
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status Konektivitas Server */}
        <div>
          <span className="font-bold text-zinc-700 block mb-2">Status Node Server Gateway</span>
          <div className="space-y-2">
            {services.map((srv) => (
              <div key={srv.name} className="p-2.5 rounded-xl bg-white border border-zinc-200/70 flex items-center justify-between shadow-2xs">
                <div>
                  <p className="font-bold text-xs text-zinc-900">{srv.name}</p>
                  <p className="text-[10px] text-zinc-400">Latensi: {srv.ping} • Uptime: {srv.uptime}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {srv.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
