import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Search, ArrowRight, Clock, XCircle, CheckCircle2, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { organizations as orgApi } from '../services/api';
import { Button } from '../components/Button';
import type { JoinRequest } from '../types';
import { toast } from '../store/toastStore';

export const OrgSetupPage = () => {
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();
  const [application, setApplication] = useState<JoinRequest | null | undefined>(undefined); // undefined = loading
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    orgApi.getMyApplication()
      .then(setApplication)
      .catch(() => setApplication(null));
  }, []);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await orgApi.cancelMyApplication();
      setApplication(null);
      setShowCancelModal(false);
      toast.success('Permohonan berjaya ditarik balik');
    } catch (err: any) {
      toast.error('Gagal menarik balik', err?.message);
    } finally {
      setCancelling(false);
    }
  };

  const loading = application === undefined;

  // ── Pending application view ────────────────────────────────────────────────
  if (!loading && application?.status === 'MENUNGGU') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">
              Selamat datang, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-neutral-500">Semak status permohonan anda di bawah.</p>
          </div>

          <div className="bg-white rounded-3xl shadow-lg p-6 border border-amber-100">
            {/* Status banner */}
            <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-5">
              <Clock className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Permohonan Sedang Disemak</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Dihantar pada {application.requestedAt.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Org info */}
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
              <button
                onClick={() => navigate(`/organizations/${application.organizationId}`)}
                className="text-xs text-primary-600 hover:underline shrink-0"
              >
                Lihat Profil
              </button>
            </div>

            {/* Message preview */}
            {application.mesej && (
              <div className="bg-neutral-50 rounded-xl px-4 py-3 mb-5">
                <p className="text-xs font-medium text-neutral-500 mb-1">Mesej anda</p>
                <p className="text-sm text-neutral-700 italic">"{application.mesej}"</p>
              </div>
            )}

            {/* Document link */}
            {application.dokumenSokonganUrl && (
              <a
                href={application.dokumenSokonganUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:underline mb-5"
              >
                <Building2 className="w-3.5 h-3.5" />
                Lihat dokumen yang dihantar
              </a>
            )}

            {/* Actions */}
            <div className="pt-2 border-t border-neutral-100">
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-red-600 hover:bg-red-50"
                onClick={() => setShowCancelModal(true)}
              >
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
                  Permohonan anda untuk menyertai <span className="font-semibold text-neutral-700">{application?.orgName}</span> akan dibatalkan. Anda boleh memohon semula pada bila-bila masa.
                </p>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setShowCancelModal(false)} disabled={cancelling}>
                    Batal
                  </Button>
                  <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white border-0" onClick={handleCancel} disabled={cancelling}>
                    {cancelling ? 'Menarik balik...' : 'Ya, Tarik Balik'}
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // ── Rejected application view ───────────────────────────────────────────────
  if (!loading && application?.status === 'DITOLAK') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">
              Selamat datang, {user?.name?.split(' ')[0]}!
            </h1>
          </div>

          <div className="bg-white rounded-3xl shadow-lg p-6 border border-red-100 mb-6">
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
              <div className="bg-neutral-50 rounded-xl px-4 py-3 mb-4">
                <p className="text-xs font-medium text-neutral-500 mb-1">Sebab penolakan</p>
                <p className="text-sm text-neutral-700">"{application.catatanPenolakan}"</p>
              </div>
            )}

            <p className="text-sm text-neutral-500">
              Anda boleh cuba menyertai organisasi lain atau mendaftarkan organisasi baharu.
            </p>
          </div>

          {/* Options */}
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
                <p className="font-semibold text-neutral-900 text-lg">Sertai Organisasi Lain</p>
                <p className="text-sm text-neutral-500 mt-0.5">Cari organisasi lain dan hantar permohonan baharu.</p>
              </div>
              <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-secondary-500 transition-colors shrink-0" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Default view (no application / loading) ─────────────────────────────────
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

        <div className={`space-y-4 transition-opacity duration-200 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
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
              <p className="text-sm text-neutral-500 mt-0.5">
                Daftarkan NGO anda dan tunggu kelulusan pentadbir sistem.
              </p>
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
              <p className="text-sm text-neutral-500 mt-0.5">
                Cari organisasi dan hantar permohonan untuk disemak oleh pemilik organisasi.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-secondary-500 transition-colors shrink-0" />
          </motion.button>
        </div>

        {!loading && (
          <p className="text-center text-xs text-neutral-400 mt-8">
            Sudah menghantar permohonan sertai? Sila tunggu kelulusan daripada pemilik organisasi.
          </p>
        )}
      </motion.div>
    </div>
  );
};
