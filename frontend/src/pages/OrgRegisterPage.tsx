import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isValidPhone, normalizePhone } from '../utils/phone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  FileText,
  Upload,
  ChevronRight,
  ChevronLeft,
  Check,
  MapPin,
  Globe,
  Phone,
  Mail,
  Hash,
  ClipboardList,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';

const STEPS = [
  { id: 1, label: 'Maklumat\nAsas', icon: Building2 },
  { id: 2, label: 'Profil', icon: FileText },
  { id: 3, label: 'Upload\nDokumen', icon: Upload },
  { id: 4, label: 'Semak &\nHantar', icon: ClipboardList },
];

const NEGERI_OPTIONS = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan',
  'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah',
  'Sarawak', 'Selangor', 'Terengganu', 'Wilayah Persekutuan Kuala Lumpur',
  'Wilayah Persekutuan Labuan', 'Wilayah Persekutuan Putrajaya',
];

const JENIS_OPTIONS = [
  'Yayasan', 'Persatuan', 'Pertubuhan', 'Syarikat Berhad', 'Koperasi', 'Lain-lain',
];

interface FormData {
  namaOrganisasi: string; nomorPendaftaran: string; alamat: string;
  poskod: string; bandar: string; negeri: string;
  emelOrganisasi: string; telefonOrganisasi: string;
  jenis: string; laman: string; visi: string; misi: string;
  tahunDitubuhkan: string; bilanganAhli: string;
  sijilPendaftaran: File | null; dokumenSokong: File | null;
}

const EMPTY_FORM: FormData = {
  namaOrganisasi: '', nomorPendaftaran: '', alamat: '',
  poskod: '', bandar: '', negeri: '',
  emelOrganisasi: '', telefonOrganisasi: '',
  jenis: '', laman: '', visi: '', misi: '',
  tahunDitubuhkan: '', bilanganAhli: '',
  sijilPendaftaran: null, dokumenSokong: null,
};

const pageVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.25, ease: 'easeIn' } },
};

export const OrgRegisterPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const set = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm(f => ({ ...f, [field]: e.target.value }));

  const next = () => { setDirection(1); setStep(s => Math.min(s + 1, 4)); };
  const back = () => { setDirection(-1); setStep(s => Math.max(s - 1, 1)); };

  const handleNext = () => {
    if (step === 1) {
      if (!form.telefonOrganisasi || !isValidPhone(form.telefonOrganisasi)) {
        setPhoneError('Format tidak sah. Gunakan 01XXXXXXXX atau +601XXXXXXXX');
        return;
      }
      setPhoneError('');
    }
    next();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const { organizations } = await import('../services/api');
      const fd = new FormData();
      fd.append('name', form.namaOrganisasi);
      fd.append('registrationNumber', form.nomorPendaftaran);
      fd.append('address', [form.alamat, form.bandar, form.negeri, form.poskod].filter(Boolean).join(', '));
      fd.append('email', form.emelOrganisasi);
      fd.append('phone', normalizePhone(form.telefonOrganisasi));
      if (form.laman) fd.append('website', form.laman);
      if (form.jenis) fd.append('type', form.jenis);
      fd.append('vision', form.visi);
      fd.append('mission', form.misi);
      fd.append('yearEstablished', form.tahunDitubuhkan ? form.tahunDitubuhkan : String(new Date().getFullYear()));
      fd.append('memberCount', form.bilanganAhli ? form.bilanganAhli : '1');
      if (form.sijilPendaftaran) fd.append('sijilPendaftaran', form.sijilPendaftaran);
      if (form.dokumenSokong)    fd.append('dokumenSokong',    form.dokumenSokong);
      await organizations.create(fd);
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Gagal menghantar permohonan. Sila cuba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-md"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-secondary-400 to-secondary-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Check className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-display font-bold text-neutral-900 mb-3">
            Permohonan Dihantar!
          </h2>
          <p className="text-neutral-600 mb-6">
            Terima kasih kerana mendaftarkan organisasi anda. Permohonan anda sedang dalam semakan dan anda akan dihubungi dalam masa 3–5 hari bekerja.
          </p>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Pergi ke Papan Pemuka
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <div className="container-custom py-12 lg:py-16 max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-display font-bold text-neutral-900 mb-2">
            Daftar Organisasi Anda
          </h1>
          <p className="text-neutral-600">
            Ikuti 4 langkah mudah untuk mendaftarkan organisasi anda dengan SPOKU.
          </p>
        </motion.div>

        {/* Stepper */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-start gap-0 mb-10"
        >
          {STEPS.map((s, idx) => {
            const isActive = step === s.id;
            const isCompleted = step > s.id;
            return (
              <div key={s.id} className="flex items-start flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
                      ${isCompleted ? 'bg-secondary-500 text-white' : isActive ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-500'}`}
                  >
                    {isCompleted ? <Check size={16} /> : s.id}
                  </div>
                  <p className={`text-xs text-center mt-2 whitespace-pre-line leading-tight font-medium transition-colors
                    ${isActive ? 'text-neutral-900 font-semibold' : isCompleted ? 'text-secondary-600' : 'text-neutral-400'}`}>
                    {s.label}
                  </p>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mt-4 mx-2 transition-colors duration-300
                    ${step > s.id ? 'bg-secondary-400' : 'bg-neutral-200'}`} />
                )}
              </div>
            );
          })}
        </motion.div>

        {/* Form Card */}
        <Card className="overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {/* Step 1 — Maklumat Asas */}
              {step === 1 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Building2 size={20} className="text-primary-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-display font-bold text-neutral-900">Maklumat Asas</h2>
                      <p className="text-sm text-neutral-500">Maklumat utama organisasi anda</p>
                    </div>
                  </div>

                  <Input
                    label="Nama Organisasi Penuh"
                    placeholder="Cth: Pertubuhan Kebajikan OKU Malaysia"
                    value={form.namaOrganisasi}
                    onChange={set('namaOrganisasi')}
                    required
                    leftIcon={<Building2 size={16} />}
                  />

                  <Input
                    label="Nombor Pendaftaran (SSM/ROS)"
                    placeholder="Cth: PPM-001-14-123456"
                    value={form.nomorPendaftaran}
                    onChange={set('nomorPendaftaran')}
                    required
                    leftIcon={<Hash size={16} />}
                  />

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Alamat Penuh <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      className="input resize-none"
                      placeholder="Masukkan alamat penuh organisasi anda"
                      value={form.alamat}
                      onChange={set('alamat')}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Poskod"
                      placeholder="Cth: 50000"
                      value={form.poskod}
                      onChange={set('poskod')}
                      maxLength={5}
                      leftIcon={<MapPin size={16} />}
                    />
                    <Input
                      label="Bandar"
                      placeholder="Cth: Kuala Lumpur"
                      value={form.bandar}
                      onChange={set('bandar')}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Negeri <span className="text-red-500">*</span>
                    </label>
                    <select
                      className="input"
                      value={form.negeri}
                      onChange={set('negeri')}
                    >
                      <option value="">Pilih Negeri</option>
                      {NEGERI_OPTIONS.map(n => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Emel Organisasi"
                      type="email"
                      placeholder="hubungi@organisasi.my"
                      value={form.emelOrganisasi}
                      onChange={set('emelOrganisasi')}
                      required
                      leftIcon={<Mail size={16} />}
                    />
                    <Input
                      type="tel"
                      label="No. Telefon Organisasi"
                      placeholder="Cth: 0123456789"
                      value={form.telefonOrganisasi}
                      onChange={e => { setPhoneError(''); set('telefonOrganisasi')(e); }}
                      required
                      leftIcon={<Phone size={16} />}
                      error={phoneError}
                      helperText="Format: 01XXXXXXXX atau +601XXXXXXXX"
                      maxLength={15}
                    />
                  </div>
                </div>
              )}

              {/* Step 2 — Profil */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center">
                      <FileText size={20} className="text-secondary-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-display font-bold text-neutral-900">Profil Organisasi</h2>
                      <p className="text-sm text-neutral-500">Huraian dan maklumat tambahan</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Jenis Organisasi <span className="text-red-500">*</span>
                      </label>
                      <select className="input" value={form.jenis} onChange={set('jenis')}>
                        <option value="">Pilih Jenis</option>
                        {JENIS_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
                      </select>
                    </div>
                    <Input
                      label="Tahun Ditubuhkan"
                      type="number"
                      placeholder="Cth: 2010"
                      value={form.tahunDitubuhkan}
                      onChange={set('tahunDitubuhkan')}
                      min={1900}
                      max={new Date().getFullYear()}
                    />
                  </div>

                  <Input
                    label="Laman Web (jika ada)"
                    placeholder="https://organisasi.my"
                    value={form.laman}
                    onChange={set('laman')}
                    leftIcon={<Globe size={16} />}
                  />

                  <Input
                    label="Bilangan Ahli"
                    type="number"
                    placeholder="Cth: 50"
                    value={form.bilanganAhli}
                    onChange={set('bilanganAhli')}
                    min={1}
                  />

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Visi Organisasi <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      className="input resize-none"
                      placeholder="Huraikan visi jangka panjang organisasi anda..."
                      value={form.visi}
                      onChange={set('visi')}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Misi Organisasi <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      className="input resize-none"
                      placeholder="Huraikan misi dan objektif organisasi anda..."
                      value={form.misi}
                      onChange={set('misi')}
                    />
                  </div>
                </div>
              )}

              {/* Step 3 — Upload Dokumen */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Upload size={20} className="text-orange-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-display font-bold text-neutral-900">Upload Dokumen</h2>
                      <p className="text-sm text-neutral-500">Dokumen sokongan pendaftaran</p>
                    </div>
                  </div>

                  <UploadBox
                    label="Sijil Pendaftaran (SSM / ROS)"
                    required
                    hint="PDF, JPG atau PNG — saiz maksimum 5MB"
                    file={form.sijilPendaftaran}
                    onChange={f => setForm(prev => ({ ...prev, sijilPendaftaran: f }))}
                  />

                  <UploadBox
                    label="Dokumen Sokongan Lain (pilihan)"
                    hint="Perlembagaan, laporan tahunan, atau dokumen lain berkaitan"
                    file={form.dokumenSokong}
                    onChange={f => setForm(prev => ({ ...prev, dokumenSokong: f }))}
                  />

                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
                    <p className="font-semibold mb-1">Nota Penting</p>
                    <ul className="list-disc list-inside space-y-1 text-amber-700">
                      <li>Pastikan semua dokumen adalah terkini dan sah</li>
                      <li>Dokumen dalam format PDF adalah lebih diutamakan</li>
                      <li>Proses semakan mengambil masa 3–5 hari bekerja</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Step 4 — Semak & Hantar */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <ClipboardList size={20} className="text-green-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-display font-bold text-neutral-900">Semak & Hantar</h2>
                      <p className="text-sm text-neutral-500">Semak semua maklumat sebelum menghantar permohonan</p>
                    </div>
                  </div>

                  <SummarySection title="Maklumat Asas">
                    <SummaryRow label="Nama Organisasi" value={form.namaOrganisasi} />
                    <SummaryRow label="No. Pendaftaran" value={form.nomorPendaftaran} />
                    <SummaryRow
                      label="Alamat"
                      value={[form.alamat, form.bandar, form.negeri, form.poskod].filter(Boolean).join(', ') || '—'}
                    />
                    <SummaryRow label="Emel" value={form.emelOrganisasi || '—'} />
                    <SummaryRow label="No. Telefon" value={form.telefonOrganisasi || '—'} />
                  </SummarySection>

                  <SummarySection title="Profil Organisasi">
                    <SummaryRow label="Jenis" value={form.jenis || '—'} />
                    <SummaryRow label="Tahun Ditubuhkan" value={form.tahunDitubuhkan || '—'} />
                    <SummaryRow label="Bilangan Ahli" value={form.bilanganAhli || '—'} />
                    <SummaryRow label="Laman Web" value={form.laman || '—'} />
                    <SummaryRow label="Visi" value={form.visi || '—'} />
                    <SummaryRow label="Misi" value={form.misi || '—'} />
                  </SummarySection>

                  <SummarySection title="Dokumen">
                    <SummaryRow
                      label="Sijil Pendaftaran"
                      value={form.sijilPendaftaran ? form.sijilPendaftaran.name : '—'}
                      highlight={!form.sijilPendaftaran}
                    />
                    <SummaryRow
                      label="Dokumen Sokongan"
                      value={form.dokumenSokong ? form.dokumenSokong.name : 'Tiada'}
                    />
                  </SummarySection>

                  <div className="bg-secondary-50 border border-secondary-200 rounded-2xl p-4 text-sm">
                    <p className="font-semibold text-secondary-800 mb-1">Perakuan</p>
                    <p className="text-secondary-700">
                      Dengan menghantar borang ini, anda mengesahkan bahawa semua maklumat yang diberikan adalah benar dan tepat.
                    </p>
                  </div>

                  {submitError && (
                    <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                      {submitError}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className={`flex mt-8 pt-6 border-t border-neutral-100 ${step > 1 ? 'justify-between' : 'justify-end'}`}>
            {step > 1 && (
              <Button variant="outline" onClick={back} leftIcon={<ChevronLeft size={18} />}>
                Kembali
              </Button>
            )}
            {step < 4 ? (
              <Button variant="primary" onClick={handleNext} rightIcon={<ChevronRight size={18} />}>
                Seterusnya
              </Button>
            ) : (
              <Button variant="primary" onClick={handleSubmit} isLoading={isSubmitting} rightIcon={<Check size={18} />}>
                Hantar Permohonan
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ─── Summary helpers ──────────────────────────────────────────────────────────

const SummarySection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{title}</p>
    <div className="bg-neutral-50 rounded-2xl divide-y divide-neutral-100 border border-neutral-100">
      {children}
    </div>
  </div>
);

const SummaryRow = ({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) => (
  <div className="flex gap-4 px-4 py-3">
    <span className="text-xs text-neutral-500 w-36 shrink-0 pt-0.5">{label}</span>
    <span className={`text-sm flex-1 break-words ${highlight ? 'text-red-500 font-medium' : 'text-neutral-800'}`}>
      {value}
    </span>
  </div>
);

// ─── UploadBox helper ─────────────────────────────────────────────────────────
interface UploadBoxProps {
  label: string;
  required?: boolean;
  hint?: string;
  file: File | null;
  onChange: (f: File | null) => void;
}

const UploadBox = ({ label, required, hint, file, onChange }: UploadBoxProps) => (
  <div>
    <label className="block text-sm font-medium text-neutral-700 mb-2">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-neutral-300 rounded-2xl cursor-pointer bg-neutral-50 hover:bg-neutral-100 transition-colors group">
      <input
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={e => onChange(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div className="text-center px-4">
          <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center mx-auto mb-2">
            <Check size={20} className="text-secondary-600" />
          </div>
          <p className="text-sm font-medium text-secondary-700 truncate max-w-xs">{file.name}</p>
          <p className="text-xs text-neutral-500 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
        </div>
      ) : (
        <div className="text-center px-4">
          <div className="w-10 h-10 bg-neutral-200 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-primary-100 transition-colors">
            <Upload size={20} className="text-neutral-500 group-hover:text-primary-600 transition-colors" />
          </div>
          <p className="text-sm font-medium text-neutral-700">Klik untuk muat naik</p>
          {hint && <p className="text-xs text-neutral-400 mt-1">{hint}</p>}
        </div>
      )}
    </label>
  </div>
);
