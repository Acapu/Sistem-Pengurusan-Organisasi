import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Package, CheckCircle, XCircle, Clock, Filter } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { organizations as orgApi } from '../services/api';
import { toast } from '../store/toastStore';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const conditionLabel: Record<string, string> = {
  NEW: 'Baru', GOOD: 'Baik', FAIR: 'Sederhana', USED: 'Terpakai',
};

const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'error' | 'neutral' }> = {
  PENDING:   { label: 'Menunggu',  variant: 'warning' },
  COMPLETED: { label: 'Diterima',  variant: 'success' },
  CANCELLED: { label: 'Ditolak',   variant: 'error'   },
};

export const ItemDonationsPage = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const fetchDonations = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await orgApi.orgItemDonations(statusFilter || undefined);
      setDonations(data);
    } catch {
      toast.error('Gagal memuatkan data sumbangan barangan');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchDonations(); }, [fetchDonations]);

  const handleAccept = async (id: string) => {
    setActionLoading(id);
    try {
      await orgApi.updateItemDonationStatus(id, { status: 'COMPLETED' });
      toast.success('Sumbangan diterima', 'Penderma telah dimaklumkan.');
      fetchDonations();
    } catch {
      toast.error('Gagal menerima sumbangan');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    setActionLoading(rejectTarget);
    try {
      await orgApi.updateItemDonationStatus(rejectTarget, { status: 'CANCELLED', catatan: rejectNote || undefined });
      toast.success('Sumbangan ditolak', 'Penderma telah dimaklumkan.');
      setRejectTarget(null);
      setRejectNote('');
      fetchDonations();
    } catch {
      toast.error('Gagal menolak sumbangan');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={containerVariants} initial="hidden" animate="visible">

          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                <Package size={20} className="text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-neutral-900">Sumbangan Barangan</h1>
                <p className="text-sm text-neutral-500">Semak dan urus permohonan sumbangan barangan dari penderma</p>
              </div>
            </div>
          </motion.div>

          {/* Filter */}
          <motion.div variants={itemVariants} className="mb-6">
            <Card>
              <div className="flex items-center gap-3">
                <Filter size={16} className="text-neutral-500" />
                <span className="text-sm font-medium text-neutral-700">Tapis:</span>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { value: '', label: 'Semua' },
                    { value: 'PENDING', label: 'Menunggu' },
                    { value: 'COMPLETED', label: 'Diterima' },
                    { value: 'CANCELLED', label: 'Ditolak' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setStatusFilter(opt.value)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        statusFilter === opt.value
                          ? 'bg-primary-600 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : donations.length === 0 ? (
            <motion.div variants={itemVariants}>
              <Card className="text-center py-16">
                <Package size={48} className="text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-500 font-medium">Tiada sumbangan barangan</p>
                <p className="text-neutral-400 text-sm mt-1">Sumbangan barangan dari penderma akan muncul di sini</p>
              </Card>
            </motion.div>
          ) : (
            <motion.div variants={containerVariants} className="space-y-4">
              {donations.map((d: any) => {
                const item = d.barang ?? d.SumbanganBarang ?? {};
                const cfg = statusConfig[d.status] ?? { label: d.status, variant: 'neutral' as const };
                return (
                  <motion.div key={d.idSumbangan} variants={itemVariants}>
                    <Card className="hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <Badge variant={cfg.variant} size="sm">{cfg.label}</Badge>
                            <span className="text-xs text-neutral-400 font-mono">{item.noRujukan}</span>
                          </div>

                          <h3 className="font-semibold text-neutral-900 mb-1">
                            {item.jenisBarang ?? 'Barangan'} × {item.kuantiti ?? 1}
                          </h3>

                          <div className="text-sm text-neutral-600 space-y-0.5">
                            <p><span className="text-neutral-400">Penderma:</span> {item.namaPenderma}</p>
                            <p><span className="text-neutral-400">Telefon:</span> {item.noTelefonPenderma}</p>
                            <p><span className="text-neutral-400">Alamat:</span> {item.alamatPenderma}</p>
                            {item.keadaan && <p><span className="text-neutral-400">Keadaan:</span> {conditionLabel[item.keadaan] ?? item.keadaan}</p>}
                            {item.anggaran && <p><span className="text-neutral-400">Anggaran:</span> RM {Number(item.anggaran).toLocaleString()}</p>}
                            {item.tarikhAmbil && (
                              <p><span className="text-neutral-400">Pengambilan:</span> {item.tarikhAmbil} {item.masaAmbil ?? ''}</p>
                            )}
                            {item.penerangan && <p className="text-neutral-500 italic text-xs mt-1">"{item.penerangan}"</p>}
                          </div>

                          {d.kempen && (
                            <p className="text-xs text-neutral-400 mt-2">
                              Kempen: <span className="font-medium text-neutral-600">{d.kempen.tajukKempen}</span>
                            </p>
                          )}

                          {item.catatan && d.status === 'CANCELLED' && (
                            <div className="mt-2 bg-red-50 rounded-lg p-2 text-xs text-red-700">
                              <span className="font-medium">Sebab penolakan:</span> {item.catatan}
                            </div>
                          )}
                        </div>

                        {d.status === 'PENDING' && (
                          <div className="flex flex-col gap-2 flex-shrink-0">
                            <Button
                              size="sm" variant="primary"
                              leftIcon={<CheckCircle size={14} />}
                              isLoading={actionLoading === d.idSumbangan}
                              onClick={() => handleAccept(d.idSumbangan)}
                            >
                              Terima
                            </Button>
                            <Button
                              size="sm" variant="outline"
                              leftIcon={<XCircle size={14} />}
                              onClick={() => { setRejectTarget(d.idSumbangan); setRejectNote(''); }}
                              disabled={!!actionLoading}
                            >
                              Tolak
                            </Button>
                          </div>
                        )}

                        {d.status === 'COMPLETED' && (
                          <div className="flex-shrink-0">
                            <CheckCircle size={20} className="text-green-500" />
                          </div>
                        )}

                        {d.status === 'CANCELLED' && (
                          <div className="flex-shrink-0">
                            <XCircle size={20} className="text-red-400" />
                          </div>
                        )}

                        {d.status === 'PENDING' && !actionLoading && (
                          <div className="hidden">
                            <Clock size={20} className="text-amber-400" />
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Reject Modal */}
      {rejectTarget && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setRejectTarget(null)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <XCircle size={20} className="text-red-600" />
              </div>
              <h3 className="text-xl font-display font-bold text-neutral-900">Tolak Sumbangan?</h3>
            </div>
            <p className="text-neutral-600 text-sm mb-4">
              Penderma akan dimaklumkan bahawa sumbangan mereka tidak dapat diterima.
            </p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-700 mb-1">Sebab penolakan (pilihan)</label>
              <textarea
                rows={3} className="input w-full resize-none"
                placeholder="Cth: Barangan tidak sesuai dengan keperluan semasa..."
                value={rejectNote} onChange={e => setRejectNote(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setRejectTarget(null)}>
                Batal
              </Button>
              <Button
                variant="primary" className="flex-1 !bg-red-600 hover:!bg-red-700"
                isLoading={actionLoading === rejectTarget}
                onClick={handleReject}
              >
                Tolak Sumbangan
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};
