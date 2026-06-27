import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Receipt, Banknote, Calendar, Hash } from 'lucide-react';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ReceiptModal } from '../components/ReceiptModal';
import { users as usersApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { toast } from '../store/toastStore';
import type { CashDonation } from '../types';

const statusLabel: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'neutral' }> = {
  COMPLETED:   { label: 'Lengkap',    variant: 'success' },
  PENDING:     { label: 'Tertangguh', variant: 'warning' },
  IN_PROCESS:  { label: 'Diproses',   variant: 'warning' },
  CANCELLED:   { label: 'Dibatal',    variant: 'error'   },
};

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
}
function formatAmount(amount: number) {
  return `RM ${Number(amount).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const MyTransactionsPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const [donations, setDonations] = useState<CashDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<CashDonation | null>(null);

  useEffect(() => {
    usersApi.myDonations()
      .then(setDonations)
      .catch(() => toast.error('Gagal memuatkan transaksi'))
      .finally(() => setLoading(false));
  }, []);

  const completed = donations.filter(d => d.status === 'COMPLETED');
  const totalAmount = completed.reduce((sum, d) => sum + Number(d.amount), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <div className="container-custom py-8 lg:py-12 max-w-4xl">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-700 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Papan Pemuka
          </button>
          <h1 className="text-3xl font-display font-bold text-neutral-900">Transaksi Saya</h1>
          <p className="text-neutral-500 mt-1">Rekod lengkap semua sumbangan tunai anda</p>
        </motion.div>

        {/* Summary cards */}
        {!loading && donations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="grid grid-cols-2 gap-4 mb-8"
          >
            <Card className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                <Receipt className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 font-medium">Jumlah Transaksi</p>
                <p className="text-2xl font-bold text-neutral-900">{donations.length}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center shrink-0">
                <Banknote className="w-6 h-6 text-secondary-600" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 font-medium">Jumlah Sumbangan</p>
                <p className="text-2xl font-bold text-neutral-900">{formatAmount(totalAmount)}</p>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Transaction list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 animate-pulse h-24" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <Card className="text-center py-16">
            <Receipt className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="font-medium text-neutral-600">Tiada transaksi lagi</p>
            <p className="text-sm text-neutral-400 mt-1 mb-6">Sumbangan anda akan tersenarai di sini setelah pembayaran selesai.</p>
            <Button onClick={() => navigate('/campaigns')}>Cari Kempen</Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {donations.map((donation, i) => {
              const status = statusLabel[donation.status] ?? { label: donation.status, variant: 'neutral' as const };
              return (
                <motion.div
                  key={donation.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Card className="hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      {/* Campaign image */}
                      <div className="w-14 h-14 rounded-xl bg-neutral-100 overflow-hidden shrink-0">
                        {donation.campaign?.mainImage
                          ? <img src={donation.campaign.mainImage} alt="" className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center">
                              <Banknote className="w-6 h-6 text-neutral-400" />
                            </div>
                        }
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-semibold text-neutral-900 truncate cursor-pointer hover:text-primary-600 transition-colors"
                          onClick={() => donation.campaignId && navigate(`/campaigns/${donation.campaignId}`)}
                        >
                          {donation.campaign?.title || 'Kempen'}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-neutral-500 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(donation.createdAt)}
                          </span>
                          {donation.paymentMethod && (
                            <span>{donation.paymentMethod}</span>
                          )}
                          <span className="flex items-center gap-1">
                            <Hash className="w-3 h-3" />
                            {donation.id.slice(0, 8).toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Amount + status + action */}
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold text-neutral-900">{formatAmount(donation.amount)}</p>
                        <div className="flex items-center gap-2 mt-1 justify-end">
                          <Badge variant={status.variant} size="sm">{status.label}</Badge>
                          {donation.status === 'COMPLETED' && (
                            <button
                              onClick={() => setReceipt(donation)}
                              className="text-xs text-primary-600 hover:underline font-medium"
                            >
                              Cetak Resit
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Receipt modal */}
      <AnimatePresence>
        {receipt && <ReceiptModal donation={receipt} onClose={() => setReceipt(null)} />}
      </AnimatePresence>
    </div>
  );
};
