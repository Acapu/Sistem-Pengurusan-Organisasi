import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Building2, Users, ArrowLeft, CheckCircle2, X, ExternalLink, Upload, FileText } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Organization } from '../types';
import { organizations as orgApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { toast } from '../store/toastStore';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf'];
const ALLOWED_EXT = ['.pdf'];

interface JoinFormState {
  orgId: string;
  orgName: string;
  jawatan: string;
  mesej: string;
}

export const JoinOrgPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<JoinFormState | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Redirect if user already has a pending application
    orgApi.getMyApplication()
      .then(app => {
        if (app?.status === 'MENUNGGU') {
          navigate('/org/setup', { replace: true });
        }
      })
      .catch(() => {});

    orgApi.list()
      .then(setOrgs)
      .catch(() => toast.error('Gagal memuatkan senarai organisasi'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const filtered = orgs.filter(o =>
    o.name.toLowerCase().includes(query.toLowerCase()) ||
    o.registrationNumber.toLowerCase().includes(query.toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    setFileError('');
    if (!picked) { setFile(null); return; }
    const ext = picked.name.slice(picked.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_TYPES.includes(picked.type) && !ALLOWED_EXT.includes(ext)) {
      setFileError('Hanya fail PDF dibenarkan.');
      setFile(null);
      e.target.value = '';
      return;
    }
    if (picked.size > MAX_FILE_SIZE) {
      setFileError('Saiz fail melebihi 5 MB. Sila pilih fail yang lebih kecil.');
      setFile(null);
      e.target.value = '';
      return;
    }
    setFile(picked);
  };

  const openForm = (org: Organization) => {
    setForm({ orgId: org.id, orgName: org.name, jawatan: '', mesej: '' });
    setFile(null);
    setFileError('');
  };

  const closeForm = () => {
    setForm(null);
    setFile(null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.jawatan.trim()) { return; }
    if (!file) { setFileError('Dokumen sokongan diperlukan.'); return; }

    const fd = new FormData();
    fd.append('jawatan', form.jawatan.trim());
    if (form.mesej.trim()) fd.append('mesej', form.mesej);
    fd.append('dokumenSokongan', file);

    setSubmitting(true);
    try {
      await orgApi.submitJoinRequest(form.orgId, fd);
      setSubmitted(true);
    } catch (err: any) {
      toast.error('Permohonan gagal', err?.message ?? 'Sila cuba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9 text-green-600" />
          </div>
          <h2 className="text-2xl font-display font-bold text-neutral-900 mb-2">Permohonan Dihantar!</h2>
          <p className="text-neutral-500 mb-2">
            Permohonan anda untuk menyertai <span className="font-semibold text-neutral-700">{form?.orgName}</span> telah dihantar.
          </p>
          <p className="text-sm text-neutral-400 mb-8">
            Sila tunggu kelulusan daripada pemilik organisasi. Anda akan diberitahu melalui notifikasi.
          </p>
          <Button onClick={() => navigate('/org/setup')} className="w-full">
            Kembali
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container-custom py-8 lg:py-12 max-w-2xl"
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/org/setup')}
            className="p-2 hover:bg-neutral-100 rounded-xl transition-colors"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-neutral-900">Sertai Organisasi</h1>
            <p className="text-sm text-neutral-500 mt-0.5">Cari dan mohon untuk menyertai organisasi yang telah diluluskan.</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama atau nombor pendaftaran organisasi..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
          />
        </div>

        {/* Organisation list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 animate-pulse flex gap-4">
                <div className="w-12 h-12 bg-neutral-200 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-neutral-200 rounded w-1/2" />
                  <div className="h-3 bg-neutral-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-neutral-400">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium text-neutral-600">Tiada organisasi dijumpai</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(org => (
              <Card key={org.id} className="hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                    {org.logo
                      ? <img src={org.logo} alt="" className="w-full h-full object-cover rounded-xl" />
                      : <Building2 className="w-6 h-6 text-primary-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-neutral-900 truncate">{org.name}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-neutral-500">
                      <span>{org.registrationNumber}</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />{org.memberCount} ahli
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate(`/organizations/${org.id}`)}
                      leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                    >
                      Lihat Profil
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openForm(org)}
                    >
                      Mohon Sertai
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </motion.div>

      {/* Join request modal */}
      <AnimatePresence>
        {form && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) closeForm(); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-8"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-display font-bold text-neutral-900">Borang Permohonan Sertai</h2>
                  <p className="text-sm text-neutral-500">{form.orgName}</p>
                </div>
                <button
                  onClick={closeForm}
                  className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5 text-neutral-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Section 1 — Maklumat Pemohon */}
                <div>
                  <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                    Maklumat Pemohon
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">Nama Penuh</label>
                      <input
                        type="text"
                        value={user?.name ?? ''}
                        readOnly
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-600 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">Emel</label>
                      <input
                        type="email"
                        value={user?.email ?? ''}
                        readOnly
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-600 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">No. Telefon</label>
                      <input
                        type="text"
                        value={user?.phone ?? '—'}
                        readOnly
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-600 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-neutral-100" />

                {/* Section 2 — Butiran Permohonan */}
                <div>
                  <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                    Butiran Permohonan
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Jawatan dalam organisasi <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="cth. Setiausaha, Bendahari, Ahli Jawatankuasa..."
                      value={form.jawatan}
                      onChange={e => setForm(f => f ? { ...f, jawatan: e.target.value } : f)}
                      required
                      className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
                    />
                  </div>
                </div>

                <hr className="border-neutral-100" />

                {/* Section 3 — Dokumen Sokongan */}
                <div>
                  <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                    Dokumen Sokongan
                  </p>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Muat naik dokumen * <span className="text-neutral-400 font-normal">(PDF sahaja — maks. 5 MB)</span>
                  </label>
                  <p className="text-xs text-neutral-400 mb-2">
                    cth. resume, surat permohonan, salinan MyKad, atau apa-apa dokumen berkaitan.
                  </p>

                  {file ? (
                    <div className="flex items-center gap-3 border border-primary-200 bg-primary-50/40 rounded-xl px-3.5 py-2.5">
                      <FileText className="w-4 h-4 text-primary-600 shrink-0" />
                      <span className="text-sm text-neutral-700 truncate flex-1">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                        className="text-neutral-400 hover:text-red-500 transition-colors"
                        aria-label="Buang fail"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-neutral-200 rounded-xl py-6 flex flex-col items-center gap-2 text-neutral-400 hover:border-primary-300 hover:text-primary-500 transition-colors"
                    >
                      <Upload className="w-6 h-6" />
                      <span className="text-sm font-medium">Klik untuk pilih fail</span>
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {fileError && <p className="text-xs text-red-500 mt-1.5">{fileError}</p>}
                </div>

                <hr className="border-neutral-100" />

                {/* Mesej Tambahan */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Mesej tambahan <span className="text-neutral-400 font-normal">(pilihan)</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Sebarang mesej tambahan yang ingin disertakan bersama permohonan..."
                    value={form.mesej}
                    onChange={e => setForm(f => f ? { ...f, mesej: e.target.value } : f)}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none transition"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <Button type="button" variant="ghost" className="flex-1" onClick={closeForm}>
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={submitting || !file}
                  >
                    {submitting ? 'Menghantar...' : 'Hantar Permohonan'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
