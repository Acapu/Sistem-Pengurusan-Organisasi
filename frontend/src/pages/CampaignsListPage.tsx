import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Grid3X3,
  List,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Clock,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Input } from '../components/Input';
import { ProgressBar } from '../components/ProgressBar';
import { Campaign, CampaignCategory } from '../types';
import { campaigns as campaignApi, organizations as orgApi } from '../services/api';

const categoryLabels: Record<CampaignCategory, string> = {
  PENDIDIKAN: 'Pendidikan',
  KESIHATAN: 'Kesihatan',
  BENCANA: 'Bencana',
  KECEMASAN: 'Kecemasan',
  INFRASTRUKTUR: 'Infrastruktur',
  LATIHAN: 'Latihan',
  LAIN_LAIN: 'Lain-lain',
};

type SortOption = 'newest' | 'ending_soon' | 'most_popular' | 'highest_progress';
type ViewMode = 'grid' | 'list';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export const CampaignsListPage = () => {
  const navigate = useNavigate();

  const [campaignList, setCampaignList] = useState<Campaign[]>([]);
  const [orgList, setOrgList] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<CampaignCategory[]>([]);
  const [selectedOrganizations, setSelectedOrganizations] = useState<string[]>([]);
  const [targetRange, setTargetRange] = useState<[number, number]>([0, 1000000]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'ending_soon'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const searchDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    orgApi.list().then(orgs => setOrgList(orgs.map(o => ({ id: o.id, name: o.name }))));
  }, []);

  useEffect(() => {
    if (searchDebounce.current) clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(() => fetchCampaigns(), searchQuery ? 400 : 0);
    return () => { if (searchDebounce.current) clearTimeout(searchDebounce.current); };
  }, [searchQuery, selectedCategories, selectedOrganizations, targetRange, statusFilter, sortBy, currentPage]);

  async function fetchCampaigns() {
    setIsLoading(true);
    try {
      const result = await campaignApi.list({
        search: searchQuery || undefined,
        category: selectedCategories.length > 0 ? selectedCategories.join(',') : undefined,
        organizationId: selectedOrganizations.length === 1 ? selectedOrganizations[0] : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        targetMax: targetRange[1] < 1000000 ? targetRange[1] : undefined,
        sortBy: sortBy !== 'newest' ? sortBy : undefined,
        page: currentPage,
        limit: 6,
      });
      setCampaignList(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch {
      setCampaignList([]);
    } finally {
      setIsLoading(false);
    }
  }

  const getDaysLeft = (endDate: Date) => {
    const diff = Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000);
    return diff;
  };

  const toggleCategory = (category: CampaignCategory) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
    setCurrentPage(1);
  };

  const toggleOrganization = (orgId: string) => {
    setSelectedOrganizations(prev =>
      prev.includes(orgId) ? prev.filter(o => o !== orgId) : [...prev, orgId]
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedOrganizations([]);
    setTargetRange([0, 1000000]);
    setStatusFilter('all');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategories.length > 0 ||
    selectedOrganizations.length > 0 ||
    statusFilter !== 'all' ||
    targetRange[1] < 1000000;

  return (
    <div className="min-h-screen bg-neutral-50 pt-20 pb-12">
      <div className="container-custom">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl text-neutral-900 mb-4">Program Bantuan OKU</h1>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Cari dan sokong program-program yang membantu golongan OKU di seluruh Malaysia
          </p>
        </motion.div>

        {/* Search and Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Cari program OKU..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                leftIcon={<Search size={20} />}
                rightIcon={searchQuery && (
                  <button onClick={() => setSearchQuery('')}><X size={16} /></button>
                )}
              />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value as SortOption); setCurrentPage(1); }}
                className="input pr-10 appearance-none cursor-pointer min-w-[200px]"
              >
                <option value="newest">Terbaru</option>
                <option value="ending_soon">Hampir Tamat</option>
                <option value="most_popular">Paling Popular</option>
                <option value="highest_progress">Kemajuan Tertinggi</option>
              </select>
              <ChevronDown size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
            </div>

            <div className="flex bg-white rounded-xl border border-neutral-200 p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-neutral-400 hover:text-neutral-600'}`}
              >
                <Grid3X3 size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-neutral-400 hover:text-neutral-600'}`}
              >
                <List size={20} />
              </button>
            </div>

            <Button
              variant={showFilters ? 'primary' : 'outline'}
              leftIcon={<SlidersHorizontal size={20} />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Tapis
              {hasActiveFilters && (
                <span className="ml-2 w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                  {selectedCategories.length + selectedOrganizations.length + (statusFilter !== 'all' ? 1 : 0)}
                </span>
              )}
            </Button>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <Card className="mb-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
                      <Filter size={20} />
                      Tapis Program
                    </h3>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>Padam Semua</Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Category Filter */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-3">Kategori</label>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(categoryLabels).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => toggleCategory(key as CampaignCategory)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                              selectedCategories.includes(key as CampaignCategory)
                                ? 'bg-primary-500 text-white'
                                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Organization Filter */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-3">Organisasi</label>
                      <div className="space-y-2">
                        {orgList.map((org) => (
                          <label key={org.id} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedOrganizations.includes(org.id)}
                              onChange={() => toggleOrganization(org.id)}
                              className="w-4 h-4 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                            />
                            <span className="text-sm text-neutral-700">{org.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Target Amount Range */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-3">Sasaran Dana</label>
                      <div className="space-y-3">
                        <input
                          type="range" min="0" max="1000000" step="50000"
                          value={targetRange[1]}
                          onChange={(e) => { setTargetRange([0, parseInt(e.target.value)]); setCurrentPage(1); }}
                          className="w-full accent-primary-500"
                        />
                        <div className="flex justify-between text-sm text-neutral-600">
                          <span>RM 0</span>
                          <span>RM {(targetRange[1] / 1000).toFixed(0)}K</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-3">Status</label>
                      <div className="space-y-2">
                        {[
                          { value: 'all', label: 'Semua' },
                          { value: 'active', label: 'Aktif' },
                          { value: 'ending_soon', label: 'Hampir Tamat (30 hari)' },
                        ].map((option) => (
                          <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio" name="status"
                              checked={statusFilter === option.value}
                              onChange={() => { setStatusFilter(option.value as typeof statusFilter); setCurrentPage(1); }}
                              className="w-4 h-4 border-neutral-300 text-primary-500 focus:ring-primary-500"
                            />
                            <span className="text-sm text-neutral-700">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Info */}
          <div className="flex items-center justify-between">
            <p className="text-neutral-600">
              Menunjukkan <span className="font-semibold">{total}</span> program
            </p>
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((cat) => (
                  <Badge key={cat} variant="info" size="sm" className="flex items-center gap-1">
                    {categoryLabels[cat]}
                    <button onClick={() => toggleCategory(cat)}><X size={14} /></button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Loading */}
        {isLoading && (
          <div className="text-center py-16 text-neutral-500">Memuatkan kempen...</div>
        )}

        {/* Campaigns Grid/List */}
        {!isLoading && campaignList.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}
          >
            {campaignList.map((campaign) => {
              const daysLeft = getDaysLeft(campaign.endDate);
              const orgName = campaign.organization?.name;

              return viewMode === 'grid' ? (
                <motion.div key={campaign.id} variants={itemVariants}>
                  <Card
                    interactive
                    className="h-full overflow-hidden flex flex-col hover:shadow-hard"
                    onClick={() => navigate(`/campaigns/${campaign.id}`)}
                  >
                    <div className="relative h-48 overflow-hidden rounded-xl mb-4">
                      {campaign.mainImage ? (
                        <img src={campaign.mainImage} alt={campaign.title} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
                      ) : (
                        <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-400">Tiada Gambar</div>
                      )}
                      <Badge variant="warning" size="sm" className="absolute top-3 left-3">
                        {categoryLabels[campaign.category]}
                      </Badge>
                      {daysLeft <= 30 && daysLeft > 0 && (
                        <Badge variant="danger" size="sm" className="absolute top-3 right-3">
                          {daysLeft} hari lagi
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col">
                      <p className="text-xs text-neutral-500 mb-1">{orgName}</p>
                      <h4 className="text-lg font-semibold text-neutral-900 mb-2 line-clamp-2">{campaign.title}</h4>
                      <p className="text-sm text-neutral-600 mb-4 line-clamp-2">{campaign.description}</p>
                      <div className="mt-auto">
                        <ProgressBar value={campaign.currentAmount} max={campaign.targetAmount} showPercentage className="mb-3" />
                        <div className="flex items-center justify-between text-sm text-neutral-600">
                          <span className="font-medium">RM {(campaign.currentAmount / 1000).toFixed(0)}K</span>
                          <span className="flex items-center gap-1">
                            <Heart size={14} className="text-primary-500" />
                            {campaign.donorCount} penyokong
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ) : (
                <motion.div key={campaign.id} variants={itemVariants}>
                  <Card
                    interactive
                    className="flex flex-col md:flex-row gap-6 hover:shadow-hard"
                    onClick={() => navigate(`/campaigns/${campaign.id}`)}
                  >
                    <div className="relative w-full md:w-64 h-48 md:h-40 flex-shrink-0 overflow-hidden rounded-xl">
                      {campaign.mainImage ? (
                        <img src={campaign.mainImage} alt={campaign.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-400">Tiada Gambar</div>
                      )}
                      <Badge variant="warning" size="sm" className="absolute top-3 left-3">
                        {categoryLabels[campaign.category]}
                      </Badge>
                    </div>

                    <div className="flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <p className="text-xs text-neutral-500 mb-1">{orgName}</p>
                          <h4 className="text-xl font-semibold text-neutral-900">{campaign.title}</h4>
                        </div>
                        {daysLeft <= 30 && daysLeft > 0 && (
                          <Badge variant="danger" size="sm" className="flex items-center gap-1">
                            <Clock size={12} />
                            {daysLeft} hari lagi
                          </Badge>
                        )}
                      </div>
                      <p className="text-neutral-600 mb-4 line-clamp-2">{campaign.description}</p>
                      <div className="mt-auto">
                        <ProgressBar value={campaign.currentAmount} max={campaign.targetAmount} showPercentage className="mb-3" />
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-neutral-600">
                            <span className="font-semibold text-primary-600">RM {(campaign.currentAmount / 1000).toFixed(0)}K</span>
                            <span>daripada RM {(campaign.targetAmount / 1000).toFixed(0)}K</span>
                          </div>
                          <span className="flex items-center gap-1 text-sm text-neutral-600">
                            <Heart size={14} className="text-primary-500" />
                            {campaign.donorCount} penyokong
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Empty State */}
        {!isLoading && campaignList.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="w-24 h-24 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search size={40} className="text-neutral-400" />
            </div>
            <h3 className="text-xl font-semibold text-neutral-900 mb-2">Tiada program dijumpai</h3>
            <p className="text-neutral-600 mb-6">Cuba ubah kriteria carian atau tapis anda</p>
            <Button variant="outline" onClick={clearFilters}>Padam Semua Tapis</Button>
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-2 mt-12"
          >
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
              <ChevronLeft size={18} />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button key={page} variant={currentPage === page ? 'primary' : 'ghost'} size="sm" onClick={() => setCurrentPage(page)} className="w-10">
                {page}
              </Button>
            ))}
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
              <ChevronRight size={18} />
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
