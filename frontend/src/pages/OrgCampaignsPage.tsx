import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Package, Pencil, Pause, Play,
  CheckCircle2, RotateCcw, XCircle, AlertTriangle,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { Campaign } from '../types';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { campaigns as campaignApi, dashboard, organizations as orgApi } from '../services/api';
import { OrgDashboardStats } from '../types';
import { toast } from '../store/toastStore';

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const CampaignStatusBadge = ({ status }: { status: string }) => {
  if (status === 'ACTIVE')               return <Badge variant="success" size="sm">Aktif</Badge>;
  if (status === 'PAUSED')               return <Badge variant="warning" size="sm">Dijeda</Badge>;
  if (status === 'COMPLETED')            return <Badge variant="info" size="sm">Tamat</Badge>;
  if (status === 'CANCELLED')            return <Badge variant="danger" size="sm">Dibatalkan</Badge>;
  if (status === 'DRAFT')                return <Badge variant="warning" size="sm">Draf</Badge>;
  if (status === 'MENUNGGU_KELULUSAN')   return <Badge variant="info" size="sm">Menunggu Kelulusan</Badge>;
  if (status === 'PINDAAN_DIPERLUKAN')   return <Badge variant="danger" size="sm">Pindaan Diperlukan</Badge>;
  if (status === 'DITOLAK')             return <Badge variant="danger" size="sm">Ditolak</Badge>;
  return <Badge size="sm">{status}</Badge>;
};

export const OrgCampaignsPage = () => {
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();
  const isPentadbir = (user as any)?.orgRole === 'PENTADBIR';

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pendingItems, setPendingItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isOrgApproved, setIsOrgApproved] = useState(false);

  const [returningId, setReturningId] = useState<string | null>(null);
  const [returnNote, setReturnNote] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const myCampaigns = useMemo(
    () => campaigns.filter(c => c.creatorId === user?.id),
    [campaigns, user]
  );
  const otherCampaigns = useMemo(
    () => campaigns.filter(c => c.creatorId !== user?.id),
    [campaigns, user]
  );

  useEffect(() => {
    if (user && user.role === 'ORG_MANAGER' && !user.organizationId) {
      navigate('/org/setup', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    const orgId = (user as any)?.organizationId;
    if (!orgId) return;

    Promise.all([campaignApi.orgCampaigns(), dashboard.stats(), orgApi.getMyProfile()])
      .then(([c, s, o]) => {
        setCampaigns(c ?? []);
        setPendingItems((s as OrgDashboardStats)?.pendingItems ?? 0);
        setIsOrgApproved((o as any)?.status === 'APPROVED');
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [user]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await campaignApi.approveCampaign(id);
      setCampaigns(cs => cs.map(c => c.id === id ? { ...c, status: 'DRAFT' as const } : c));
      toast.success('Kempen diluluskan — kini dalam status Draf');
    } catch (err: any) {
      toast.error('Gagal meluluskan kempen', err?.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReturn = async (id: string) => {
    setActionLoading(id);
    try {
      await campaignApi.returnForAmendment(id, returnNote || undefined);
      setCampaigns(cs => cs.map(c =>
        c.id === id ? { ...c, status: 'PINDAAN_DIPERLUKAN' as const, reviewNote: returnNote || undefined } : c
      ));
      toast.success('Kempen dipulangkan untuk pindaan');
      setReturningId(null);
      setReturnNote('');
    } catch (err: any) {
      toast.error('Gagal memulangkan kempen', err?.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      await campaignApi.rejectCampaign(id, rejectNote || undefined);
      setCampaigns(cs => cs.map(c =>
        c.id === id ? { ...c, status: 'DITOLAK' as const, reviewNote: rejectNote || undefined } : c
      ));
      toast.success('Kempen telah ditolak');
      setRejectingId(null);
      setRejectNote('');
    } catch (err: any) {
      toast.error('Gagal menolak kempen', err?.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handlePause = async (id: string) => {
    setActionLoading(id);
    try {
      await campaignApi.update(id, { status: 'PAUSED' });
      setCampaigns(cs => cs.map(c => c.id === id ? { ...c, status: 'PAUSED' as const } : c));
      toast.success('Kempen dijeda');
    } catch (err: any) {
      toast.error('Gagal menjeda kempen', err?.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleResume = async (id: string) => {
    setActionLoading(id);
    try {
      await campaignApi.update(id, { status: 'ACTIVE' });
      setCampaigns(cs => cs.map(c => c.id === id ? { ...c, status: 'ACTIVE' as const } : c));
      toast.success('Kempen disambung semula');
    } catch (err: any) {
      toast.error('Gagal menyambung kempen', err?.message);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="container-custom pt-12 lg:pt-16 pb-8"
      >
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-display font-bold text-neutral-900">Senarai Kempen</h1>
            {!isPentadbir && (
              <p className="text-sm text-neutral-500 mt-1">Kempen yang dicipta ahli memerlukan kelulusan pentadbir sebelum aktif.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {isOrgApproved && (
              <Button leftIcon={<Plus size={18} />} onClick={() => navigate('/campaigns/new')}>
                Cipta Permohonan Kempen
              </Button>
            )}
            {isOrgApproved && (
              <Button variant="outline" leftIcon={<Package size={18} />} onClick={() => navigate('/donations/items')}>
                Sumbangan Barang Pending
                {pendingItems > 0 && (
                  <span className="ml-2 bg-primary-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {pendingItems}
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.section>

      <div className="container-custom pb-16 space-y-8">
        {isLoading ? (
          <Card><div className="text-center py-8 text-neutral-500">Memuatkan kempen...</div></Card>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">

            {/* ── Table 1: Current user's own campaigns ──────────────── */}
            <motion.div variants={itemVariants}>
              <h2 className="text-lg font-semibold text-neutral-800 mb-3">Kempen Saya</h2>
              <Card>
                {/* Desktop */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-100">
                        <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Nama Kempen</th>
                        <th className="text-right text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Dana Terkumpul</th>
                        <th className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Status</th>
                        <th className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50">
                      {myCampaigns.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-neutral-400 text-sm">
                            Tiada kempen.
                          </td>
                        </tr>
                      ) : myCampaigns.map(c => (
                        <tr
                          key={c.id}
                          className="cursor-pointer hover:bg-neutral-50 transition-colors"
                          onClick={() => navigate(`/campaigns/${c.id}`)}
                        >
                          <td className="py-3.5 pr-4 font-medium text-neutral-900 max-w-[260px]">
                            <p className="line-clamp-2">{c.title}</p>
                            {(c.status === 'PINDAAN_DIPERLUKAN' || c.status === 'DITOLAK') && c.reviewNote && (
                              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                <span className="line-clamp-1">{c.reviewNote}</span>
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 pr-4 text-right whitespace-nowrap">
                            <span className={`font-semibold ${c.currentAmount >= c.targetAmount ? 'text-secondary-600' : 'text-primary-600'}`}>
                              RM {Number(c.currentAmount).toLocaleString()}
                            </span>
                            <span className="text-neutral-400 text-xs"> / {Number(c.targetAmount).toLocaleString()}</span>
                          </td>
                          <td className="py-3.5 pr-4 text-center">
                            <CampaignStatusBadge status={c.status} />
                          </td>
                          <td className="py-3.5 text-center" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1.5">
                              {c.status === 'ACTIVE' && (
                                <button
                                  onClick={() => handlePause(c.id)}
                                  disabled={actionLoading === c.id}
                                  className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 disabled:opacity-50 transition-colors"
                                  title="Jeda Kempen"
                                >
                                  <Pause className="w-4 h-4" />
                                </button>
                              )}
                              {c.status === 'PAUSED' && (
                                <button
                                  onClick={() => handleResume(c.id)}
                                  disabled={actionLoading === c.id}
                                  className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 disabled:opacity-50 transition-colors"
                                  title="Sambung Semula"
                                >
                                  <Play className="w-4 h-4" />
                                </button>
                              )}
                              {['DRAFT', 'ACTIVE', 'PAUSED', 'PINDAAN_DIPERLUKAN', 'DITOLAK'].includes(c.status) && (
                                <button
                                  onClick={() => navigate(`/campaigns/${c.id}/edit`)}
                                  className="p-1.5 rounded-lg bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-colors"
                                  title="Edit Kempen"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden space-y-4">
                  {myCampaigns.length === 0 ? (
                    <p className="text-center py-8 text-neutral-400 text-sm">Tiada kempen.</p>
                  ) : myCampaigns.map(c => (
                    <div
                      key={c.id}
                      className="border border-neutral-100 rounded-2xl p-4 cursor-pointer hover:bg-neutral-50 transition-colors"
                      onClick={() => navigate(`/campaigns/${c.id}`)}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-semibold text-neutral-900 text-sm">{c.title}</p>
                        <CampaignStatusBadge status={c.status} />
                      </div>
                      {(c.status === 'PINDAAN_DIPERLUKAN' || c.status === 'DITOLAK') && c.reviewNote && (
                        <p className="text-xs text-red-500 mb-2 flex items-start gap-1">
                          <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{c.reviewNote}
                        </p>
                      )}
                      <ProgressBar value={c.currentAmount} max={c.targetAmount} showPercentage className="mb-2" />
                      <div className="flex justify-between text-xs text-neutral-600 mb-3">
                        <span>RM {Number(c.currentAmount).toLocaleString()} terkumpul</span>
                        <span>daripada RM {Number(c.targetAmount).toLocaleString()}</span>
                      </div>
                      <div className="flex gap-2 flex-wrap" onClick={e => e.stopPropagation()}>
                        {c.status === 'ACTIVE' && (
                          <Button size="sm" variant="ghost" className="text-amber-600 hover:bg-amber-50" leftIcon={<Pause className="w-3.5 h-3.5" />} isLoading={actionLoading === c.id} onClick={() => handlePause(c.id)}>
                            Jeda
                          </Button>
                        )}
                        {c.status === 'PAUSED' && (
                          <Button size="sm" variant="ghost" className="text-green-600 hover:bg-green-50" leftIcon={<Play className="w-3.5 h-3.5" />} isLoading={actionLoading === c.id} onClick={() => handleResume(c.id)}>
                            Sambung Semula
                          </Button>
                        )}
                        {['DRAFT', 'ACTIVE', 'PAUSED', 'PINDAAN_DIPERLUKAN', 'DITOLAK'].includes(c.status) && (
                          <Button size="sm" variant="ghost" className="text-neutral-600 hover:bg-neutral-100" leftIcon={<Pencil className="w-3.5 h-3.5" />} onClick={() => navigate(`/campaigns/${c.id}/edit`)}>
                            Edit
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* ── Table 2: Other members' campaigns ─────────────────── */}
            <motion.div variants={itemVariants}>
              <h2 className="text-lg font-semibold text-neutral-800 mb-3">Kempen Organisasi</h2>
              <Card>
                {otherCampaigns.length === 0 ? (
                  <div className="text-center py-10 text-neutral-500 text-sm">
                    Tiada kempen daripada ahli lain.
                  </div>
                ) : (
                  <>
                    {/* Desktop */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-neutral-100">
                            <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Nama Kempen</th>
                            <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Pencipta</th>
                            <th className="text-right text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Dana Terkumpul</th>
                            <th className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Status</th>
                            {isPentadbir && (
                              <th className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Semakan</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-50">
                          {otherCampaigns.map(c => (
                            <>
                              <tr
                                key={c.id}
                                className="cursor-pointer hover:bg-neutral-50 transition-colors"
                                onClick={() => navigate(`/campaigns/${c.id}`)}
                              >
                                <td className="py-3.5 pr-4 font-medium text-neutral-900 max-w-[220px]">
                                  <p className="line-clamp-2">{c.title}</p>
                                  {(c.status === 'PINDAAN_DIPERLUKAN' || c.status === 'DITOLAK') && c.reviewNote && (
                                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                                      <AlertTriangle className="w-3 h-3 shrink-0" />
                                      <span className="line-clamp-1">{c.reviewNote}</span>
                                    </p>
                                  )}
                                </td>
                                <td className="py-3.5 pr-4 text-neutral-500 whitespace-nowrap">
                                  {c.creatorName ?? '—'}
                                </td>
                                <td className="py-3.5 pr-4 text-right whitespace-nowrap">
                                  <span className={`font-semibold ${c.currentAmount >= c.targetAmount ? 'text-secondary-600' : 'text-primary-600'}`}>
                                    RM {Number(c.currentAmount).toLocaleString()}
                                  </span>
                                  <span className="text-neutral-400 text-xs"> / {Number(c.targetAmount).toLocaleString()}</span>
                                </td>
                                <td className="py-3.5 pr-4 text-center">
                                  <CampaignStatusBadge status={c.status} />
                                </td>
                                {isPentadbir && (
                                  <td className="py-3.5 text-center" onClick={e => e.stopPropagation()}>
                                    {c.status === 'MENUNGGU_KELULUSAN' && (
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button
                                          onClick={() => handleApprove(c.id)}
                                          disabled={actionLoading === c.id}
                                          className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 disabled:opacity-50 transition-colors"
                                          title="Lulus"
                                        >
                                          <CheckCircle2 className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => { setReturningId(c.id); setReturnNote(''); setRejectingId(null); }}
                                          disabled={actionLoading === c.id}
                                          className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 disabled:opacity-50 transition-colors"
                                          title="Pindaan Diperlukan"
                                        >
                                          <RotateCcw className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => { setRejectingId(c.id); setRejectNote(''); setReturningId(null); }}
                                          disabled={actionLoading === c.id}
                                          className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 disabled:opacity-50 transition-colors"
                                          title="Tolak"
                                        >
                                          <XCircle className="w-4 h-4" />
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                )}
                              </tr>

                              {isPentadbir && returningId === c.id && (
                                <tr key={`return-${c.id}`}>
                                  <td colSpan={5} className="pb-4 pt-1 px-0">
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3"
                                    >
                                      <p className="text-xs font-semibold text-amber-700">Nota Pindaan untuk "{c.title}"</p>
                                      <textarea
                                        rows={2}
                                        placeholder="Nyatakan perkara yang perlu dipinda (pilihan)..."
                                        value={returnNote}
                                        onChange={e => setReturnNote(e.target.value)}
                                        className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                                      />
                                      <div className="flex gap-2 justify-end">
                                        <Button size="sm" variant="ghost" onClick={() => setReturningId(null)}>Batal</Button>
                                        <Button size="sm" variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-100" isLoading={actionLoading === c.id} onClick={() => handleReturn(c.id)}>
                                          Hantar Pindaan
                                        </Button>
                                      </div>
                                    </motion.div>
                                  </td>
                                </tr>
                              )}

                              {isPentadbir && rejectingId === c.id && (
                                <tr key={`reject-${c.id}`}>
                                  <td colSpan={5} className="pb-4 pt-1 px-0">
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3"
                                    >
                                      <p className="text-xs font-semibold text-red-700">Sahkan penolakan untuk "{c.title}"</p>
                                      <textarea
                                        rows={2}
                                        placeholder="Sebab penolakan (pilihan)..."
                                        value={rejectNote}
                                        onChange={e => setRejectNote(e.target.value)}
                                        className="w-full rounded-xl border border-red-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                                      />
                                      <div className="flex gap-2 justify-end">
                                        <Button size="sm" variant="ghost" onClick={() => setRejectingId(null)}>Batal</Button>
                                        <Button size="sm" variant="outline" className="border-red-300 text-red-600 hover:bg-red-100" isLoading={actionLoading === c.id} onClick={() => handleReject(c.id)}>
                                          Sahkan Tolak
                                        </Button>
                                      </div>
                                    </motion.div>
                                  </td>
                                </tr>
                              )}
                            </>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="md:hidden space-y-4">
                      {otherCampaigns.map(c => (
                        <div
                          key={c.id}
                          className="border border-neutral-100 rounded-2xl p-4 cursor-pointer hover:bg-neutral-50 transition-colors"
                          onClick={() => navigate(`/campaigns/${c.id}`)}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="font-semibold text-neutral-900 text-sm">{c.title}</p>
                            <CampaignStatusBadge status={c.status} />
                          </div>
                          {c.creatorName && (
                            <p className="text-xs text-neutral-400 mb-2">oleh {c.creatorName}</p>
                          )}
                          {(c.status === 'PINDAAN_DIPERLUKAN' || c.status === 'DITOLAK') && c.reviewNote && (
                            <p className="text-xs text-red-500 mb-2 flex items-start gap-1">
                              <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{c.reviewNote}
                            </p>
                          )}
                          <ProgressBar value={c.currentAmount} max={c.targetAmount} showPercentage className="mb-2" />
                          <div className="flex justify-between text-xs text-neutral-600 mb-3">
                            <span>RM {Number(c.currentAmount).toLocaleString()} terkumpul</span>
                            <span>daripada RM {Number(c.targetAmount).toLocaleString()}</span>
                          </div>

                          {/* PENTADBIR approval actions on mobile */}
                          {isPentadbir && c.status === 'MENUNGGU_KELULUSAN' && (
                            <div className="flex gap-2 flex-wrap" onClick={e => e.stopPropagation()}>
                              {returningId === c.id ? (
                                <div className="w-full bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
                                  <p className="text-xs font-semibold text-amber-700">Nota Pindaan</p>
                                  <textarea
                                    rows={2}
                                    placeholder="Perkara yang perlu dipinda (pilihan)..."
                                    value={returnNote}
                                    onChange={e => setReturnNote(e.target.value)}
                                    className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="ghost" className="flex-1" onClick={() => setReturningId(null)}>Batal</Button>
                                    <Button size="sm" variant="outline" className="flex-1 border-amber-300 text-amber-700" isLoading={actionLoading === c.id} onClick={() => handleReturn(c.id)}>Hantar</Button>
                                  </div>
                                </div>
                              ) : rejectingId === c.id ? (
                                <div className="w-full bg-red-50 border border-red-200 rounded-xl p-3 space-y-2">
                                  <p className="text-xs font-semibold text-red-700">Sahkan Penolakan</p>
                                  <textarea
                                    rows={2}
                                    placeholder="Sebab penolakan (pilihan)..."
                                    value={rejectNote}
                                    onChange={e => setRejectNote(e.target.value)}
                                    className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="ghost" className="flex-1" onClick={() => setRejectingId(null)}>Batal</Button>
                                    <Button size="sm" variant="outline" className="flex-1 border-red-300 text-red-600" isLoading={actionLoading === c.id} onClick={() => handleReject(c.id)}>Tolak</Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <Button size="sm" className="flex-1" leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />} isLoading={actionLoading === c.id} onClick={() => handleApprove(c.id)}>
                                    Lulus
                                  </Button>
                                  <Button size="sm" variant="ghost" className="flex-1 text-amber-600 hover:bg-amber-50" leftIcon={<RotateCcw className="w-3.5 h-3.5" />} onClick={() => { setReturningId(c.id); setReturnNote(''); setRejectingId(null); }}>
                                    Pindaan
                                  </Button>
                                  <Button size="sm" variant="ghost" className="flex-1 text-red-500 hover:bg-red-50" leftIcon={<XCircle className="w-3.5 h-3.5" />} onClick={() => { setRejectingId(c.id); setRejectNote(''); setReturningId(null); }}>
                                    Tolak
                                  </Button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </Card>
            </motion.div>

          </motion.div>
        )}
      </div>
    </div>
  );
};
