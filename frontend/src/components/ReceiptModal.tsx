import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { Button } from './Button';
import type { CashDonation } from '../types';

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
}
function formatAmount(amount: number) {
  return `RM ${Number(amount).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface Props {
  donation: CashDonation;
  onClose: () => void;
}

export const ReceiptModal = ({ donation, onClose }: Props) => {
  const printAreaRef = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden"
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <h4 className="font-display font-bold text-neutral-900">Resit Sumbangan</h4>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => window.print()} leftIcon={<Printer className="w-4 h-4" />}>
              Cetak
            </Button>
            <button onClick={onClose} className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors">
              <X className="w-5 h-5 text-neutral-500" />
            </button>
          </div>
        </div>

        {/* Receipt body */}
        <div id="receipt-print-area" ref={printAreaRef} className="p-8">
          {/* Header */}
          <div className="text-center mb-6 pb-6 border-b-2 border-dashed border-neutral-300">
            <p className="text-2xl font-display font-bold text-primary-700">SPOKU</p>
            <p className="text-xs text-neutral-500 mt-0.5">Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
            <p className="text-lg font-semibold text-neutral-800 mt-3 tracking-widest uppercase">Resit Sumbangan</p>
          </div>

          {/* Reference & Date */}
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">No. Rujukan</span>
              <span className="font-mono font-semibold text-neutral-800 text-right max-w-[55%] break-all">
                {donation.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Tarikh</span>
              <span className="font-medium text-neutral-800">{formatDate(donation.createdAt)}</span>
            </div>
          </div>

          <div className="h-px bg-neutral-100 mb-6" />

          {/* Donor info */}
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Maklumat Penderma</p>
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Nama</span>
              <span className="font-medium text-neutral-800">{donation.donorName || '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Emel</span>
              <span className="font-medium text-neutral-800">{donation.donorEmail || '—'}</span>
            </div>
            {donation.donorPhone && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">No. Telefon</span>
                <span className="font-medium text-neutral-800">{donation.donorPhone}</span>
              </div>
            )}
          </div>

          <div className="h-px bg-neutral-100 mb-6" />

          {/* Donation info */}
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Butiran Sumbangan</p>
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Kempen</span>
              <span className="font-medium text-neutral-800 text-right max-w-[60%]">
                {donation.campaign?.title || '—'}
              </span>
            </div>
            {donation.paymentMethod && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Kaedah Bayaran</span>
                <span className="font-medium text-neutral-800">{donation.paymentMethod}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Status</span>
              <span className="font-medium text-green-600">Lengkap</span>
            </div>
          </div>

          {/* Total */}
          <div className="bg-primary-50 rounded-2xl px-5 py-4 flex items-center justify-between mb-6">
            <span className="font-semibold text-neutral-700">Jumlah Sumbangan</span>
            <span className="text-2xl font-bold text-primary-600">{formatAmount(donation.amount)}</span>
          </div>

          {/* Footer */}
          <div className="text-center border-t-2 border-dashed border-neutral-300 pt-5">
            <p className="text-sm text-neutral-600">Terima kasih atas sumbangan ikhlas anda.</p>
            <p className="text-xs text-neutral-400 mt-1">Sumbangan ini membantu golongan OKU di Malaysia.</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
