import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';
import {
  Heart, Package, Users, Calendar, MapPin, Share2, ArrowRight, CheckCircle, Clock, ArrowLeft, X,
  Megaphone, Pause, Play, Octagon, Shield, CheckCircle2, RotateCcw, XCircle, AlertTriangle, Edit2,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { Campaign, CampaignStatus, CashDonation } from '../types';
import { campaigns as campaignApi } from '../services/api';
import { toast } from '../store/toastStore';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export const CampaignPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [donations, setDonations] = useState<CashDonation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [donationType, setDonationType] = useState<'cash' | 'items'>('cash');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showStopConfirm, setShowStopConfirm] = useState(false);
  const [reviewAction, setReviewAction] = useState<'return' | 'reject' | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isReviewLoading, setIsReviewLoading] = useState(false);

  // Cash donation multi-step state
  const [donationStep, setDonationStep] = useState<1 | 2 | 3 | 'processing' | 'success'>(1);
  const [donationAmount, setDonationAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'FPX' | 'CARD' | 'EWALLET'>('FPX');
  const [donationRef, setDonationRef] = useState('');

  // Item donation state
  const [itemStep, setItemStep] = useState<'form' | 'submitting' | 'success'>('form');
  const [itemDonorName, setItemDonorName] = useState('');
  const [itemDonorPhone, setItemDonorPhone] = useState('');
  const [itemDonorAddress, setItemDonorAddress] = useState('');
  const [itemType, setItemType] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');
  const [itemCondition, setItemCondition] = useState<'NEW' | 'GOOD' | 'FAIR' | 'USED'>('GOOD');
  const [itemDescription, setItemDescription] = useState('');
  const [itemEstimatedValue, setItemEstimatedValue] = useState('');
  const [itemPickupDate, setItemPickupDate] = useState('');
  const [itemPickupTime, setItemPickupTime] = useState('');
  const [itemRef, setItemRef] = useState('');

  const openItemDonationModal = () => {
    setItemStep('form');
    setItemDonorName(user?.name ?? '');
    setItemDonorPhone(user?.phone ?? '');
    setItemDonorAddress('');
    setItemType('');
    setItemQuantity('1');
    setItemCondition('GOOD');
    setItemDescription('');
    setItemEstimatedValue('');
    setItemPickupDate('');
    setItemPickupTime('');
    setItemRef('');
    setDonationType('items');
    setShowDonationModal(true);
  };

  const handleItemDonate = async () => {
    if (!campaign || !id) return;
    setItemStep('submitting');
    try {
      const result = await campaignApi.donateItems(id, {
        donorName: itemDonorName,
        donorPhone: itemDonorPhone,
        donorAddress: itemDonorAddress,
        itemType,
        quantity: Number(itemQuantity),
        condition: itemCondition,
        description: itemDescription,
        estimatedValue: itemEstimatedValue ? Number(itemEstimatedValue) : undefined,
        pickupDate: itemPickupDate || undefined,
        pickupTime: itemPickupTime || undefined,
      });
      const ref = result?.data?.donation?.noRujukan ?? result?.data?.noRujukan ?? '';
      setItemRef(ref);
      setItemStep('success');
    } catch (err: any) {
      toast.error('Sumbangan gagal', err?.message ?? 'Sila cuba semula.');
      setItemStep('form');
    }
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    Promise.all([
      campaignApi.get(id),
      campaignApi.getDonations(id),
    ])
      .then(([c, d]) => {
        setCampaign(c);
        setSelectedImage(c.mainImage);
        setDonations(d);
      })
      .catch((e) => {
        setError('Gagal memuatkan maklumat kempen.')
        console.error(e);
        
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const isManager = !!campaign && !!user &&
    (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' || user.id === campaign.creatorId);

  const isPentadbir = !!campaign && !!user &&
    user.role === 'ORG_MANAGER' &&
    (user as any).orgRole === 'PENTADBIR' &&
    (user as any).organizationId === campaign.organizationId;

  const openDonationModal = () => {
    setDonationStep(1);
    setDonationAmount('');
    setDonorName(user?.name ?? '');
    setDonorEmail(user?.email ?? '');
    setDonorPhone(user?.phone ?? '');
    setIsAnonymous(false);
    setPaymentMethod('FPX');
    setDonationRef('');
    setShowDonationModal(true);
  };

  const closeDonationModal = () => {
    setShowDonationModal(false);
  };

  const handleDonate = async () => {
    if (!campaign || !id) return;
    setDonationStep('processing');
    try {
      const result = await campaignApi.donateCash(id, {
        amount: Number(donationAmount),
        isAnonymous,
        donorName: isAnonymous ? 'Tanpa Nama' : donorName,
        donorEmail: isAnonymous ? '' : donorEmail,
        donorPhone: isAnonymous ? '' : donorPhone,
        paymentMethod,
        gatewayBayaran: paymentMethod,
      });
      const paymentUrl = result?.paymentUrl ?? result?.data?.paymentUrl;
      if (paymentUrl) {
        window.location.href = paymentUrl;
      } else {
        toast.error('Derma gagal', 'URL pembayaran tidak dijumpai.');
        setDonationStep(3);
      }
    } catch {
      toast.error('Derma gagal', 'Sila cuba semula.');
      setDonationStep(3);
    }
  };

  const handleReviewSubmit = async () => {
    if (!campaign || !reviewAction) return;
    setIsReviewLoading(true);
    try {
      if (reviewAction === 'return') {
        await campaignApi.returnForAmendment(campaign.id, reviewNote || undefined);
        setCampaign(c => c ? { ...c, status: 'PINDAAN_DIPERLUKAN', reviewNote: reviewNote || undefined } : c);
        toast.success('Kempen dipulangkan untuk pindaan');
      } else {
        await campaignApi.rejectCampaign(campaign.id, reviewNote || undefined);
        setCampaign(c => c ? { ...c, status: 'DITOLAK', reviewNote: reviewNote || undefined } : c);
        toast.success('Kempen telah ditolak');
      }
      setReviewAction(null);
      setReviewNote('');
    } catch (err: any) {
      toast.error('Tindakan gagal', err?.message);
    } finally {
      setIsReviewLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!campaign) return;
    setIsReviewLoading(true);
    try {
      await campaignApi.approveCampaign(campaign.id);
      setCampaign(c => c ? { ...c, status: 'DRAFT' } : c);
      toast.success('Kempen diluluskan — kini dalam status Draf');
    } catch (err: any) {
      toast.error('Gagal meluluskan kempen', err?.message);
    } finally {
      setIsReviewLoading(false);
    }
  };

  const changeStatus = async (status: CampaignStatus, onSuccess: { title: string; message: string }, failTitle: string) => {
    if (!campaign) return;
    setIsUpdatingStatus(true);
    try {
      const updated = await campaignApi.update(campaign.id, { status });
      setCampaign(updated);
      toast.success(onSuccess.title, onSuccess.message);
    } catch (err: any) {
      toast.error(failTitle, err.message || 'Sila cuba lagi.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handlePublish = () => changeStatus(
    'ACTIVE',
    { title: 'Kempen diterbitkan', message: 'Kempen anda kini aktif dan boleh dilihat secara umum.' },
    'Gagal menerbitkan kempen'
  );
  const handlePause = () => changeStatus(
    'PAUSED',
    { title: 'Kempen dijeda', message: 'Kempen anda dijeda buat sementara waktu dan tidak lagi menerima sumbangan baharu.' },
    'Gagal menjeda kempen'
  );
  const handleResume = () => changeStatus(
    'ACTIVE',
    { title: 'Kempen disambung semula', message: 'Kempen anda kini aktif semula dan boleh menerima sumbangan.' },
    'Gagal menyambung semula kempen'
  );
  const handleStop = async () => {
    await changeStatus(
      'CANCELLED',
      { title: 'Kempen dihentikan', message: 'Kempen ini telah dihentikan secara kekal dan tidak lagi menerima sumbangan.' },
      'Gagal menghentikan kempen'
    );
    setShowStopConfirm(false);
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-neutral-500">Memuatkan...</div>;
  }

  if (error || !campaign) {
    return <div className="min-h-screen flex items-center justify-center text-red-500">{error || 'Kempen tidak dijumpai'}</div>;
  }

  const organization = campaign.organization;
  const daysLeft = Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / 86400000);

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Image */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative h-96 lg:h-[500px] overflow-hidden bg-neutral-900"
      >
        {selectedImage ? (
          <img src={selectedImage} alt={campaign.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-neutral-200 flex items-center justify-center text-neutral-400">Tiada Gambar</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/60 to-transparent" />

        {campaign.gallery.length > 0 && (
          <div className="absolute bottom-6 left-6 flex gap-2 z-10">
            {[campaign.mainImage, ...campaign.gallery].filter(Boolean).map((img, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedImage(img)}
                className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${selectedImage === img ? 'border-primary-500' : 'border-white/30'}`}
              >
                <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
              </motion.button>
            ))}
          </div>
        )}
      </motion.section>

      {/* Content */}
      <div className="container-custom py-12 lg:py-16">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <motion.div variants={itemVariants} className="lg:col-span-2 space-y-8">
            <div>
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-neutral-800 transition-colors mb-6"
                aria-label="Kembali"
              >
                <ArrowLeft size={16} />
                Kembali
              </motion.button>

              {/* PINDAAN_DIPERLUKAN banner — visible to creator */}
              {campaign.status === 'PINDAAN_DIPERLUKAN' && (isManager || isPentadbir) && (
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-800 text-sm">Pindaan Diperlukan</p>
                    <p className="text-amber-700 text-sm mt-0.5">
                      {campaign.reviewNote || 'Pentadbir telah meminta anda membuat pindaan sebelum kempen ini boleh diluluskan.'}
                    </p>
                  </div>
                </div>
              )}

              {/* DITOLAK banner — visible to creator */}
              {campaign.status === 'DITOLAK' && (isManager || isPentadbir) && (
                <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
                  <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-700 text-sm">Kempen Ditolak</p>
                    <p className="text-red-600 text-sm mt-0.5">
                      {campaign.reviewNote || 'Kempen ini telah ditolak oleh pentadbir organisasi.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="warning" size="sm">{campaign.category}</Badge>
                    {campaign.status === 'DRAFT'              && <Badge variant="warning" size="sm">Draf</Badge>}
                    {campaign.status === 'PAUSED'             && <Badge variant="warning" size="sm">Dijeda</Badge>}
                    {campaign.status === 'COMPLETED'          && <Badge variant="info"    size="sm">Tamat</Badge>}
                    {campaign.status === 'CANCELLED'          && <Badge variant="danger"  size="sm">Dibatalkan</Badge>}
                    {campaign.status === 'MENUNGGU_KELULUSAN' && <Badge variant="info"    size="sm">Menunggu Kelulusan</Badge>}
                    {campaign.status === 'PINDAAN_DIPERLUKAN' && <Badge variant="danger"  size="sm">Pindaan Diperlukan</Badge>}
                    {campaign.status === 'DITOLAK'            && <Badge variant="danger"  size="sm">Ditolak</Badge>}
                  </div>
                  <h1 className="text-4xl md:text-5xl text-neutral-900 mb-2">{campaign.title}</h1>
                  {campaign.creatorName && (
                    <p className="text-sm text-neutral-500 flex items-center gap-1">
                      <Users size={13} />
                      Dicipta oleh <span className="font-medium text-neutral-700">{campaign.creatorName}</span>
                    </p>
                  )}
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0 w-12 h-12 bg-white rounded-full shadow-md hover:shadow-lg flex items-center justify-center transition-shadow"
                >
                  <Share2 className="w-5 h-5 text-neutral-600" />
                </motion.button>
              </div>
              <p className="text-lg text-neutral-600 leading-relaxed">{campaign.description}</p>
            </div>

            {/* Progress Stats */}
            <Card>
              <div className="space-y-6">
                <ProgressBar value={campaign.currentAmount} max={campaign.targetAmount} showLabel label="Sasaran Pengumpulan Dana" variant="gradient" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-neutral-600 mb-1">Dikumpul</p>
                    <p className="text-2xl font-bold text-primary-600">RM {(campaign.currentAmount / 1000).toFixed(1)}K</p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-600 mb-1">Sasaran</p>
                    <p className="text-2xl font-bold text-neutral-900">RM {(campaign.targetAmount / 1000).toFixed(1)}K</p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-600 mb-1">Penyokong</p>
                    <p className="text-2xl font-bold text-secondary-600 flex items-center gap-1">
                      <Heart size={20} className="text-primary-500" />
                      {campaign.donorCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-600 mb-1">Hari Berbaki</p>
                    <p className="text-2xl font-bold text-neutral-900 flex items-center gap-1">
                      <Clock size={20} className="text-orange-500" />
                      {daysLeft > 0 ? daysLeft : 0}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Objectives */}
            {campaign.objectives.length > 0 && (
              <div>
                <h3 className="text-2xl font-display font-bold text-neutral-900 mb-4">Objektif</h3>
                <div className="space-y-3">
                  {campaign.objectives.map((obj, idx) => (
                    <motion.div key={idx} variants={itemVariants} className="flex gap-3 items-start">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center mt-0.5">
                        <CheckCircle className="w-4 h-4 text-primary-600" />
                      </div>
                      <p className="text-neutral-700 pt-0.5">{obj}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Donations */}
            {donations.length > 0 && (
              <div>
                <h3 className="text-2xl font-display font-bold text-neutral-900 mb-4">Sumbangan Terbaru</h3>
                <div className="space-y-3">
                  {donations.slice(0, 5).map((donation) => (
                    <motion.div key={donation.id} variants={itemVariants}>
                      <Card>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center text-white font-bold">
                              {donation.donorName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-neutral-900">{donation.donorName}</p>
                              <p className="text-sm text-neutral-600">{new Date(donation.createdAt).toLocaleDateString('ms-MY')}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-primary-600">RM {Number(donation.amount).toLocaleString()}</p>
                            <Badge variant="success" size="sm">Lengkap</Badge>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Sidebar */}
          <motion.div variants={itemVariants} className="space-y-6">

            {/* ─── PENTADBIR Review Widget ─────────────────────────── */}
            {isPentadbir && campaign.status === 'MENUNGGU_KELULUSAN' && (
              <Card className="border-2 border-blue-200 bg-blue-50 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-neutral-900">Semak Kempen</h4>
                    <p className="text-xs text-neutral-500">Kempen ini menunggu kelulusan anda.</p>
                  </div>
                </div>

                {reviewAction === null && (
                  <div className="space-y-2">
                    <Button
                      size="md" variant="primary" className="w-full !bg-green-600 hover:!bg-green-700"
                      leftIcon={<CheckCircle2 size={16} />}
                      isLoading={isReviewLoading}
                      onClick={handleApprove}
                    >
                      Lulus Kempen
                    </Button>
                    <Button
                      size="md" variant="outline" className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
                      leftIcon={<RotateCcw size={16} />}
                      onClick={() => { setReviewAction('return'); setReviewNote(''); }}
                    >
                      Minta Pindaan
                    </Button>
                    <Button
                      size="md" variant="outline" className="w-full border-red-300 text-red-600 hover:bg-red-50"
                      leftIcon={<XCircle size={16} />}
                      onClick={() => { setReviewAction('reject'); setReviewNote(''); }}
                    >
                      Tolak Kempen
                    </Button>
                  </div>
                )}

                {reviewAction !== null && (
                  <div className={`rounded-xl border p-3 space-y-3 ${reviewAction === 'reject' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                    <p className={`text-xs font-semibold ${reviewAction === 'reject' ? 'text-red-700' : 'text-amber-700'}`}>
                      {reviewAction === 'reject' ? 'Sebab Penolakan' : 'Nota Pindaan'}
                    </p>
                    <textarea
                      rows={3}
                      placeholder={reviewAction === 'reject'
                        ? 'Nyatakan sebab penolakan (pilihan)...'
                        : 'Nyatakan perkara yang perlu dipinda (pilihan)...'}
                      value={reviewNote}
                      onChange={e => setReviewNote(e.target.value)}
                      className="w-full rounded-lg border border-current/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-none"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" className="flex-1" onClick={() => setReviewAction(null)}>
                        Batal
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className={`flex-1 ${reviewAction === 'reject' ? 'border-red-300 text-red-600 hover:bg-red-100' : 'border-amber-300 text-amber-700 hover:bg-amber-100'}`}
                        isLoading={isReviewLoading}
                        onClick={handleReviewSubmit}
                      >
                        {reviewAction === 'reject' ? 'Sahkan Tolak' : 'Hantar Pindaan'}
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )}

            {isManager && campaign.status === 'PINDAAN_DIPERLUKAN' && (
              <Card className="border-2 border-amber-200 bg-amber-50 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <AlertTriangle size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-neutral-900">Pindaan Diperlukan</h4>
                    <p className="text-sm text-neutral-600">Kemaskini kempen dan hantar semula untuk semakan.</p>
                  </div>
                </div>
                {campaign.reviewNote && (
                  <p className="text-sm text-amber-800 bg-amber-100 rounded-xl px-3 py-2">
                    <span className="font-medium">Nota pentadbir:</span> {campaign.reviewNote}
                  </p>
                )}
                <Button
                  size="lg" variant="outline" className="w-full border-amber-400 text-amber-800 hover:bg-amber-100"
                  leftIcon={<Edit2 size={18} />}
                  onClick={() => navigate(`/campaigns/${campaign.id}/edit`)}
                >
                  Edit &amp; Hantar Semula
                </Button>
              </Card>
            )}

            {isManager && campaign.status === 'DRAFT' && (
              <Card className="bg-amber-50 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Megaphone size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-neutral-900">Kempen masih draf</h4>
                    <p className="text-sm text-neutral-600">Belum boleh dilihat secara umum atau menerima sumbangan.</p>
                  </div>
                </div>
                <Button
                  size="lg" variant="primary" className="w-full"
                  leftIcon={<Megaphone size={18} />}
                  isLoading={isUpdatingStatus}
                  onClick={handlePublish}
                >
                  Terbitkan Kempen
                </Button>
              </Card>
            )}

            {isManager && campaign.status === 'ACTIVE' && (
              <Card className="space-y-3">
                <h4 className="font-display font-bold text-neutral-900">Urus Kempen</h4>
                <p className="text-sm text-neutral-600">Jeda kempen ini buat sementara waktu atau hentikannya secara kekal.</p>
                <div className="space-y-2">
                  <Button
                    size="lg" variant="outline" className="w-full"
                    leftIcon={<Pause size={18} />}
                    isLoading={isUpdatingStatus}
                    onClick={handlePause}
                  >
                    Jeda Kempen
                  </Button>
                  <Button
                    size="lg" variant="outline" className="w-full border-red-300 text-red-600 hover:bg-red-50"
                    leftIcon={<Octagon size={18} />}
                    onClick={() => setShowStopConfirm(true)}
                  >
                    Hentikan Kempen
                  </Button>
                </div>
              </Card>
            )}

            {isManager && campaign.status === 'PAUSED' && (
              <Card className="bg-amber-50 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Pause size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-neutral-900">Kempen sedang dijeda</h4>
                    <p className="text-sm text-neutral-600">Tidak dipaparkan secara umum dan tidak menerima sumbangan baharu.</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button
                    size="lg" variant="primary" className="w-full"
                    leftIcon={<Play size={18} />}
                    isLoading={isUpdatingStatus}
                    onClick={handleResume}
                  >
                    Sambung Semula
                  </Button>
                  <Button
                    size="lg" variant="outline" className="w-full"
                    leftIcon={<Edit2 size={18} />}
                    onClick={() => navigate(`/campaigns/${id}/edit`)}
                  >
                    Edit Kempen
                  </Button>
                  <Button
                    size="lg" variant="outline" className="w-full border-red-300 text-red-600 hover:bg-red-50"
                    leftIcon={<Octagon size={18} />}
                    onClick={() => setShowStopConfirm(true)}
                  >
                    Hentikan Kempen
                  </Button>
                </div>
              </Card>
            )}

            {campaign.status === 'ACTIVE' && (
            <Card variant="gradient" className="space-y-4">
              <h3 className="text-xl font-display font-bold text-white">Bantu Golongan OKU</h3>
              <p className="text-white/90 text-sm">Pilih cara anda untuk membantu golongan OKU</p>
              <div className="space-y-3 pt-2">
                <Button
                  size="lg" variant="primary"
                  className="w-full bg-white text-primary-600 hover:bg-neutral-100"
                  leftIcon={<Heart size={20} />}
                  onClick={() => { if (!isAuthenticated) { navigate('/login'); return; } setDonationType('cash'); openDonationModal(); }}
                >
                  Sumbang Wang
                </Button>
                {campaign.acceptItems && (
                  <Button
                    size="lg" variant="outline"
                    className="w-full border-white text-white hover:bg-white/10"
                    leftIcon={<Package size={20} />}
                    onClick={() => { if (!isAuthenticated) { navigate('/login'); return; } openItemDonationModal(); }}
                  >
                    Sumbang Peralatan OKU
                  </Button>
                )}
              </div>
            </Card>
            )}

            {organization && (
              <Card>
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center overflow-hidden">
                      {organization.logo
                        ? <img src={organization.logo} alt={organization.name} className="w-full h-full object-cover" />
                        : <span className="text-primary-600 font-bold text-xl">{organization.name.charAt(0)}</span>
                      }
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-neutral-900">{organization.name}</h4>
                      <Badge variant="success" size="sm">Disahkan</Badge>
                    </div>
                  </div>
                </div>
                <p className="text-neutral-700 text-sm mb-4">{organization.vision}</p>
                <div className="space-y-3 border-t border-neutral-200 pt-4">
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Users size={16} /><span>{organization.memberCount} Ahli</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Calendar size={16} /><span>Ditubuhkan {organization.yearEstablished}</span>
                  </div>
                  {organization.address && (
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <MapPin size={16} /><span>{organization.address.split(',')[0]}</span>
                    </div>
                  )}
                </div>
                <Button
                  size="sm" variant="ghost" className="w-full mt-4"
                  rightIcon={<ArrowRight size={16} />}
                  onClick={() => navigate(`/organizations/${organization.id}`)}
                >
                  Lihat Organisasi
                </Button>
              </Card>
            )}

            <Card className="bg-primary-50 border border-primary-100">
              <h4 className="font-display font-bold text-neutral-900 mb-3">Maklumat Kempen</h4>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-neutral-600 mb-1">ID Kempen</p>
                  <p className="font-mono text-neutral-900 text-xs tracking-widest">
                    {'••••-••••-••••-' + campaign.id.slice(-4).toUpperCase()}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-600 mb-1">Status</p>
                  {campaign.status === 'ACTIVE'               && <Badge variant="success" size="sm">Aktif</Badge>}
                  {campaign.status === 'PAUSED'               && <Badge variant="warning" size="sm">Dijeda</Badge>}
                  {campaign.status === 'COMPLETED'            && <Badge variant="info"    size="sm">Tamat</Badge>}
                  {campaign.status === 'CANCELLED'            && <Badge variant="danger"  size="sm">Dibatalkan</Badge>}
                  {campaign.status === 'DRAFT'                && <Badge variant="warning" size="sm">Draf</Badge>}
                  {campaign.status === 'MENUNGGU_KELULUSAN'   && <Badge variant="info"    size="sm">Menunggu Kelulusan</Badge>}
                  {campaign.status === 'PINDAAN_DIPERLUKAN'   && <Badge variant="danger"  size="sm">Pindaan Diperlukan</Badge>}
                  {campaign.status === 'DITOLAK'              && <Badge variant="danger"  size="sm">Ditolak</Badge>}
                </div>
                <div>
                  <p className="text-neutral-600 mb-1">Tarikh Tamatkan</p>
                  <p className="text-neutral-900">{new Date(campaign.endDate).toLocaleDateString('ms-MY')}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      {/* Cash Donation Modal */}
      {showDonationModal && donationType === 'cash' && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={donationStep === 'success' || donationStep === 'processing' ? undefined : closeDonationModal}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
          >
            {/* Step 1 — Amount */}
            {donationStep === 1 && (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-display font-bold text-neutral-900">Pilih Jumlah</h3>
                  <button onClick={closeDonationModal} className="text-neutral-400 hover:text-neutral-600"><X size={20} /></button>
                </div>
                <p className="text-sm text-neutral-500 mb-4">Menyumbang untuk: <span className="font-medium text-neutral-800">{campaign?.title}</span></p>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  {['10', '20', '50', '100', '200', '500'].map(amt => (
                    <button
                      key={amt}
                      onClick={() => setDonationAmount(amt)}
                      className={`py-3 rounded-xl border-2 font-semibold text-sm transition-all ${donationAmount === amt ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-neutral-200 text-neutral-700 hover:border-primary-300'}`}
                    >
                      RM {amt}
                    </button>
                  ))}
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-neutral-600 mb-1">Jumlah lain (RM)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Contoh: 75"
                    value={donationAmount}
                    onChange={e => setDonationAmount(e.target.value)}
                    className="input w-full"
                  />
                </div>

                <Button
                  variant="primary" size="lg" className="w-full"
                  onClick={() => setDonationStep(2)}
                  disabled={!donationAmount || Number(donationAmount) <= 0}
                >
                  Teruskan →
                </Button>
              </>
            )}

            {/* Step 2 — Donor Details */}
            {donationStep === 2 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <button onClick={() => setDonationStep(1)} className="text-neutral-400 hover:text-neutral-600"><ArrowLeft size={18} /></button>
                  <h3 className="text-2xl font-display font-bold text-neutral-900">Maklumat Penderma</h3>
                </div>

                <div className="mb-4 p-3 bg-primary-50 rounded-xl flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Jumlah derma</span>
                  <span className="text-xl font-bold text-primary-600">RM {Number(donationAmount).toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-3 mb-5 p-3 border border-neutral-200 rounded-xl">
                  <input
                    id="anon-toggle"
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={e => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 accent-primary-600"
                  />
                  <label htmlFor="anon-toggle" className="text-sm text-neutral-700 cursor-pointer">Derma secara tanpa nama</label>
                </div>

                {!isAnonymous && (
                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-neutral-600 mb-1">Nama Penuh <span className="text-red-500">*</span></label>
                      <input type="text" className="input w-full" value={donorName} onChange={e => setDonorName(e.target.value)} placeholder="Nama anda" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-600 mb-1">E-mel <span className="text-red-500">*</span></label>
                      <input type="email" className="input w-full" value={donorEmail} onChange={e => setDonorEmail(e.target.value)} placeholder="email@contoh.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-600 mb-1">No. Telefon</label>
                      <input type="tel" className="input w-full" value={donorPhone} onChange={e => setDonorPhone(e.target.value)} placeholder="01X-XXXXXXX" />
                    </div>
                  </div>
                )}

                <Button
                  variant="primary" size="lg" className="w-full"
                  onClick={() => setDonationStep(3)}
                  disabled={!isAnonymous && (!donorName.trim() || !donorEmail.trim())}
                >
                  Teruskan →
                </Button>
              </>
            )}

            {/* Step 3 — Payment Method */}
            {donationStep === 3 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <button onClick={() => setDonationStep(2)} className="text-neutral-400 hover:text-neutral-600"><ArrowLeft size={18} /></button>
                  <h3 className="text-2xl font-display font-bold text-neutral-900">Kaedah Bayaran</h3>
                </div>

                <div className="mb-4 p-3 bg-primary-50 rounded-xl flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Jumlah derma</span>
                  <span className="text-xl font-bold text-primary-600">RM {Number(donationAmount).toLocaleString()}</span>
                </div>

                <div className="space-y-3 mb-6">
                  {([
                    { id: 'FPX', label: 'FPX (Perbankan Dalam Talian)', desc: 'Maybank, CIMB, RHB, dan lain-lain' },
                    { id: 'CARD', label: 'Kad Kredit / Debit', desc: 'Visa, Mastercard' },
                    { id: 'EWALLET', label: 'E-Dompet', desc: 'Touch \'n Go eWallet, GrabPay, Boost' },
                  ] as const).map(m => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${paymentMethod === m.id ? 'border-primary-500 bg-primary-50' : 'border-neutral-200 hover:border-primary-300'}`}
                    >
                      <p className={`font-semibold text-sm ${paymentMethod === m.id ? 'text-primary-700' : 'text-neutral-800'}`}>{m.label}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">{m.desc}</p>
                    </button>
                  ))}
                </div>

                <Button variant="primary" size="lg" className="w-full" leftIcon={<Heart size={18} />} onClick={handleDonate}>
                  Bayar RM {Number(donationAmount).toLocaleString()}
                </Button>
              </>
            )}

            {/* Processing */}
            {donationStep === 'processing' && (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="w-16 h-16 rounded-full border-4 border-primary-200 border-t-primary-600 animate-spin" />
                <p className="font-semibold text-neutral-800">Memproses pembayaran...</p>
                <p className="text-sm text-neutral-500">Sila jangan tutup tetingkap ini.</p>
              </div>
            )}

            {/* Success */}
            {donationStep === 'success' && (
              <>
                <div className="flex flex-col items-center text-center py-6 gap-3 mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle size={32} className="text-green-600" />
                  </div>
                  <h3 className="text-2xl font-display font-bold text-neutral-900">Terima Kasih!</h3>
                  <p className="text-neutral-600 text-sm">Derma anda telah berjaya diproses dan akan membantu golongan OKU.</p>
                </div>

                <div className="bg-neutral-50 rounded-xl p-4 space-y-2 mb-6 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Kempen</span>
                    <span className="font-medium text-neutral-800 text-right max-w-[60%]">{campaign?.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Jumlah</span>
                    <span className="font-bold text-primary-600">RM {Number(donationAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Kaedah</span>
                    <span className="font-medium text-neutral-800">{paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">No. Rujukan</span>
                    <span className="font-mono text-xs text-neutral-600">{donationRef}</span>
                  </div>
                </div>

                <Button variant="primary" size="lg" className="w-full" onClick={closeDonationModal}>
                  Selesai
                </Button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* Item Donation Modal */}
      {showDonationModal && donationType === 'items' && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={itemStep === 'submitting' ? undefined : closeDonationModal}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg md:max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto"
          >
            {itemStep === 'success' ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h3 className="text-2xl font-display font-bold text-neutral-900 mb-2">Permohonan Dihantar!</h3>
                <p className="text-neutral-600 mb-4">
                  Terima kasih! Permohonan sumbangan barangan anda telah dihantar kepada organisasi untuk semakan.
                </p>
                {itemRef && (
                  <div className="bg-neutral-50 rounded-xl p-4 mb-6">
                    <p className="text-xs text-neutral-500 mb-1">No. Rujukan</p>
                    <p className="font-mono font-bold text-primary-600 text-sm">{itemRef}</p>
                    <p className="text-xs text-neutral-400 mt-1">Simpan nombor ini untuk rujukan anda</p>
                  </div>
                )}
                <p className="text-sm text-neutral-500 mb-6">
                  Anda akan dimaklumkan melalui notifikasi apabila organisasi menerima atau menolak sumbangan anda.
                </p>
                <Button variant="primary" size="lg" className="w-full" onClick={closeDonationModal}>
                  Selesai
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Package size={20} className="text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-bold text-neutral-900">Sumbang Peralatan</h3>
                      <p className="text-xs text-neutral-500">{campaign?.title}</p>
                    </div>
                  </div>
                  <button onClick={closeDonationModal} className="text-neutral-400 hover:text-neutral-600"><X size={20} /></button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Nama Penderma <span className="text-red-500">*</span></label>
                    <input
                      type="text" className="input w-full" placeholder="Nama penuh anda"
                      value={itemDonorName} onChange={e => setItemDonorName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">No. Telefon <span className="text-red-500">*</span></label>
                    <input
                      type="tel" className="input w-full" placeholder="Cth: 012-3456789"
                      value={itemDonorPhone} onChange={e => setItemDonorPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Alamat <span className="text-red-500">*</span></label>
                    <textarea
                      rows={2} className="input w-full resize-none" placeholder="Alamat untuk pengambilan barang"
                      value={itemDonorAddress} onChange={e => setItemDonorAddress(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Jenis Barangan <span className="text-red-500">*</span></label>
                    {campaign?.acceptedItemTypes && campaign.acceptedItemTypes.length > 0 ? (
                      <select className="input w-full" value={itemType} onChange={e => setItemType(e.target.value)}>
                        <option value="">-- Pilih jenis barangan --</option>
                        {campaign.acceptedItemTypes.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    ) : (
                      <input
                        type="text" className="input w-full" placeholder="Cth: Kerusi Roda, Tongkat, dll."
                        value={itemType} onChange={e => setItemType(e.target.value)}
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Kuantiti <span className="text-red-500">*</span></label>
                      <input
                        type="number" min="1" className="input w-full"
                        value={itemQuantity} onChange={e => setItemQuantity(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Keadaan <span className="text-red-500">*</span></label>
                      <select className="input w-full" value={itemCondition} onChange={e => setItemCondition(e.target.value as any)}>
                        <option value="NEW">Baru</option>
                        <option value="GOOD">Baik</option>
                        <option value="FAIR">Sederhana</option>
                        <option value="USED">Terpakai</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Penerangan <span className="text-red-500">*</span></label>
                    <textarea
                      rows={2} className="input w-full resize-none" placeholder="Perihal barangan yang ingin disumbang"
                      value={itemDescription} onChange={e => setItemDescription(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Anggaran Nilai (RM)</label>
                    <input
                      type="number" min="0" className="input w-full" placeholder="Anggaran nilai barangan"
                      value={itemEstimatedValue} onChange={e => setItemEstimatedValue(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Tarikh Pengambilan</label>
                      <input
                        type="date" className="input w-full"
                        value={itemPickupDate} onChange={e => setItemPickupDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Masa Pengambilan</label>
                      <input
                        type="time" className="input w-full"
                        value={itemPickupTime} onChange={e => setItemPickupTime(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <Button
                    variant="primary" size="lg" className="w-full"
                    isLoading={itemStep === 'submitting'}
                    onClick={handleItemDonate}
                    disabled={!itemDonorName || !itemDonorPhone || !itemDonorAddress || !itemType || !itemQuantity || !itemDescription}
                  >
                    Hantar Permohonan
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* Stop Campaign Confirmation Modal */}
      {showStopConfirm && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowStopConfirm(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Octagon size={20} className="text-red-600" />
              </div>
              <h3 className="text-2xl font-display font-bold text-neutral-900">Hentikan Kempen?</h3>
            </div>
            <p className="text-neutral-600 mb-6">
              Tindakan ini kekal dan tidak boleh diundur. Kempen akan ditandakan sebagai dibatalkan, disembunyikan daripada paparan umum dan tidak lagi menerima sumbangan.
            </p>
            <div className="space-y-3">
              <Button
                variant="primary" size="lg" className="w-full !bg-red-600 hover:!bg-red-700"
                leftIcon={<Octagon size={18} />}
                isLoading={isUpdatingStatus}
                onClick={handleStop}
              >
                Ya, Hentikan Kempen
              </Button>
              <Button variant="ghost" size="lg" className="w-full" onClick={() => setShowStopConfirm(false)}>Batal</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};
