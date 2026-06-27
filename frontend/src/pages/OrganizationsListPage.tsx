import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, LayoutGrid, List, SlidersHorizontal, Building2,
  Users, TrendingUp, ChevronLeft, ChevronRight, CheckCircle2, Clock, XCircle,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { organizations as orgApi } from '../services/api';
import { Organization } from '../types';

type OrgStatus = 'APPROVED' | 'PENDING' | 'REJECTED';
type OrgType = 'Yayasan' | 'Persatuan' | 'Pertubuhan' | 'Syarikat' | 'Koperasi';

interface Org {
  id: string; nama: string; jenis: string; status: OrgStatus;
  visi: string; bilKempen: number; jumlahDana: number;
  bilanganAhli: number; tahunDitubuhkan: number; logo: string | null;
}

function mapOrg(o: Organization): Org {
  return {
    id: o.id, nama: o.name, jenis: o.type || 'Pertubuhan',
    status: o.status as OrgStatus, visi: o.vision,
    bilKempen: 0, jumlahDana: 0,
    bilanganAhli: o.memberCount, tahunDitubuhkan: o.yearEstablished,
    logo: o.logo ?? null,
  };
}

const ORG_TYPES: OrgType[] = ['Yayasan', 'Persatuan', 'Pertubuhan', 'Syarikat', 'Koperasi'];
const SORT_OPTIONS = [
  { value: 'nama-asc', label: 'Nama (A–Z)' }, { value: 'nama-desc', label: 'Nama (Z–A)' },
  { value: 'tahun-asc', label: 'Tertua' },    { value: 'tahun-desc', label: 'Terbaharu' },
];
const PAGE_SIZE = 6;

const statusConfig: Record<OrgStatus, { label: string; variant: 'success' | 'warning' | 'error'; icon: React.ReactNode }> = {
  APPROVED: { label: 'Diluluskan',    variant: 'success', icon: <CheckCircle2 size={12} /> },
  PENDING:  { label: 'Dalam Semakan', variant: 'warning', icon: <Clock size={12} /> },
  REJECTED: { label: 'Ditolak',       variant: 'error',   icon: <XCircle size={12} /> },
};

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};
const filterPanelVariants = {
  hidden:  { opacity: 0, height: 0, marginBottom: 0 },
  visible: { opacity: 1, height: 'auto', marginBottom: 24, transition: { duration: 0.3 } },
};

const fmt = (n: number) =>
  n >= 1000000 ? `RM ${(n / 1000000).toFixed(1)}j` : n >= 1000 ? `RM ${(n / 1000).toFixed(0)}k` : `RM ${n}`;

export const OrganizationsListPage = () => {
  const navigate = useNavigate();
  const [orgList, setOrgList] = useState<Org[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [sort, setSort]   = useState('nama-asc');
  const [view, setView]   = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<OrgType[]>([]);
  const [page, setPage]   = useState(1);

  useEffect(() => {
    orgApi.list()
      .then(orgs => setOrgList(orgs.map(mapOrg)))
      .catch(() => setOrgList([]))
      .finally(() => setIsLoading(false));
  }, []);

  const toggleType = (t: OrgType) =>
    setSelectedTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const filtered = useMemo(() => {
    let list = orgList.filter(o => {
      if (query && !o.nama.toLowerCase().includes(query.toLowerCase())) return false;
      if (selectedTypes.length && !selectedTypes.includes(o.jenis as OrgType)) return false;
      return true;
    });
    switch (sort) {
      case 'nama-asc':   list = list.sort((a, b) => a.nama.localeCompare(b.nama)); break;
      case 'nama-desc':  list = list.sort((a, b) => b.nama.localeCompare(a.nama)); break;
      case 'tahun-asc':  list = list.sort((a, b) => a.tahunDitubuhkan - b.tahunDitubuhkan); break;
      case 'tahun-desc': list = list.sort((a, b) => b.tahunDitubuhkan - a.tahunDitubuhkan); break;
    }
    return list;
  }, [orgList, query, sort, selectedTypes]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeFilterCount = selectedTypes.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <div className="container-custom py-12 lg:py-16">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-10">
          <h1 className="text-4xl font-display font-bold text-neutral-900 mb-2">Senarai Organisasi</h1>
          <p className="text-neutral-500">
            Terokai {orgList.length} organisasi yang telah diluluskan dan aktif dalam platform SPOKU.
          </p>
        </motion.div>

        {/* Search & Controls */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text" placeholder="Cari nama organisasi..."
              value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent"
            />
            {query && (
              <button onClick={() => { setQuery(''); setPage(1); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={e => { setSort(e.target.value); setPage(1); }}
            className="px-3 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          <Button
            variant={showFilters ? 'primary' : 'outline'}
            size="sm" leftIcon={<SlidersHorizontal size={15} />}
            onClick={() => setShowFilters(f => !f)}
          >
            Tapis
            {activeFilterCount > 0 && (
              <span className="ml-1.5 bg-white text-primary-600 text-xs font-bold px-1.5 py-0.5 rounded-full leading-none">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <div className="flex border border-neutral-200 rounded-xl overflow-hidden bg-white">
            <button
              onClick={() => setView('grid')}
              className={`px-3 py-2.5 transition-colors ${view === 'grid' ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50'}`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-2.5 transition-colors ${view === 'list' ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50'}`}
            >
              <List size={16} />
            </button>
          </div>
        </motion.div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div variants={filterPanelVariants} initial="hidden" animate="visible" exit="hidden" className="overflow-hidden">
              <Card>
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Jenis Organisasi</p>
                  <div className="flex flex-wrap gap-2">
                    {ORG_TYPES.map(t => (
                      <button
                        key={t}
                        onClick={() => { toggleType(t); setPage(1); }}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                          selectedTypes.includes(t)
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                {activeFilterCount > 0 && (
                  <div className="mt-4 pt-4 border-t border-neutral-100 flex justify-end">
                    <Button variant="ghost" size="sm" onClick={() => { setSelectedTypes([]); setPage(1); }}>
                      Kosongkan Semua Tapisan
                    </Button>
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-sm text-neutral-500 mb-5">
          Menunjukkan <span className="font-semibold text-neutral-700">{filtered.length}</span> organisasi
        </p>

        {isLoading && <div className="text-center py-16 text-neutral-500">Memuatkan organisasi...</div>}

        {!isLoading && paginated.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 text-center">
            <Building2 size={48} className="text-neutral-300 mb-4" />
            <p className="text-neutral-500 text-lg font-medium">Tiada organisasi dijumpai</p>
            <p className="text-neutral-400 text-sm mt-1">Cuba ubah kata kunci atau tapisan anda</p>
          </motion.div>
        )}

        {!isLoading && paginated.length > 0 && view === 'grid' && (
          <motion.div key="grid" variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginated.map(org => (
              <motion.div key={org.id} variants={itemVariants}><OrgCard org={org} onClick={() => navigate(`/organizations/${org.id}`)} /></motion.div>
            ))}
          </motion.div>
        )}

        {!isLoading && paginated.length > 0 && view === 'list' && (
          <motion.div key="list" variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
            {paginated.map(org => (
              <motion.div key={org.id} variants={itemVariants}><OrgListRow org={org} onClick={() => navigate(`/organizations/${org.id}`)} /></motion.div>
            ))}
          </motion.div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-2 rounded-xl border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button key={n} onClick={() => setPage(n)}
                className={`w-9 h-9 rounded-xl text-sm font-medium border transition-colors ${n === page ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'}`}>
                {n}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="p-2 rounded-xl border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const OrgCard = ({ org, onClick }: { org: Org; onClick: () => void }) => {
  const s = statusConfig[org.status];
  return (
    <Card interactive onClick={onClick} className="flex flex-col h-full hover:shadow-md transition-shadow group">
      <div className="w-full h-32 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
        {org.logo ? (
          <img src={org.logo} alt={org.nama} className="w-full h-full object-cover" />
        ) : (
          <Building2 size={40} className="text-neutral-300 group-hover:text-neutral-400 transition-colors" />
        )}
      </div>
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <Badge variant={s.variant} size="sm"><span className="flex items-center gap-1">{s.icon}{s.label}</span></Badge>
        <span className="text-xs text-neutral-400 font-medium">{org.jenis}</span>
      </div>
      <h3 className="font-display font-bold text-neutral-900 text-base leading-snug mb-1 line-clamp-2 group-hover:text-primary-600 transition-colors">
        {org.nama}
      </h3>
      <p className="text-xs text-neutral-500 line-clamp-2 mb-4 flex-1">{org.visi}</p>
      <div className="grid grid-cols-2 gap-2 text-center pt-3 border-t border-neutral-100">
        <div>
          <p className="text-sm font-bold text-secondary-600">{fmt(org.jumlahDana)}</p>
          <p className="text-xs text-neutral-400">Terkumpul</p>
        </div>
        <div>
          <p className="text-sm font-bold text-neutral-700">{org.bilanganAhli}</p>
          <p className="text-xs text-neutral-400">Ahli</p>
        </div>
      </div>
    </Card>
  );
};

const OrgListRow = ({ org, onClick }: { org: Org; onClick: () => void }) => {
  const s = statusConfig[org.status];
  return (
    <Card interactive onClick={onClick} className="hover:shadow-md transition-shadow group">
      <div className="flex items-center gap-5">
        <div className="w-16 h-16 flex-shrink-0 rounded-xl bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center overflow-hidden">
          {org.logo ? (
            <img src={org.logo} alt={org.nama} className="w-full h-full object-cover" />
          ) : (
            <Building2 size={24} className="text-neutral-300" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <h3 className="font-display font-bold text-neutral-900 text-base group-hover:text-primary-600 transition-colors line-clamp-1">{org.nama}</h3>
            <Badge variant={s.variant} size="sm"><span className="flex items-center gap-1">{s.icon}{s.label}</span></Badge>
          </div>
          <p className="text-xs text-neutral-400 mb-1">{org.jenis} · Ditubuhkan {org.tahunDitubuhkan}</p>
          <p className="text-sm text-neutral-500 line-clamp-1">{org.visi}</p>
        </div>
        <div className="hidden sm:flex items-center gap-6 flex-shrink-0 text-center">
          <div>
            <div className="flex items-center gap-1 text-secondary-500 justify-center">
              <p className="text-sm font-bold text-secondary-600">{fmt(org.jumlahDana)}</p>
            </div>
            <p className="text-xs text-neutral-400">Dana</p>
          </div>
          <div>
            <div className="flex items-center gap-1 text-neutral-500 justify-center">
              <Users size={13} />
              <p className="text-sm font-bold text-neutral-700">{org.bilanganAhli}</p>
            </div>
            <p className="text-xs text-neutral-400">Ahli</p>
          </div>
        </div>
      </div>
    </Card>
  );
};
