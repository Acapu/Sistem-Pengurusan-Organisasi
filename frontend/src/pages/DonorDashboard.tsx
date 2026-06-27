import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Banknote, HeartHandshake, TrendingUp, Package, ArrowRight, Calendar, MoreVertical, Download, Pencil,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { EditProfileModal } from '../components/EditProfileModal';
import { ReceiptModal } from '../components/ReceiptModal';
import { CashDonation, DashboardStats, Campaign } from '../types';
import { useAuthStore } from '../store/authStore';
import { dashboard, users } from '../services/api';
import { toast } from '../store/toastStore';

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export const DonorDashboard = () => {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const [stats, setStats] = useState<DashboardStats>({ totalDonations: 0, campaignsSupported: 0, itemsDonated: 0 });
  const [donations, setDonations] = useState<CashDonation[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [recommended, setRecommended] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CashDonation | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      dashboard.stats(),
      users.myDonations(),
      dashboard.activity(),
      dashboard.recommendedCampaigns(),
    ])
      .then(([s, d, a, r]) => {
        setStats(s as DashboardStats);
        setDonations(d);
        setActivity(a);
        setRecommended(r);
      })
      .catch(() => {
        toast.error('Gagal memuatkan data', 'Sila muat semula halaman dan cuba lagi.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (!user) return <div className="min-h-screen flex items-center justify-center text-neutral-500">Sila log masuk.</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      {/* Welcome Header */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="container-custom py-12 lg:py-16"
      >
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setShowEditModal(true)}
              className="relative group w-20 h-20 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
              title="Edit profil"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center text-white font-display font-bold text-3xl shadow-lg overflow-hidden">
                {user.avatar
                  ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  : user.name.charAt(0)
                }
              </div>
              <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Pencil size={18} className="text-white" />
              </div>
            </button>
            <div>
              <p className="text-neutral-600 text-sm">Selamat datang kembali</p>
              <h1 className="text-4xl lg:text-5xl font-display font-bold text-neutral-900 mb-2">{user.name}</h1>
              <p className="text-neutral-600">Terima kasih kerana menjadi sebahagian daripada komuniti penyokong OKU</p>
            </div>
          </div>
          <Button variant="primary" rightIcon={<ArrowRight size={20} />} onClick={() => navigate('/campaigns')}>Cari Kempen</Button>
        </div>

        {/* Stats */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div variants={itemVariants}>
            <Card className="text-center h-full flex flex-col items-center justify-center">
              {/* <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-50 rounded-xl flex items-center justify-center mb-4">
                <Banknote className="w-8 h-8 text-primary-600" />
              </div> */}
              <p className="text-neutral-600 text-lg font-medium leading-tight mb-1">Jumlah Sumbangan</p>
              <p className="text-4xl font-bold text-transparent  bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">
                RM {stats.totalDonations >= 1000 ? (stats.totalDonations / 1000).toFixed(0) + 'K' : stats.totalDonations}
              </p>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="text-center h-full flex flex-col items-center justify-center">
              {/* <div className="w-16 h-16 bg-gradient-to-br from-secondary-100 to-secondary-50 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-8 h-8 text-secondary-600" />
              </div> */}
              <p className="text-neutral-600 text-lg font-medium leading-tight mb-1">Program OKU Disokong</p>
              <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-secondary-500 to-primary-500">
                {stats.campaignsSupported}
              </p>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="text-center h-full flex flex-col items-center justify-center">
              {/* <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center mb-4">
                <Package className="w-8 h-8 text-orange-600" />
              </div> */}
              <p className="text-neutral-600 text-lg font-medium leading-tight mb-1">Peralatan OKU Disumbang</p>
              <p className="text-4xl font-bold text-orange-600">{stats.itemsDonated}</p>
            </Card>
          </motion.div>
        </motion.div>
      </motion.section>

      <div className="container-custom pb-12 lg:pb-16">
        {isLoading ? (
          <div className="text-center py-16 text-neutral-500">Memuatkan data...</div>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <motion.div variants={itemVariants} className="lg:col-span-2 space-y-8">
              {/* My Donations */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-display font-bold text-neutral-900">Sumbangan Saya</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    rightIcon={<Download size={18} />}
                    onClick={() => toast.info('Sedang memuat turun...', 'Laporan sumbangan anda sedang disediakan.')}
                  >
                    Muat Turun
                  </Button>
                </div>

                {donations.length === 0 ? (
                  <Card className="text-center py-8 text-neutral-500">Tiada sumbangan lagi.</Card>
                ) : (
                  <div className="space-y-4">
                    {donations.map((donation) => (
                      <motion.div key={donation.id} variants={itemVariants}>
                        <Card interactive>
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4 flex-1">
                              {donation.campaign?.mainImage && (
                                <div className="flex-shrink-0">
                                  <img src={donation.campaign.mainImage} alt={donation.campaign?.title} className="w-20 h-20 rounded-xl object-cover" />
                                </div>
                              )}
                              <div className="flex-1">
                                <h5 className="font-semibold text-neutral-900 mb-1">
                                  {donation.campaign?.title || 'Program OKU'}
                                </h5>
                                <div className="flex items-center gap-3 text-sm text-neutral-600">
                                  <span className="flex items-center gap-1">
                                    <Calendar size={14} />
                                    {new Date(donation.createdAt).toLocaleDateString('ms-MY')}
                                  </span>
                                  <Badge variant="success" size="sm">
                                    {donation.status === 'COMPLETED' ? 'Lengkap' : 'Tertangguh'}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1">
                              <p className="text-2xl font-bold text-primary-600">
                                RM {Number(donation.amount).toLocaleString()}
                              </p>
                              <div className="relative" ref={openMenuId === donation.id ? menuRef : null}>
                                <button
                                  onClick={() => setOpenMenuId(openMenuId === donation.id ? null : donation.id)}
                                  className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                                >
                                  <MoreVertical size={18} className="text-neutral-600" />
                                </button>
                                <AnimatePresence>
                                  {openMenuId === donation.id && (
                                    <>
                                      {/* backdrop to close on outside click */}
                                      <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                                      <motion.div
                                        initial={{ opacity: 0, scale: 0.95, y: -4 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: -4 }}
                                        transition={{ duration: 0.12 }}
                                        className="absolute right-0 top-full mt-1 z-20 bg-white rounded-xl shadow-lg border border-neutral-100 py-1 w-44 text-left"
                                      >
                                        <button
                                          onClick={() => { navigate(`/campaigns/${donation.campaignId}`); setOpenMenuId(null); }}
                                          className="w-full px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                                        >
                                          Lihat Kempen
                                        </button>
                                        {donation.status === 'COMPLETED' && (
                                          <button
                                            onClick={() => { setReceipt(donation); setOpenMenuId(null); }}
                                            className="w-full px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                                          >
                                            Cetak Resit
                                          </button>
                                        )}
                                      </motion.div>
                                    </>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </div>

                          {donation.campaign && donation.campaign.targetAmount > 0 && (
                            <div className="border-t border-neutral-200 pt-4">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-neutral-600">Kemajuan Program</span>
                                <span className="text-sm font-semibold text-primary-600">
                                  {Math.min(100, Math.round((donation.campaign.currentAmount / donation.campaign.targetAmount) * 100))}%
                                </span>
                              </div>
                              <ProgressBar value={donation.campaign.currentAmount} max={donation.campaign.targetAmount} showPercentage={false} />
                            </div>
                          )}
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Activity */}
              {activity.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-3xl font-display font-bold text-neutral-900">Aktiviti Terbaru</h2>
                    {donations.length > 0 && (
                      <Button variant="outline" size="sm" onClick={() => navigate('/my-transactions')} rightIcon={<ArrowRight size={16} />}>
                        Lihat Semua Transaksi
                      </Button>
                    )}
                  </div>
                  <div className="space-y-4">
                    {activity.map((item: any) => (
                      <motion.div key={item.id} variants={itemVariants}>
                        <Card>
                          <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                              <HeartHandshake className="w-5 h-5 text-primary-600" />
                            </div>
                            <div className="flex-1">
                              <p className="text-neutral-900 font-medium">{item.description}</p>
                              <p className="text-sm text-neutral-600 mt-1">
                                {new Date(item.createdAt).toLocaleDateString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                              </p>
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
              <Card>
                <h3 className="font-display font-bold text-neutral-900 mb-4">Maklumat Profil</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-neutral-600 mb-1">Email</p>
                    <p className="text-neutral-900 break-all">{user.email}</p>
                  </div>
                  {user.phone && (
                    <div>
                      <p className="text-neutral-600 mb-1">Telefon</p>
                      <p className="text-neutral-900">{user.phone}</p>
                    </div>
                  )}
                </div>
                <Button size="sm" variant="ghost" className="w-full mt-4" onClick={() => setShowEditModal(true)} leftIcon={<Pencil size={14} />}>
                  Edit Profil
                </Button>
              </Card>

              {/* <Card variant="gradient">
                <h3 className="text-xl font-display font-bold text-white mb-4">Bantu OKU Sekarang</h3>
                <div className="space-y-3">
                  <Button size="lg" variant="primary" className="w-full bg-white text-primary-600 hover:bg-neutral-100" leftIcon={<HeartHandshake size={20} />}>
                    Sumbang Sekarang
                  </Button>
                  <Button size="lg" variant="outline" className="w-full border-white text-white hover:bg-white/10" leftIcon={<Package size={20} />}>
                    Sumbang Barang
                  </Button>
                </div>
              </Card> */}

              {recommended.length > 0 && (
                <div>
                  <h3 className="text-xl font-display font-bold text-neutral-900 mb-4">Kempen yang Disarankan</h3>
                  <div className="space-y-4">
                    {recommended.map((campaign) => (
                      <motion.div key={campaign.id} variants={itemVariants}>
                        <Card interactive>
                          <div className="mb-3">
                            {campaign.mainImage && (
                              <img src={campaign.mainImage} alt={campaign.title} className="w-full h-32 rounded-lg object-cover mb-3" />
                            )}
                            <Badge variant="warning" size="sm" className="mb-2">{campaign.category}</Badge>
                            <h4 className="font-semibold text-neutral-900 line-clamp-2 mb-2">{campaign.title}</h4>
                          </div>
                          <ProgressBar value={campaign.currentAmount} max={campaign.targetAmount} showPercentage className="mb-3" />
                          <div className="flex items-center justify-between text-sm text-neutral-600 mb-3">
                            <span>RM {(campaign.currentAmount / 1000).toFixed(0)}K / RM {(campaign.targetAmount / 1000).toFixed(0)}K</span>
                            <span className="flex items-center gap-1"><HeartHandshake size={14} className="text-primary-500" />{campaign.donorCount}</span>
                          </div>
                          <Button size="sm" variant="primary" className="w-full" onClick={() => navigate(`/campaigns/${campaign.id}`)}>Lihat</Button>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </div>

      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
      />

      <AnimatePresence>
        {receipt && <ReceiptModal donation={receipt} onClose={() => setReceipt(null)} />}
      </AnimatePresence>
    </div>
  );
};
