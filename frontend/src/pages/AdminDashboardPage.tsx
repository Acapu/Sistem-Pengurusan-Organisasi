import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Building2, TrendingUp, ShieldCheck, Search, ChevronLeft, ChevronRight,
  CheckCircle, AlertCircle, Trash2, ToggleLeft, ToggleRight, Settings,
  Bell, Mail, HardDrive, Save, FileText, ExternalLink, ArrowLeft,
} from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { useAuthStore } from '../store/authStore';
import { admin as adminApi, organizations as orgApi } from '../services/api';
import { toast } from '../store/toastStore';
import type { AdminStats, AdminUser, Organization, OrganizationStatus, AuditLog, AuditTindakan, AuditModul } from '../types';

// ── Animation variants ────────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

// ── Helper components ─────────────────────────────────────────────────────────

const OrgStatusBadge = ({ status }: { status: OrganizationStatus }) => {
  const map: Record<OrganizationStatus, { label: string; variant: 'warning' | 'success' | 'danger' | 'info' | 'default' }> = {
    PENDING:              { label: 'Menunggu',           variant: 'warning' },
    APPROVED:             { label: 'Diluluskan',         variant: 'success' },
    REJECTED:             { label: 'Ditolak',            variant: 'danger'  },
    MORE_INFO_REQUIRED:   { label: 'Perlukan Maklumat',  variant: 'info'    },
  };
  const { label, variant } = map[status] ?? { label: status, variant: 'default' };
  return <Badge variant={variant} size="sm">{label}</Badge>;
};

const RoleBadge = ({ role }: { role: string }) => {
  if (role === 'ADMIN')      return <Badge variant="danger"  size="sm">Admin</Badge>;
  if (role === 'ORG_MANAGER') return <Badge variant="info"   size="sm">Pengurus Org</Badge>;
  return <Badge size="sm">Pengguna Awam</Badge>;
};

// ── Confirm Modal ─────────────────────────────────────────────────────────────

interface ConfirmModalProps {
  title: string;
  message: string;
  hasReason?: boolean;
  reasonLabel?: string;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
}

const ConfirmModal = ({ title, message, hasReason, reasonLabel, confirmLabel = 'Sahkan', confirmVariant = 'primary', onConfirm, onCancel }: ConfirmModalProps) => {
  const [reason, setReason] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md"
      >
        <h3 className="text-lg font-display font-bold text-neutral-900 mb-2">{title}</h3>
        <p className="text-sm text-neutral-600 mb-4">{message}</p>
        {hasReason && (
          <textarea
            value={reason} onChange={e => setReason(e.target.value)}
            placeholder={reasonLabel ?? 'Nyatakan sebab...'}
            rows={3}
            className="w-full border border-neutral-200 rounded-xl px-3 py-2 text-sm mb-4 resize-none focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        )}
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" size="sm" onClick={onCancel}>Batal</Button>
          <Button variant={confirmVariant} size="sm" onClick={() => onConfirm(reason || undefined)}>
            {confirmLabel}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Tab 1: Gambaran Keseluruhan ───────────────────────────────────────────────

const OverviewTab = ({ stats, onTabChange }: { stats: AdminStats | null; onTabChange: (t: Tab) => void }) => {
  const cards = [
    { label: 'Jumlah Pengguna', value: stats?.totalUsers ?? '—', sub: `${stats?.activeUsers ?? 0} aktif`, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Org. Menunggu Kelulusan', value: stats?.pendingOrgs ?? '—', sub: 'perlu tindakan segera', icon: AlertCircle, color: 'bg-yellow-100 text-yellow-600', action: () => onTabChange('organizations') },
    { label: 'Kempen Aktif', value: stats?.activeCampaigns ?? '—', sub: `daripada ${stats?.totalCampaigns ?? 0} keseluruhan`, icon: TrendingUp, color: 'bg-green-100 text-green-600' },
    { label: 'Transaksi Hari Ini', value: stats?.todayDonations ?? '—', sub: 'sumbangan tunai', icon: ShieldCheck, color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <Card key={c.label} interactive={!!c.action} onClick={c.action} className={c.action ? 'cursor-pointer' : ''}>
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
                <c.icon size={20} />
              </div>
            </div>
            <p className="text-3xl font-display font-bold text-neutral-900">{c.value}</p>
            <p className="text-sm text-neutral-500 mt-1">{c.label}</p>
            <p className="text-xs text-neutral-400 mt-0.5">{c.sub}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={fadeUp}>
        <Card>
          <h3 className="text-base font-display font-bold text-neutral-900 mb-4">Tindakan Pantas</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" leftIcon={<Building2 size={16} />} onClick={() => onTabChange('organizations')}>
              Semak Permohonan Organisasi
              {(stats?.pendingOrgs ?? 0) > 0 && (
                <span className="ml-2 bg-yellow-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {stats!.pendingOrgs}
                </span>
              )}
            </Button>
            <Button variant="outline" size="sm" leftIcon={<Users size={16} />} onClick={() => onTabChange('users')}>
              Urus Akaun Pengguna
            </Button>
            <Button variant="outline" size="sm" leftIcon={<Settings size={16} />} onClick={() => onTabChange('settings')}>
              Tetapan Sistem
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

// ── Tab 2: Urus Pengguna ──────────────────────────────────────────────────────

const UsersTab = () => {
  const currentUser = useAuthStore(s => s.user);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modal, setModal] = useState<{ type: 'delete'; user: AdminUser } | null>(null);

  const load = useCallback(async (p = page) => {
    setIsLoading(true);
    try {
      const res = await adminApi.listUsers({ search, role: roleFilter, status: statusFilter, page: p });
      setUsers(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch {
      toast.error('Gagal memuatkan pengguna', 'Sila cuba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, [search, roleFilter, statusFilter, page]);

  useEffect(() => { setPage(1); }, [search, roleFilter, statusFilter]);
  useEffect(() => { load(page); }, [page, search, roleFilter, statusFilter]);

  const toggleStatus = async (u: AdminUser) => {
    try {
      await adminApi.updateUserStatus(u.id, !u.isActive);
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: !u.isActive } : x));
      toast.success(
        `Akaun ${!u.isActive ? 'diaktifkan' : 'dinyahaktifkan'}`,
        `${u.name} berjaya ${!u.isActive ? 'diaktifkan' : 'dinyahaktifkan'}.`
      );
    } catch {
      toast.error('Gagal mengubah status', 'Ralat berlaku. Sila cuba lagi.');
    }
  };

  const handleDelete = async () => {
    if (!modal) return;
    try {
      await adminApi.deleteUser(modal.user.id);
      setUsers(prev => prev.filter(x => x.id !== modal.user.id));
      setTotal(t => t - 1);
      toast.success('Akaun dipadam', `Akaun ${modal.user.name} berjaya dipadam.`);
    } catch {
      toast.error('Gagal memadam akaun', 'Ralat berlaku. Sila cuba lagi.');
    } finally {
      setModal(null);
    }
  };

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-5">
      {/* Filters */}
      <motion.div variants={fadeUp}>
        <Card className="!p-4">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px] border border-neutral-200 rounded-xl px-3 py-2">
              <Search size={16} className="text-neutral-400 shrink-0" />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Cari nama atau emel..."
                className="flex-1 text-sm bg-transparent outline-none"
              />
            </div>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-2 text-sm bg-white">
              <option value="">Semua Peranan</option>
              <option value="PUBLIC">Pengguna Awam</option>
              <option value="ORG_MANAGER">Pengurus Org</option>
              <option value="ADMIN">Admin</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-2 text-sm bg-white">
              <option value="">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak Aktif</option>
            </select>
          </div>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div variants={fadeUp}>
        <Card className="!p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-neutral-900">Senarai Pengguna</h3>
            <span className="text-sm text-neutral-500">{total} pengguna</span>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-neutral-500 text-sm">Memuatkan...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-neutral-500 text-sm">Tiada pengguna ditemui.</div>
          ) : (
            <>
              {/* Desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-100">
                      <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide px-6 py-3">Nama</th>
                      <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide px-4 py-3">Emel</th>
                      <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide px-4 py-3">Peranan</th>
                      <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide px-4 py-3">Status</th>
                      <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide px-4 py-3">Tarikh Daftar</th>
                      <th className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-wide px-4 py-3">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-neutral-50 transition-colors">
                        <td className="px-6 py-3.5 font-medium text-neutral-900">{u.name}</td>
                        <td className="px-4 py-3.5 text-neutral-600">{u.email}</td>
                        <td className="px-4 py-3.5"><RoleBadge role={u.role} /></td>
                        <td className="px-4 py-3.5">
                          <Badge variant={u.isActive ? 'success' : 'default'} size="sm">
                            {u.isActive ? 'Aktif' : 'Tidak Aktif'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-neutral-500 text-xs">{new Date(u.createdAt).toLocaleDateString('ms-MY')}</td>
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {u.id !== currentUser?.id && (
                              <>
                                <button
                                  title={u.isActive ? 'Nyahaktifkan' : 'Aktifkan'}
                                  onClick={() => toggleStatus(u)}
                                  className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors text-neutral-600"
                                >
                                  {u.isActive ? <ToggleRight size={18} className="text-green-600" /> : <ToggleLeft size={18} />}
                                </button>
                                <button
                                  title="Padam akaun"
                                  onClick={() => setModal({ type: 'delete', user: u })}
                                  className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-red-500"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile */}
              <div className="md:hidden divide-y divide-neutral-100">
                {users.map(u => (
                  <div key={u.id} className="px-4 py-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-neutral-900 text-sm truncate">{u.name}</p>
                      <p className="text-xs text-neutral-500 truncate">{u.email}</p>
                      <div className="flex gap-2 mt-1.5">
                        <RoleBadge role={u.role} />
                        <Badge variant={u.isActive ? 'success' : 'default'} size="sm">{u.isActive ? 'Aktif' : 'Tidak Aktif'}</Badge>
                      </div>
                    </div>
                    {u.id !== currentUser?.id && (
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => toggleStatus(u)} className="p-2 rounded-xl hover:bg-neutral-100">
                          {u.isActive ? <ToggleRight size={20} className="text-green-600" /> : <ToggleLeft size={20} />}
                        </button>
                        <button onClick={() => setModal({ type: 'delete', user: u })} className="p-2 rounded-xl hover:bg-red-50 text-red-500">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between text-sm">
                  <span className="text-neutral-500">Halaman {page} daripada {totalPages}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} leftIcon={<ChevronLeft size={16} />}>
                      Sebelum
                    </Button>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} rightIcon={<ChevronRight size={16} />}>
                      Seterusnya
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </motion.div>

      {/* Delete modal */}
      <AnimatePresence>
        {modal?.type === 'delete' && (
          <ConfirmModal
            title="Padam Akaun Pengguna"
            message={`Adakah anda pasti ingin memadam akaun "${modal.user.name}"? Tindakan ini tidak boleh dibatalkan.`}
            confirmLabel="Ya, Padam"
            confirmVariant="outline"
            onConfirm={handleDelete}
            onCancel={() => setModal(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ── Tab 3: Pengesahan Organisasi ──────────────────────────────────────────────

type OrgFilter = OrganizationStatus | 'ALL';

const ORG_FILTERS: { label: string; value: OrgFilter }[] = [
  { label: 'Semua',              value: 'ALL' },
  { label: 'Menunggu',           value: 'PENDING' },
  { label: 'Diluluskan',         value: 'APPROVED' },
  { label: 'Ditolak',            value: 'REJECTED' },
  { label: 'Perlukan Maklumat',  value: 'MORE_INFO_REQUIRED' },
];

const OrgsTab = () => {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [filter, setFilter] = useState<OrgFilter>('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.listOrganizations({
        status: filter === 'ALL' ? undefined : filter,
        search: search || undefined,
      });
      setOrgs(res);
    } catch {
      toast.error('Gagal memuatkan organisasi', 'Sila cuba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, [filter, search]);

  useEffect(() => { load(); }, [filter, search]);

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-5">
      {/* Filters */}
      <motion.div variants={fadeUp}>
        <Card className="!p-4 space-y-3">
          <div className="flex items-center gap-2 border border-neutral-200 rounded-xl px-3 py-2">
            <Search size={16} className="text-neutral-400 shrink-0" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama, no. daftar atau emel..."
              className="flex-1 text-sm bg-transparent outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {ORG_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  filter === f.value
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* List */}
      <motion.div variants={fadeUp}>
        <Card className="!p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-neutral-900">Senarai Organisasi</h3>
            <span className="text-sm text-neutral-500">{orgs.length} organisasi</span>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-neutral-500 text-sm">Memuatkan...</div>
          ) : orgs.length === 0 ? (
            <div className="text-center py-12 text-neutral-500 text-sm">Tiada organisasi ditemui.</div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {orgs.map(o => (
                <Link
                  key={o.id}
                  to={`/admin/organizations/${o.id}`}
                  className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-neutral-50 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-semibold text-neutral-900">{o.name}</p>
                      <OrgStatusBadge status={o.status} />
                    </div>
                    <p className="text-xs text-neutral-500">No. Daftar: {o.registrationNumber}</p>
                    <p className="text-xs text-neutral-500">{o.email}</p>
                    <p className="text-xs text-neutral-400 mt-1">Dimohon: {new Date(o.createdAt).toLocaleDateString('ms-MY')}</p>
                  </div>
                  <ChevronRight size={18} className="text-neutral-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

    </motion.div>
  );
};

// ── Tab 4: Tetapan Sistem ─────────────────────────────────────────────────────

const SettingsTab = () => {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [systemName, setSystemName] = useState('SPOKU');
  const [supportEmail, setSupportEmail] = useState('support@spoku.my');
  const [maxUploadMb, setMaxUploadMb] = useState('5');
  const [emailNotif, setEmailNotif] = useState(true);
  const [newOrgAlert, setNewOrgAlert] = useState(true);
  const handleSave = () => {
    toast.success('Tetapan disimpan', 'Konfigurasi sistem telah berjaya dikemaskini.');
  };

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors ${value ? 'bg-primary-500' : 'bg-neutral-200'}`}
    >
      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${value ? 'left-6' : 'left-1'}`} />
    </button>
  );

  const SettingRow = ({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-4 border-b border-neutral-100 last:border-0 gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-neutral-900">{label}</p>
        {desc && <p className="text-xs text-neutral-500 mt-0.5">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-5 max-w-2xl">
      {/* Umum */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center">
              <Settings size={16} className="text-neutral-600" />
            </div>
            <h3 className="font-display font-bold text-neutral-900">Umum</h3>
          </div>
          <SettingRow label="Nama Sistem" desc="Nama yang dipaparkan pada antaramuka awam">
            <input
              value={systemName} onChange={e => setSystemName(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-1.5 text-sm w-36 text-right focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </SettingRow>
          <SettingRow label="Mod Penyelenggaraan" desc="Halang akses pengguna semasa penyelenggaraan sistem">
            <Toggle value={maintenanceMode} onChange={setMaintenanceMode} />
          </SettingRow>
        </Card>
      </motion.div>

      {/* E-mel */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Mail size={16} className="text-blue-600" />
            </div>
            <h3 className="font-display font-bold text-neutral-900">E-mel</h3>
          </div>
          <SettingRow label="E-mel Sokongan" desc="E-mel yang dihubungi oleh pengguna untuk bantuan">
            <input
              value={supportEmail} onChange={e => setSupportEmail(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-1.5 text-sm w-48 text-right focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </SettingRow>
          <SettingRow label="Notifikasi E-mel Admin" desc="Terima e-mel untuk aktiviti penting sistem">
            <Toggle value={emailNotif} onChange={setEmailNotif} />
          </SettingRow>
          <SettingRow label="Makluman Org. Baru" desc="Notifikasi bila ada permohonan organisasi baru">
            <Toggle value={newOrgAlert} onChange={setNewOrgAlert} />
          </SettingRow>
        </Card>
      </motion.div>

      {/* Muat Naik */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <HardDrive size={16} className="text-purple-600" />
            </div>
            <h3 className="font-display font-bold text-neutral-900">Muat Naik Fail</h3>
          </div>
          <SettingRow label="Had Saiz Fail (MB)" desc="Saiz maksimum bagi setiap fail yang dimuat naik">
            <select
              value={maxUploadMb} onChange={e => setMaxUploadMb(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <option value="2">2 MB</option>
              <option value="5">5 MB</option>
              <option value="10">10 MB</option>
              <option value="20">20 MB</option>
            </select>
          </SettingRow>
          <SettingRow label="Format Dibenarkan" desc="Jenis fail yang boleh dimuat naik oleh pengguna">
            <span className="text-xs text-neutral-500 font-mono">jpg, png, webp, pdf</span>
          </SettingRow>
        </Card>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Button onClick={handleSave} leftIcon={<Save size={16} />}>
          Simpan Tetapan
        </Button>
      </motion.div>
    </motion.div>
  );
};

// ── Tab 5: Log Audit ──────────────────────────────────────────────────────────

const TINDAKAN_LABEL: Record<AuditTindakan, string> = {
  LOGIN: 'Log Masuk', DAFTAR: 'Pendaftaran',
  CIPTA: 'Cipta', KEMASKINI: 'Kemaskini', PADAM: 'Padam',
  LULUS: 'Lulus', TOLAK: 'Tolak', MAKLUMAT: 'Minta Maklumat',
  AKTIF: 'Aktifkan', NYAHAKTIF: 'Nyahaktifkan',
};

const MODUL_LABEL: Record<AuditModul, string> = {
  AUTH: 'Pengesahan', PENGGUNA: 'Pengguna',
  ORGANISASI: 'Organisasi', KEMPEN: 'Kempen', SUMBANGAN: 'Sumbangan',
};

const tindakanVariant = (t: AuditTindakan): 'success' | 'danger' | 'warning' | 'info' | 'default' => {
  if (['LOGIN', 'DAFTAR', 'MAKLUMAT'].includes(t)) return 'info';
  if (['CIPTA', 'LULUS', 'AKTIF'].includes(t))     return 'success';
  if (['PADAM', 'TOLAK'].includes(t))               return 'danger';
  if (t === 'KEMASKINI')                            return 'warning';
  return 'default';
};

const AuditTab = () => {
  const [logs, setLogs]             = useState<AuditLog[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]         = useState('');
  const [modul, setModul]           = useState('');
  const [tindakan, setTindakan]     = useState('');
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState('');
  const [isLoading, setIsLoading]   = useState(false);
  const [expanded, setExpanded]     = useState<string | null>(null);

  const load = useCallback(async (p = page) => {
    setIsLoading(true);
    try {
      const res = await adminApi.listAuditLogs({ search, modul, tindakan, dateFrom, dateTo, page: p });
      setLogs(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch {
      // senyap
    } finally {
      setIsLoading(false);
    }
  }, [search, modul, tindakan, dateFrom, dateTo, page]);

  useEffect(() => { setPage(1); }, [search, modul, tindakan, dateFrom, dateTo]);
  useEffect(() => { load(page); }, [page, search, modul, tindakan, dateFrom, dateTo]);

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-5">
      {/* Filters */}
      <motion.div variants={fadeUp}>
        <Card className="!p-4">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px] border border-neutral-200 rounded-xl px-3 py-2">
              <Search size={16} className="text-neutral-400 shrink-0" />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Cari perihal log..."
                className="flex-1 text-sm bg-transparent outline-none"
              />
            </div>
            <select value={modul} onChange={e => setModul(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-2 text-sm bg-white">
              <option value="">Semua Modul</option>
              {(Object.keys(MODUL_LABEL) as AuditModul[]).map(m => (
                <option key={m} value={m}>{MODUL_LABEL[m]}</option>
              ))}
            </select>
            <select value={tindakan} onChange={e => setTindakan(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-2 text-sm bg-white">
              <option value="">Semua Tindakan</option>
              {(Object.keys(TINDAKAN_LABEL) as AuditTindakan[]).map(t => (
                <option key={t} value={t}>{TINDAKAN_LABEL[t]}</option>
              ))}
            </select>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-2 text-sm bg-white" />
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="border border-neutral-200 rounded-xl px-3 py-2 text-sm bg-white" />
          </div>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div variants={fadeUp}>
        <Card className="!p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-neutral-900">Log Audit Sistem</h3>
            <span className="text-sm text-neutral-500">{total} rekod</span>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-neutral-500 text-sm">Memuatkan log...</div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-neutral-500 text-sm">Tiada rekod log ditemui.</div>
          ) : (
            <>
              <div className="divide-y divide-neutral-50">
                {logs.map(log => (
                  <div key={log.id}>
                    <button
                      onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                      className="w-full text-left px-6 py-3.5 hover:bg-neutral-50 transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs text-neutral-400 whitespace-nowrap w-36 shrink-0">
                          {new Date(log.createdAt).toLocaleString('ms-MY', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                        <Badge variant={tindakanVariant(log.tindakan)} size="sm">
                          {TINDAKAN_LABEL[log.tindakan]}
                        </Badge>
                        <Badge size="sm">{MODUL_LABEL[log.modul]}</Badge>
                        <span className="text-sm text-neutral-700 flex-1 min-w-0 truncate">{log.perihal}</span>
                        <span className="text-xs text-neutral-400 shrink-0">
                          {log.namaPengguna ?? log.userId?.slice(0, 8) ?? '—'}
                        </span>
                      </div>
                    </button>

                    <AnimatePresence>
                      {expanded === log.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-4 pt-1 bg-neutral-50 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                              <p className="text-neutral-400 mb-1 uppercase tracking-wide font-semibold">Maklumat</p>
                              <p><span className="text-neutral-500">Pengguna:</span> {log.namaPengguna ?? '—'} ({log.peranan ?? '—'})</p>
                              <p><span className="text-neutral-500">ID Sumber:</span> {log.idSumber ?? '—'}</p>
                              <p><span className="text-neutral-500">IP:</span> {log.ipAddress ?? '—'}</p>
                              <p><span className="text-neutral-500">Masa:</span> {new Date(log.createdAt).toLocaleString('ms-MY')}</p>
                            </div>
                            {(log.dataBefore || log.dataAfter) && (
                              <div>
                                <p className="text-neutral-400 mb-1 uppercase tracking-wide font-semibold">Perubahan Data</p>
                                {log.dataBefore && (
                                  <div className="mb-2">
                                    <p className="text-neutral-500 mb-0.5">Sebelum:</p>
                                    <pre className="bg-white border border-neutral-200 rounded-lg p-2 text-xs overflow-x-auto">
                                      {JSON.stringify(log.dataBefore, null, 2)}
                                    </pre>
                                  </div>
                                )}
                                {log.dataAfter && (
                                  <div>
                                    <p className="text-neutral-500 mb-0.5">Selepas:</p>
                                    <pre className="bg-white border border-neutral-200 rounded-lg p-2 text-xs overflow-x-auto">
                                      {JSON.stringify(log.dataAfter, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between text-sm">
                  <span className="text-neutral-500">Halaman {page} daripada {totalPages}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} leftIcon={<ChevronLeft size={16} />}>
                      Sebelum
                    </Button>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} rightIcon={<ChevronRight size={16} />}>
                      Seterusnya
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
};

// ── Shared types ──────────────────────────────────────────────────────────────

type Tab = 'overview' | 'users' | 'organizations' | 'settings' | 'audit';

// ── Shared page shell for sub-pages ───────────────────────────────────────────

const AdminPageShell = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/20 to-secondary-50/20">
    <motion.section
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
      className="container-custom pt-12 lg:pt-16 pb-6"
    >
      <div className="flex items-center gap-2 mb-1">
        <ShieldCheck size={18} className="text-primary-600" />
        <p className="text-sm text-neutral-500 font-medium">Panel Pentadbiran</p>
      </div>
      <h1 className="text-3xl lg:text-4xl font-display font-bold text-neutral-900">{title}</h1>
    </motion.section>
    <div className="container-custom pb-16">{children}</div>
  </div>
);

// ── Overview page (Utama) ─────────────────────────────────────────────────────

export const AdminDashboardPage = () => {
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);

  const onTabChange = (tab: Tab) => {
    const routes: Record<Tab, string> = {
      overview:      '/admin/dashboard',
      users:         '/admin/users',
      organizations: '/admin/organizations',
      settings:      '/admin/settings',
      audit:         '/admin/audit',
    };
    navigate(routes[tab]);
  };

  useEffect(() => {
    adminApi.stats().then(s => setStats(s)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/20 to-secondary-50/20">
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="container-custom pt-12 lg:pt-16 pb-6"
      >
        <div className="flex items-start justify-between flex-wrap gap-4 mb-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck size={18} className="text-primary-600" />
              <p className="text-sm text-neutral-500 font-medium">Panel Pentadbiran</p>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-bold text-neutral-900">
              Selamat datang, {user?.name}!
            </h1>
          </div>
          {(stats?.pendingOrgs ?? 0) > 0 && (
            <button
              onClick={() => onTabChange('organizations')}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-2xl text-sm text-yellow-800 hover:bg-yellow-100 transition-colors"
            >
              <Bell size={16} />
              {stats!.pendingOrgs} permohonan organisasi menunggu
            </button>
          )}
        </div>
      </motion.section>
      <div className="container-custom pb-16">
        <OverviewTab stats={stats} onTabChange={onTabChange} />
      </div>
    </div>
  );
};

// ── Sub-pages ─────────────────────────────────────────────────────────────────

export const AdminUsersPage = () => (
  <AdminPageShell title="Urus Pengguna"><UsersTab /></AdminPageShell>
);

export const AdminOrgsPage = () => (
  <AdminPageShell title="Pengesahan Organisasi"><OrgsTab /></AdminPageShell>
);

export const AdminSettingsPage = () => (
  <AdminPageShell title="Tetapan Sistem"><SettingsTab /></AdminPageShell>
);

export const AdminAuditPage = () => (
  <AdminPageShell title="Log Audit"><AuditTab /></AdminPageShell>
);

// ── Org Detail Page ───────────────────────────────────────────────────────────

type OrgVerifyAction = 'approve' | 'info';

export const AdminOrgDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [org, setOrg] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState<{ action: OrgVerifyAction } | null>(null);

  useEffect(() => {
    if (!id) return;
    orgApi.get(id)
      .then(setOrg)
      .catch(() => setOrg(null))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleVerify = async (reason?: string) => {
    if (!modal || !org) return;
    const statusMap: Record<OrgVerifyAction, string> = {
      approve: 'APPROVED',
      info:    'MORE_INFO_REQUIRED',
    };
    const labelMap: Record<OrgVerifyAction, string> = {
      approve: 'diluluskan',
      info:    'diminta maklumat tambahan',
    };
    try {
      await adminApi.verifyOrganization(org.id, statusMap[modal.action], reason);
      toast.success('Status organisasi dikemaskini', `"${org.name}" berjaya ${labelMap[modal.action]}.`);
      navigate('/admin/organizations');
    } catch {
      toast.error('Gagal mengemas kini', 'Ralat berlaku. Sila cuba lagi.');
    } finally {
      setModal(null);
    }
  };

  const modalConfig: Record<OrgVerifyAction, { title: string; message: string; hasReason: boolean; reasonLabel?: string; confirmLabel: string; confirmVariant: 'primary' | 'secondary' | 'outline' | 'ghost' }> = {
    approve: {
      title: 'Luluskan Organisasi',
      message: `Anda akan meluluskan pendaftaran "${org?.name}". Mereka akan dapat mencipta kempen selepas ini.`,
      hasReason: false,
      confirmLabel: 'Luluskan',
      confirmVariant: 'primary',
    },
    info: {
      title: 'Perlukan Maklumat Tambahan',
      message: `Nyatakan maklumat yang diperlukan daripada "${org?.name}".`,
      hasReason: true,
      reasonLabel: 'Maklumat yang diperlukan...',
      confirmLabel: 'Hantar',
      confirmVariant: 'secondary',
    },
  };

  const DocLink = ({ url, label }: { url?: string; label: string }) => (
    <div className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-0">
      <div className="flex items-center gap-2 text-sm text-neutral-700">
        <FileText size={16} className="text-neutral-400 shrink-0" />
        <span>{label}</span>
      </div>
      {url ? (
        <button
          onClick={() => window.open(url, '_blank')}
          className="flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
        >
          <ExternalLink size={13} /> Buka Dokumen
        </button>
      ) : (
        <span className="text-xs text-neutral-400 italic">Tiada dokumen dimuat naik</span>
      )}
    </div>
  );

  const InfoRow = ({ label, value }: { label: string; value?: string | number }) => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 py-3 border-b border-neutral-100 last:border-0">
      <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wide sm:w-44 shrink-0">{label}</span>
      <span className="text-sm text-neutral-900">{value || '—'}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/20 to-secondary-50/20">
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="container-custom pt-12 lg:pt-16 pb-6"
      >
        <button
          onClick={() => navigate('/admin/organizations')}
          className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 transition-colors mb-4"
        >
          <ArrowLeft size={16} /> Kembali ke Senarai Organisasi
        </button>

        {isLoading ? (
          <p className="text-neutral-400 text-sm">Memuatkan...</p>
        ) : !org ? (
          <p className="text-neutral-400 text-sm">Organisasi tidak ditemui.</p>
        ) : (
          <>
            {/* <div className="flex items-start gap-3 flex-wrap mb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-primary-600" />
                <p className="text-sm text-neutral-500 font-medium">Panel Pentadbiran · Pengesahan Organisasi</p>
              </div>
            </div> */}
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl lg:text-4xl font-display font-bold text-neutral-900">{org.name}</h1>
                <div className="mt-2"><OrgStatusBadge status={org.status} /></div>
              </div>
              {org.status === 'PENDING' && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setModal({ action: 'approve' })}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                  >
                    <CheckCircle size={16} /> Luluskan
                  </button>
                  <button
                    onClick={() => setModal({ action: 'info' })}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                  >
                    <AlertCircle size={16} /> Perlukan Maklumat
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </motion.section>

      {org && (
        <div className="container-custom pb-16 space-y-6">
          {/* Basic info */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <h2 className="text-base font-display font-bold text-neutral-900 mb-2">Maklumat Asas</h2>
              <InfoRow label="No. Pendaftaran"   value={org.registrationNumber} />
              <InfoRow label="Jenis Organisasi"  value={org.type} />
              <InfoRow label="E-mel"             value={org.email} />
              <InfoRow label="No. Telefon"       value={org.phone} />
              <InfoRow label="Alamat"            value={org.address} />
              <InfoRow label="Laman Web"         value={org.website} />
              <InfoRow label="Tahun Ditubuhkan"  value={org.yearEstablished || undefined} />
              <InfoRow label="Bilangan Ahli"     value={org.memberCount || undefined} />
              <InfoRow label="Tarikh Permohonan" value={new Date(org.createdAt).toLocaleDateString('ms-MY', { day: '2-digit', month: 'long', year: 'numeric' })} />
            </Card>
          </motion.div>

          {/* Vision & Mission */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <h2 className="text-base font-display font-bold text-neutral-900 mb-4">Visi &amp; Misi</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Visi</p>
                  <p className="text-sm text-neutral-700 leading-relaxed">{org.vision || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Misi</p>
                  <p className="text-sm text-neutral-700 leading-relaxed">{org.mission || '—'}</p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Documents */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <h2 className="text-base font-display font-bold text-neutral-900 mb-2">Dokumen Pendaftaran</h2>
              <DocLink url={org.registrationCertUrl} label="Sijil Pendaftaran (SSM / ROS)" />
              <DocLink url={org.supportDocUrl}       label="Dokumen Sokongan" />
            </Card>
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {modal && org && (
          <ConfirmModal
            {...modalConfig[modal.action]}
            onConfirm={handleVerify}
            onCancel={() => setModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
