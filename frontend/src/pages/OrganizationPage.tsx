import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2, Mail, Phone, MapPin, Globe, ArrowLeft, Heart,
  CheckCircle2, Clock, XCircle, AlertCircle, Users, Calendar, Megaphone,
} from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { Organization, Campaign, CampaignCategory, OrganizationStatus } from '../types';
import { organizations as orgApi } from '../services/api';

const categoryLabels: Record<CampaignCategory, string> = {
  PENDIDIKAN: 'Pendidikan',
  KESIHATAN: 'Kesihatan',
  BENCANA: 'Bencana',
  KECEMASAN: 'Kecemasan',
  INFRASTRUKTUR: 'Infrastruktur',
  LATIHAN: 'Latihan',
  LAIN_LAIN: 'Lain-lain',
};

const statusConfig: Record<OrganizationStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info'; icon: React.ReactNode }> = {
  APPROVED:           { label: 'Diluluskan',         variant: 'success', icon: <CheckCircle2 size={14} /> },
  PENDING:            { label: 'Dalam Semakan',       variant: 'warning', icon: <Clock size={14} /> },
  REJECTED:           { label: 'Ditolak',             variant: 'danger',  icon: <XCircle size={14} /> },
  MORE_INFO_REQUIRED: { label: 'Maklumat Diperlukan', variant: 'info',    icon: <AlertCircle size={14} /> },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export const OrganizationPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [campaignList, setCampaignList] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    Promise.all([orgApi.get(id), orgApi.getCampaigns(id)])
      .then(([org, campaignsList]) => {
        setOrganization(org);
        setCampaignList(campaignsList);
      })
      .catch(() => setError('Gagal memuatkan maklumat organisasi.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-neutral-500">Memuatkan...</div>;
  }

  if (error || !organization) {
    return <div className="min-h-screen flex items-center justify-center text-red-500">{error || 'Organisasi tidak dijumpai'}</div>;
  }

  const status = statusConfig[organization.status];
  const totalRaised = campaignList.reduce((sum, c) => sum + c.currentAmount, 0);
  const activeCampaigns = campaignList.filter(c => c.status === 'ACTIVE').length;

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="container-custom py-12 lg:py-16">
        <motion.button
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
          onClick={() => navigate('/organizations')}
          className="flex items-center gap-2 mb-8 px-4 py-2 rounded-xl bg-white hover:bg-neutral-100 text-neutral-700 text-sm font-medium shadow-soft transition-colors"
        >
          <ArrowLeft size={16} />
          Kembali ke Direktori Organisasi
        </motion.button>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
            <Card>
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {organization.logo ? (
                    <img src={organization.logo} alt={organization.name} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 size={36} className="text-neutral-300" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant={status.variant} size="sm"><span className="flex items-center gap-1">{status.icon}{status.label}</span></Badge>
                    {organization.type && <span className="text-xs text-neutral-400 font-medium">{organization.type}</span>}
                  </div>
                  <h1 className="text-3xl md:text-4xl font-display font-bold text-neutral-900 mb-1">{organization.name}</h1>
                  {organization.address && (
                    <p className="flex items-center gap-1.5 text-sm text-neutral-500">
                      <MapPin size={14} /> {organization.address}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {organization.vision && (
              <Card>
                <h3 className="text-lg font-display font-bold text-neutral-900 mb-2">Visi</h3>
                <p className="text-neutral-600 leading-relaxed">{organization.vision}</p>
              </Card>
            )}

            {organization.mission && (
              <Card>
                <h3 className="text-lg font-display font-bold text-neutral-900 mb-2">Misi</h3>
                <p className="text-neutral-600 leading-relaxed">{organization.mission}</p>
              </Card>
            )}

            <div>
              <h3 className="text-2xl font-display font-bold text-neutral-900 mb-4">Kempen Organisasi Ini</h3>
              {campaignList.length === 0 ? (
                <Card className="text-center py-10 text-neutral-500">
                  <Megaphone size={32} className="mx-auto mb-3 text-neutral-300" />
                  Tiada kempen untuk dipaparkan buat masa ini.
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {campaignList.map((campaign) => (
                    <motion.div key={campaign.id} variants={itemVariants}>
                      <Card
                        interactive
                        className="h-full overflow-hidden flex flex-col"
                        onClick={() => navigate(`/campaigns/${campaign.id}`)}
                      >
                        <div className="relative h-36 overflow-hidden rounded-xl mb-3">
                          {campaign.mainImage ? (
                            <img src={campaign.mainImage} alt={campaign.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-400 text-sm">Tiada Gambar</div>
                          )}
                          <Badge variant="warning" size="sm" className="absolute top-2 left-2">
                            {categoryLabels[campaign.category]}
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-neutral-900 mb-2 line-clamp-2">{campaign.title}</h4>
                        <div className="mt-auto">
                          <ProgressBar value={campaign.currentAmount} max={campaign.targetAmount} showPercentage className="mb-2" />
                          <div className="flex items-center justify-between text-xs text-neutral-600">
                            <span className="font-medium">RM {campaign.currentAmount.toLocaleString()}</span>
                            <span className="flex items-center gap-1">
                              <Heart size={12} className="text-primary-500" />
                              {campaign.donorCount} penyokong
                            </span>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div variants={itemVariants} className="space-y-6">
            <Card className="space-y-4">
              <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide">Statistik</h3>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary-600">{activeCampaigns}</p>
                  <p className="text-xs text-neutral-500 mt-1">Kempen Aktif</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-secondary-600">RM {totalRaised.toLocaleString()}</p>
                  <p className="text-xs text-neutral-500 mt-1">Jumlah Terkumpul</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-neutral-700 flex items-center justify-center gap-1">
                    <Users size={18} className="text-neutral-400" /> {organization.memberCount}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">Bilangan Ahli</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-neutral-700 flex items-center justify-center gap-1">
                    <Calendar size={18} className="text-neutral-400" /> {organization.yearEstablished}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">Ditubuhkan</p>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide">Maklumat Hubungan</h3>
              {organization.email && (
                <a href={`mailto:${organization.email}`} className="flex items-center gap-3 text-sm text-neutral-700 hover:text-primary-600 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center flex-shrink-0"><Mail size={16} /></span>
                  {organization.email}
                </a>
              )}
              {organization.phone && (
                <a href={`tel:${organization.phone}`} className="flex items-center gap-3 text-sm text-neutral-700 hover:text-primary-600 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center flex-shrink-0"><Phone size={16} /></span>
                  {organization.phone}
                </a>
              )}
              {organization.website && (
                <a href={organization.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-neutral-700 hover:text-primary-600 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center flex-shrink-0"><Globe size={16} /></span>
                  <span className="truncate">{organization.website}</span>
                </a>
              )}
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
