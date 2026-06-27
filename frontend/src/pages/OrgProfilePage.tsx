import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isValidPhone, normalizePhone } from '../utils/phone';
import { motion } from 'framer-motion';
import {
  Edit2, X, Save, Building2, Mail, Phone, MapPin, Upload,
  CheckCircle2, Clock, XCircle, AlertCircle,
  Crown, UserCheck, UserX, CalendarCheck, FileText, ExternalLink, Send,
  Search, ArrowRight,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { useAuthStore } from '../store/authStore';
import { organizations as orgApi } from '../services/api';
import { toast } from '../store/toastStore';
import type { OrgMember, JoinRequest } from '../types';

type OrgStatus = 'APPROVED' | 'PENDING' | 'REJECTED' | 'MORE_INFO_REQUIRED';

interface OrgProfile {
  namaOrganisasi: string; nomorPendaftaran: string; jenis: string;
  visi: string; misi: string; emel: string; noTelefon: string;
  alamat: string; laman: string; logo: string | null;
  status: OrgStatus; tahunDitubuhkan: number; bilanganAhli: number;
  tarikhLulus: string | null;
}

const statusConfig: Record<OrgStatus, { label: string; icon: React.ReactNode; className: string }> = {
  APPROVED:           { label: 'Diluluskan',          icon: <CheckCircle2 size={14} />, className: 'bg-green-100 text-green-700' },
  PENDING:            { label: 'Dalam Semakan',        icon: <Clock size={14} />,        className: 'bg-amber-100 text-amber-800' },
  REJECTED:           { label: 'Ditolak',              icon: <XCircle size={14} />,      className: 'bg-red-100 text-red-700' },
  MORE_INFO_REQUIRED: { label: 'Maklumat Diperlukan',  icon: <AlertCircle size={14} />,  className: 'bg-blue-100 text-blue-700' },
};

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export const OrgProfilePage = () => {
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();
  const [org, setOrg] = useState<OrgProfile | null>(null);
  const [draft, setDraft] = useState<OrgProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const sijilRef = useRef<HTMLInputElement>(null);
  const dokumenRef = useRef<HTMLInputElement>(null);
  const [sijilFile, setSijilFile] = useState<File | null>(null);
  const [dokumenFile, setDokumenFile] = useState<File | null>(null);
  const [isSavingDocs, setIsSavingDocs] = useState(false);
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [docUrls, setDocUrls] = useState<{ sijil: string | null; dokumen: string | null }>({ sijil: null, dokumen: null });

  const [members, setMembers] = useState<OrgMember[]>([]);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const [categoryCode, setCategoryCode] = useState<string>('');
  const [categoryCodeDraft, setCategoryCodeDraft] = useState<string>('');
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [application, setApplication] = useState<JoinRequest | null>(null);
  const [cancellingApp, setCancellingApp] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const isPemilik = (user as any)?.orgRole === 'PENTADBIR';

  useEffect(() => {
    const orgId = (user as any)?.organizationId;
    if (!orgId) {
      orgApi.getMyApplication().then(setApplication).catch(() => {}).finally(() => setIsLoading(false));
      return;
    }

    const fetches: Promise<any>[] = [
      isPemilik ? orgApi.getMyProfile() : orgApi.get(orgId),
      orgApi.listMembers(),
    ];
    if (isPemilik) fetches.push(orgApi.listJoinRequests());

    Promise.all(fetches)
      .then(([o, m, jr]) => {
        const profile: OrgProfile = {
          namaOrganisasi: o.name,
          nomorPendaftaran: o.registrationNumber,
          jenis: o.type || '',
          visi: o.vision,
          misi: o.mission,
          emel: o.email,
          noTelefon: o.phone,
          alamat: o.address,
          laman: o.website ?? '',
          logo: o.logo ?? null,
          status: o.status as OrgStatus,
          tahunDitubuhkan: o.yearEstablished,
          bilanganAhli: o.memberCount,
          tarikhLulus: o.approvedAt
            ? new Date(o.approvedAt).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
            : null,
        };
        setOrg(profile);
        setDraft(profile);
        setLogoPreview(o.logo ?? null);
        setDocUrls({ sijil: o.registrationCertUrl ?? null, dokumen: o.supportDocUrl ?? null });
        setMembers(m ?? []);
        if (jr) setJoinRequests(jr);
        const code = (o as any).toyyibPayCategoryCode ?? '';
        setCategoryCode(code);
        setCategoryCodeDraft(code);
      })
      .catch(() => setError('Gagal memuatkan profil organisasi.'))
      .finally(() => setIsLoading(false));
  }, [user, isPemilik]);

  const handleApprove = async (id: string) => {
    try {
      await orgApi.approveJoinRequest(id);
      setJoinRequests(r => r.filter(x => x.id !== id));
      const updated = await orgApi.listMembers();
      setMembers(updated);
      toast.success('Permohonan diluluskan');
    } catch (err: any) {
      toast.error('Gagal meluluskan', err?.message);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await orgApi.rejectJoinRequest(id, rejectNote || undefined);
      setJoinRequests(r => r.filter(x => x.id !== id));
      setRejectingId(null);
      setRejectNote('');
      toast.success('Permohonan ditolak');
    } catch (err: any) {
      toast.error('Gagal menolak', err?.message);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Keluarkan ${memberName} daripada organisasi?`)) return;
    try {
      await orgApi.removeMember(memberId);
      setMembers(m => m.filter(x => x.id !== memberId));
      toast.success(`${memberName} telah dikeluarkan`);
    } catch (err: any) {
      toast.error('Gagal mengeluarkan ahli', err?.message);
    }
  };

  const setDraftField = (field: keyof OrgProfile) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setDraft(d => d ? { ...d, [field]: e.target.value } : d);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Fail terlalu besar', 'Sila pilih imej kurang daripada 3MB.');
      return;
    }
    setLogoPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => setLogoBase64(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleEdit = () => { setDraft(org); setLogoBase64(null); setIsEditing(true); };
  const handleCancel = () => { setDraft(org); setLogoPreview(org?.logo ?? null); setLogoBase64(null); setIsEditing(false); };

  const handleSaveCategoryCode = async () => {
    const orgId = (user as any)?.organizationId;
    if (!orgId) return;
    setIsSavingCategory(true);
    try {
      await orgApi.update(orgId, { toyyibPayCategoryCode: categoryCodeDraft.trim() || null });
      setCategoryCode(categoryCodeDraft.trim());
      toast.success('Kod kategori ToyyibPay dikemaskini');
    } catch (err: any) {
      toast.error('Gagal menyimpan', err?.message);
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleResubmit = async () => {
    const orgId = (user as any)?.organizationId;
    if (!orgId) return;
    setIsResubmitting(true);
    try {
      await orgApi.resubmit(orgId);
      setOrg(o => o ? { ...o, status: 'PENDING' } : o);
      setDraft(d => d ? { ...d, status: 'PENDING' } : d);
      toast.success('Permohonan telah dihantar semula untuk semakan');
    } catch (err: any) {
      toast.error('Gagal menghantar semula', err?.message);
    } finally {
      setIsResubmitting(false);
    }
  };

  const handleSaveDocs = async () => {
    const orgId = (user as any)?.organizationId;
    if (!orgId || (!sijilFile && !dokumenFile)) return;
    setIsSavingDocs(true);
    try {
      const fd = new FormData();
      if (sijilFile)   fd.append('sijilPendaftaran', sijilFile);
      if (dokumenFile) fd.append('dokumenSokong',    dokumenFile);
      const result = await orgApi.updateDocuments(orgId, fd);
      setDocUrls({
        sijil:   result.sijilPendaftaranUrl ?? docUrls.sijil,
        dokumen: result.dokumenSokongUrl    ?? docUrls.dokumen,
      });
      setSijilFile(null);
      setDokumenFile(null);
      toast.success('Dokumen berjaya dikemaskini');
    } catch (err: any) {
      toast.error('Gagal mengemaskini dokumen', err?.message);
    } finally {
      setIsSavingDocs(false);
    }
  };

  const handleSave = async () => {
    if (!draft || !user) return;
    const orgId = (user as any)?.organizationId;
    if (!orgId) return;

    if (draft.noTelefon && !isValidPhone(draft.noTelefon)) {
      toast.error('Format nombor telefon tidak sah', 'Gunakan format 01XXXXXXXX atau +601XXXXXXXX');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await orgApi.update(orgId, {
        name: draft.namaOrganisasi,
        vision: draft.visi,
        mission: draft.misi,
        email: draft.emel,
        phone: draft.noTelefon ? normalizePhone(draft.noTelefon) : draft.noTelefon,
        address: draft.alamat,
        website: draft.laman || undefined,
        memberCount: draft.bilanganAhli,
        yearEstablished: draft.tahunDitubuhkan,
        ...(logoBase64 ? { logo: logoBase64 } : {}),
      });
      const updatedProfile: OrgProfile = {
        namaOrganisasi: updated.name,
        nomorPendaftaran: updated.registrationNumber,
        jenis: updated.type || '',
        visi: updated.vision,
        misi: updated.mission,
        emel: updated.email,
        noTelefon: updated.phone,
        alamat: updated.address,
        laman: updated.website ?? '',
        logo: updated.logo ?? null,
        status: updated.status as OrgStatus,
        tahunDitubuhkan: updated.yearEstablished,
        bilanganAhli: updated.memberCount,
        tarikhLulus: updated.approvedAt
          ? new Date(updated.approvedAt).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
          : null,
      };
      setOrg(updatedProfile);
      setLogoBase64(null);
      setIsEditing(false);
      toast.success('Profil organisasi dikemaskini');
    } catch (err: any) {
      toast.error('Gagal menyimpan perubahan', err?.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-neutral-500">Memuatkan...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>;
  if (!org || !draft) {
    const handleCancelApp = async () => {
      setCancellingApp(true);
      try {
        await orgApi.cancelMyApplication();
        setApplication(null);
        setShowCancelModal(false);
        toast.success('Permohonan berjaya ditarik balik');
      } catch (err: any) {
        toast.error('Gagal menarik balik', err?.message);
      } finally {
        setCancellingApp(false);
      }
    };

    if (application?.status === 'MENUNGGU') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-lg">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">Permohonan Sertai Organisasi</h1>
              <p className="text-neutral-500">Semak status permohonan anda di bawah.</p>
            </div>
            <div className="bg-white rounded-3xl shadow-lg p-6 border border-amber-100">
              <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-5">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Permohonan Sedang Disemak</p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Dihantar pada {application.requestedAt.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center shrink-0">
                  {application.orgLogo
                    ? <img src={application.orgLogo} alt="" className="w-full h-full object-cover rounded-2xl" />
                    : <Building2 className="w-7 h-7 text-primary-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-neutral-900 truncate">{application.orgName ?? '—'}</p>
                  {application.orgRegistrationNumber && (
                    <p className="text-xs text-neutral-500 mt-0.5">{application.orgRegistrationNumber}</p>
                  )}
                </div>
              </div>
              {application.mesej && (
                <div className="bg-neutral-50 rounded-xl px-4 py-3 mb-5">
                  <p className="text-xs font-medium text-neutral-500 mb-1">Mesej anda</p>
                  <p className="text-sm text-neutral-700 italic">"{application.mesej}"</p>
                </div>
              )}
              {application.dokumenSokonganUrl && (
                <a href={application.dokumenSokonganUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:underline mb-5">
                  <FileText className="w-3.5 h-3.5" />Lihat dokumen yang dihantar
                </a>
              )}
              <div className="pt-2 border-t border-neutral-100">
                <Button variant="ghost" size="sm" className="w-full text-red-600 hover:bg-red-50"
                  onClick={() => setShowCancelModal(true)}>
                  <X className="w-4 h-4 mr-1.5" />
                  Tarik Balik Permohonan
                </Button>
              </div>
            </div>
            <p className="text-center text-xs text-neutral-400 mt-6">
              Anda akan diberitahu melalui notifikasi apabila permohonan diluluskan atau ditolak.
            </p>

            {/* Confirmation modal */}
            {showCancelModal && (
              <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6"
                >
                  <h3 className="text-lg font-display font-bold text-neutral-900 mb-2">Tarik Balik Permohonan?</h3>
                  <p className="text-sm text-neutral-500 mb-6">
                    Permohonan anda untuk menyertai <span className="font-semibold text-neutral-700">{application.orgName}</span> akan dibatalkan. Anda boleh memohon semula pada bila-bila masa.
                  </p>
                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setShowCancelModal(false)} disabled={cancellingApp}>
                      Batal
                    </Button>
                    <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white border-0" onClick={handleCancelApp} disabled={cancellingApp}>
                      {cancellingApp ? 'Menarik balik...' : 'Ya, Tarik Balik'}
                    </Button>
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        </div>
      );
    }

    if (application?.status === 'DITOLAK') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-lg">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">Permohonan Sertai Organisasi</h1>
            </div>
            <div className="bg-white rounded-3xl shadow-lg p-6 border border-red-100">
              <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-5">
                <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Permohonan Ditolak</p>
                  <p className="text-xs text-red-700 mt-0.5">
                    {application.orgName ?? 'Organisasi'} · {application.processedAt?.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }) ?? ''}
                  </p>
                </div>
              </div>
              {application.catatanPenolakan && (
                <div className="bg-neutral-50 rounded-xl px-4 py-3">
                  <p className="text-xs font-medium text-neutral-500 mb-1">Sebab penolakan</p>
                  <p className="text-sm text-neutral-700">"{application.catatanPenolakan}"</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">
              Selamat datang, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-neutral-500">
              Untuk meneruskan, sila daftarkan organisasi baharu atau sertai organisasi sedia ada.
            </p>
          </div>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/org/register')}
              className="w-full bg-white border-2 border-primary-200 hover:border-primary-400 rounded-2xl p-6 text-left flex items-center gap-5 transition-all shadow-sm hover:shadow-md group"
            >
              <div className="w-14 h-14 bg-primary-100 group-hover:bg-primary-200 rounded-2xl flex items-center justify-center shrink-0 transition-colors">
                <Building2 className="w-7 h-7 text-primary-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-neutral-900 text-lg">Daftar Organisasi Baharu</p>
                <p className="text-sm text-neutral-500 mt-0.5">Daftarkan NGO anda dan tunggu kelulusan pentadbir sistem.</p>
              </div>
              <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-primary-500 transition-colors shrink-0" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/org/join')}
              className="w-full bg-white border-2 border-neutral-200 hover:border-secondary-400 rounded-2xl p-6 text-left flex items-center gap-5 transition-all shadow-sm hover:shadow-md group"
            >
              <div className="w-14 h-14 bg-secondary-100 group-hover:bg-secondary-200 rounded-2xl flex items-center justify-center shrink-0 transition-colors">
                <Search className="w-7 h-7 text-secondary-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-neutral-900 text-lg">Sertai Organisasi Sedia Ada</p>
                <p className="text-sm text-neutral-500 mt-0.5">Cari organisasi dan hantar permohonan untuk disemak oleh pemilik organisasi.</p>
              </div>
              <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-secondary-500 transition-colors shrink-0" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  const status = statusConfig[org.status];

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <div className="container-custom py-12 lg:py-16 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-display font-bold text-neutral-900">Profil Organisasi</h1>
          </div>
          {!isEditing && isPemilik && org.status !== 'PENDING' && (
            <Button variant="outline" size="sm" leftIcon={<Edit2 size={16} />} onClick={handleEdit}>
              Kemaskini Profil
            </Button>
          )}
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
        >
          {/* Left column: Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Info */}
            <motion.div variants={itemVariants}>
              <Card>
                <h2 className="text-xl font-display font-bold text-neutral-900 mb-6">Maklumat Profil</h2>

                <section className="mb-8">
                  <h3 className="text-base font-semibold text-neutral-700 mb-4 flex items-center gap-2">
                    <Building2 size={16} className="text-primary-500" /> Maklumat Asas
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6">
                    <div>
                      <label className="block text-sm font-medium text-neutral-600 mb-1">Logo Organisasi</label>
                      <div className="flex flex-col gap-3">
                        <div className="w-32 aspect-square rounded-2xl bg-neutral-100 border-2 border-dashed border-neutral-300 flex items-center justify-center overflow-hidden">
                          {logoPreview ? (
                            <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            <Building2 size={48} className="text-neutral-300" />
                          )}
                        </div>
                        {isEditing && (
                          <>
                            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                            <Button variant="outline" size="sm" leftIcon={<Upload size={14} />} onClick={() => fileRef.current?.click()}>
                              Muat Naik Logo
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-neutral-600 mb-1">Nama Organisasi</label>
                        {isEditing ? (
                          <textarea rows={2} className="input resize-none" value={draft.namaOrganisasi} onChange={setDraftField('namaOrganisasi')} />
                        ) : (
                          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-neutral-900 min-h-[60px]">{org.namaOrganisasi}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-neutral-600 mb-1">Visi</label>
                    {isEditing ? (
                      <textarea rows={3} className="input resize-none" value={draft.visi} onChange={setDraftField('visi')} />
                    ) : (
                      <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-neutral-900 leading-relaxed">{org.visi}</div>
                    )}
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-neutral-600 mb-1">Misi</label>
                    {isEditing ? (
                      <textarea rows={3} className="input resize-none" value={draft.misi} onChange={setDraftField('misi')} />
                    ) : (
                      <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-neutral-900 leading-relaxed">{org.misi}</div>
                    )}
                  </div>
                </section>

                <div className="border-t border-neutral-100 mb-6" />

                <section>
                  <h3 className="text-base font-semibold text-neutral-700 mb-4 flex items-center gap-2">
                    <Phone size={16} className="text-secondary-500" /> Maklumat Hubungan
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {isEditing ? (
                      <>
                        <Input label="Emel" type="email" value={draft.emel} onChange={setDraftField('emel')} leftIcon={<Mail size={16} />} />
                        <Input label="Nombor Telefon" type="tel" value={draft.noTelefon} onChange={setDraftField('noTelefon')} leftIcon={<Phone size={16} />} placeholder="Cth: 0123456789" helperText="Format: 01XXXXXXXX atau +601XXXXXXXX" maxLength={15} />
                      </>
                    ) : (
                      <>
                        <InfoRow icon={<Mail size={15} />} label="Emel" value={org.emel} />
                        <InfoRow icon={<Phone size={15} />} label="Nombor Telefon" value={org.noTelefon} />
                      </>
                    )}
                  </div>
                  <div className="mt-4">
                    {isEditing ? (
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-2">Alamat</label>
                        <textarea rows={2} className="input resize-none" value={draft.alamat} onChange={setDraftField('alamat')} />
                      </div>
                    ) : (
                      <InfoRow icon={<MapPin size={15} />} label="Alamat" value={org.alamat} />
                    )}
                  </div>
                </section>

                {isEditing && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end gap-3 mt-8 pt-6 border-t border-neutral-100"
                  >
                    <Button variant="outline" onClick={handleCancel} leftIcon={<X size={16} />}>Batal</Button>
                    <Button variant="primary" onClick={handleSave} isLoading={isSaving} leftIcon={<Save size={16} />}>
                      Simpan Perubahan
                    </Button>
                  </motion.div>
                )}
              </Card>
            </motion.div>

            {/* Documents card — PENTADBIR only */}
            {isPemilik && (
              <motion.div variants={itemVariants}>
                <Card>
                  <h2 className="text-xl font-display font-bold text-neutral-900 mb-6">Dokumen Pendaftaran</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Sijil Pendaftaran */}
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-neutral-700">Sijil Pendaftaran (SSM/ROS)</label>
                      {docUrls.sijil ? (
                        <a
                          href={docUrls.sijil}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 bg-primary-50 border border-primary-200 rounded-xl px-3 py-2.5 transition-colors"
                        >
                          <FileText size={15} /> Buka Dokumen Semasa
                          <ExternalLink size={12} className="opacity-60" />
                        </a>
                      ) : (
                        <p className="text-sm text-neutral-400 italic">Belum dimuat naik</p>
                      )}
                      {org.status !== 'PENDING' && (
                        <>
                          <input
                            ref={sijilRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={e => setSijilFile(e.target.files?.[0] ?? null)}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Upload size={14} />}
                            onClick={() => sijilRef.current?.click()}
                          >
                            {docUrls.sijil ? 'Tukar Dokumen' : 'Muat Naik'}
                          </Button>
                          {sijilFile && (
                            <p className="text-xs text-neutral-500 truncate flex items-center gap-1.5">
                              <FileText size={12} className="shrink-0 text-neutral-400" /> {sijilFile.name}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {/* Dokumen Sokongan */}
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-neutral-700">Dokumen Sokongan</label>
                      {docUrls.dokumen ? (
                        <a
                          href={docUrls.dokumen}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 bg-primary-50 border border-primary-200 rounded-xl px-3 py-2.5 transition-colors"
                        >
                          <FileText size={15} /> Buka Dokumen Semasa
                          <ExternalLink size={12} className="opacity-60" />
                        </a>
                      ) : (
                        <p className="text-sm text-neutral-400 italic">Belum dimuat naik</p>
                      )}
                      {org.status !== 'PENDING' && (
                        <>
                          <input
                            ref={dokumenRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={e => setDokumenFile(e.target.files?.[0] ?? null)}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Upload size={14} />}
                            onClick={() => dokumenRef.current?.click()}
                          >
                            {docUrls.dokumen ? 'Tukar Dokumen' : 'Muat Naik'}
                          </Button>
                          {dokumenFile && (
                            <p className="text-xs text-neutral-500 truncate flex items-center gap-1.5">
                              <FileText size={12} className="shrink-0 text-neutral-400" /> {dokumenFile.name}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {(sijilFile || dokumenFile) && (
                    <div className="flex justify-end mt-6 pt-4 border-t border-neutral-100">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleSaveDocs}
                        isLoading={isSavingDocs}
                        leftIcon={<Save size={15} />}
                      >
                        Kemaskini Dokumen
                      </Button>
                    </div>
                  )}
                </Card>
              </motion.div>
            )}

          </div>

          {/* Right column: Meta Info + Ahli Organisasi */}
          <div className="lg:col-span-1 lg:sticky lg:top-6 space-y-6">
            {/* Meta Info */}
            <motion.div variants={itemVariants}>
              <Card>
                <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-4">Maklumat Tambahan</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-primary-600">{org.tahunDitubuhkan}</p>
                    <p className="text-xs text-neutral-500 mt-1">Tahun Ditubuhkan</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-secondary-600">{members.length}</p>
                    <p className="text-xs text-neutral-500 mt-1">Bilangan Ahli</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-700">{org.jenis || '—'}</p>
                    <p className="text-xs text-neutral-500 mt-1">Jenis</p>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Status Kelulusan */}
            <motion.div variants={itemVariants}>
              <Card>
                <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Status Kelulusan Organisasi</h2>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${status.className}`}>
                  {status.icon}{status.label}
                </span>

                <div className="mt-4 flex items-start gap-2.5 text-sm">
                  <CalendarCheck size={15} className="text-neutral-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-neutral-500 mb-0.5">Tarikh Diluluskan</p>
                    <p className="text-neutral-800 font-medium">
                      {org.tarikhLulus ?? '—'}
                    </p>
                  </div>
                </div>

                {org.status === 'PENDING' && (
                  <p className="text-sm text-neutral-500 mt-3">Permohonan anda sedang disemak. Kami akan menghubungi anda dalam masa 3–5 hari bekerja.</p>
                )}
                {org.status === 'MORE_INFO_REQUIRED' && (
                  <div className="mt-3 space-y-3">
                    <p className="text-sm text-blue-700">Sila semak e-mel anda untuk maklumat lanjut yang diperlukan oleh pihak pentadbir. Kemaskini dokumen atau maklumat yang diperlukan, kemudian hantar semula permohonan anda.</p>
                    {isPemilik && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleResubmit}
                        isLoading={isResubmitting}
                        leftIcon={<Send size={14} />}
                      >
                        Hantar Semula
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card>
                <div className="flex items-center gap-3 mb-5">
                  <h2 className="text-xl font-display font-bold text-neutral-900">Ahli Organisasi</h2>
                  <span className="text-xs bg-neutral-100 text-neutral-600 font-semibold px-2 py-0.5 rounded-full">
                    {members.length}
                  </span>
                  {isPemilik && joinRequests.length > 0 && (
                    <span className="text-xs bg-primary-100 text-primary-700 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" />{joinRequests.length}
                    </span>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Pending join requests — PENTADBIR only */}
                  {isPemilik && joinRequests.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                        Permohonan Menunggu
                      </p>
                      <div className="space-y-3">
                        {joinRequests.map(r => (
                          <div key={r.id} className="border border-primary-100 bg-primary-50/30 rounded-2xl p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center shrink-0 font-bold text-primary-600 text-sm">
                                {r.userName.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-semibold text-neutral-900 text-sm">{r.userName}</p>
                                  {r.jawatan && (
                                    <span className="text-xs bg-primary-100 text-primary-700 font-medium px-2 py-0.5 rounded-full">
                                      {r.jawatan}
                                    </span>
                                  )}
                                </div>
                                <a href={`mailto:${r.userEmail}`} className="text-xs text-primary-600 hover:underline">{r.userEmail}</a>
                                {r.userPhone && (
                                  <p className="text-xs text-neutral-500 mt-0.5">
                                    <a href={`tel:${r.userPhone}`} className="hover:underline">{r.userPhone}</a>
                                  </p>
                                )}
                                {r.mesej && <p className="text-xs text-neutral-500 mt-1 italic">"{r.mesej}"</p>}
                                {r.dokumenSokonganUrl && (
                                  <a
                                    href={r.dokumenSokonganUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-primary-600 hover:underline mt-1"
                                  >
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                    Lihat Dokumen Sokongan
                                  </a>
                                )}
                              </div>
                            </div>

                            {rejectingId === r.id ? (
                              <div className="mt-3 space-y-2">
                                <textarea
                                  rows={2}
                                  placeholder="Sebab penolakan (pilihan)..."
                                  value={rejectNote}
                                  onChange={e => setRejectNote(e.target.value)}
                                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
                                />
                                <div className="flex gap-2">
                                  <Button size="sm" variant="ghost" className="flex-1" onClick={() => { setRejectingId(null); setRejectNote(''); }}>
                                    Batal
                                  </Button>
                                  <Button size="sm" variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleReject(r.id)}>
                                    Sahkan Tolak
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex gap-2 mt-3">
                                <Button size="sm" onClick={() => handleApprove(r.id)} leftIcon={<UserCheck className="w-3.5 h-3.5" />} className="flex-1">
                                  Lulus
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setRejectingId(r.id)} leftIcon={<UserX className="w-3.5 h-3.5" />} className="flex-1 text-red-600 hover:bg-red-50">
                                  Tolak
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Members list */}
                  <div>
                    {isPemilik && joinRequests.length > 0 && (
                      <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                        Ahli Semasa
                      </p>
                    )}
                    {members.length === 0 ? (
                      <p className="text-sm text-neutral-400 text-center py-4">Tiada ahli lagi.</p>
                    ) : (
                      <div className="divide-y divide-neutral-50">
                        {members.map(m => (
                          <div key={m.id} className="flex items-center gap-3 py-3">
                            <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center shrink-0 font-bold text-neutral-600 text-sm">
                              {m.avatar
                                ? <img src={m.avatar} alt="" className="w-full h-full object-cover rounded-xl" />
                                : m.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-semibold text-neutral-800 truncate">{m.name}</p>
                                {m.orgRole === 'PENTADBIR' && (
                                  <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-label="Pentadbir" />
                                )}
                              </div>
                              <p className="text-xs text-neutral-500 truncate">{m.jawatan || m.email}</p>
                            </div>
                            {m.orgRole === 'PENTADBIR' && (
                              <Badge variant="warning" size="sm">Pentadbir</Badge>
                            )}
                            {isPemilik && m.orgRole !== 'PENTADBIR' && (
                              <button
                                onClick={() => handleRemoveMember(m.id, m.name)}
                                className="p-1.5 hover:bg-red-50 text-neutral-400 hover:text-red-500 rounded-lg transition-colors"
                                aria-label={`Keluarkan ${m.name}`}
                              >
                                <UserX className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* ToyyibPay Payment Setup — PENTADBIR only */}
            {isPemilik && (
              <motion.div variants={itemVariants}>
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-display font-bold text-neutral-900">Maklumat Pembayaran</h2>
                    {categoryCode ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-green-100 text-green-700 px-2.5 py-1 rounded-full">
                        <CheckCircle2 size={12} /> Dikonfigurasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-neutral-100 text-neutral-500 px-2.5 py-1 rounded-full">
                        <Clock size={12} /> Belum dikonfigurasi
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-neutral-500 mb-4">
                    Masukkan kod kategori ToyyibPay organisasi anda supaya derma disalurkan terus ke akaun bank organisasi.
                    Dapatkan kod ini di{' '}
                    <a href="https://dev.toyyibpay.com" target="_blank" rel="noopener noreferrer" className="text-primary-600 underline">
                      dev.toyyibpay.com
                    </a>{' '}
                    → Log masuk → Kategori → salin <strong>Category Code</strong>.
                  </p>
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        ToyyibPay Category Code
                      </label>
                      <input
                        type="text"
                        value={categoryCodeDraft}
                        onChange={e => setCategoryCodeDraft(e.target.value)}
                        placeholder="cth: t9o1z3a3"
                        className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSaveCategoryCode}
                      disabled={isSavingCategory || categoryCodeDraft.trim() === categoryCode}
                    >
                      {isSavingCategory ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}

          </div>
        </motion.div>
      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div>
    <label className="block text-sm font-medium text-neutral-600 mb-1">{label}</label>
    <div className="flex items-start gap-2 bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-neutral-900 text-sm">
      <span className="text-neutral-400 mt-0.5 flex-shrink-0">{icon}</span>
      <span>{value}</span>
    </div>
  </div>
);
