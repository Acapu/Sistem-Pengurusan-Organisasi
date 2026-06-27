import { useState, useEffect, useRef, Fragment } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone,
  FileText,
  Target,
  Calendar,
  Image as ImageIcon,
  Link2,
  Package,
  Upload,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { toast } from '../store/toastStore';
import { campaigns as campaignApi } from '../services/api';
import { CampaignCategory } from '../types';

const CATEGORY_OPTIONS: { value: CampaignCategory; label: string }[] = [
  { value: 'PENDIDIKAN', label: 'Pendidikan' },
  { value: 'KESIHATAN', label: 'Kesihatan' },
  { value: 'BENCANA', label: 'Bencana' },
  { value: 'KECEMASAN', label: 'Kecemasan' },
  { value: 'INFRASTRUKTUR', label: 'Infrastruktur' },
  { value: 'LATIHAN', label: 'Latihan' },
  { value: 'LAIN_LAIN', label: 'Lain-lain' },
];

const STEPS = [
  {
    id: 1, label: 'Maklumat Kempen', icon: Megaphone,
    iconBg: 'bg-primary-100', iconColor: 'text-primary-600',
    subtitle: 'Tajuk, kategori dan huraian kempen anda',
  },
  {
    id: 2, label: 'Sasaran & Tempoh', icon: Target,
    iconBg: 'bg-secondary-100', iconColor: 'text-secondary-600',
    subtitle: 'Jumlah sasaran kutipan dan tempoh kempen',
  },
  {
    id: 3, label: 'Media', icon: ImageIcon,
    iconBg: 'bg-orange-100', iconColor: 'text-orange-600',
    subtitle: 'Imej dan video untuk mempromosikan kempen anda',
  },
  {
    id: 4, label: 'Sumbangan Barangan', icon: Package,
    iconBg: 'bg-purple-100', iconColor: 'text-purple-600',
    subtitle: 'Tetapkan sama ada kempen ini menerima derma barangan',
  },
] as const;

const TOTAL_STEPS = STEPS.length;

interface FormData {
  title: string;
  description: string;
  objectives: string[];
  category: CampaignCategory | '';
  targetAmount: string;
  startDate: string;
  endDate: string;
  mainImage: string;
  gallery: string[];
  videoUrl: string;
  acceptItems: boolean;
  acceptedItemTypes: string[];
}

const EMPTY_FORM: FormData = {
  title: '', description: '', objectives: [],
  category: '', targetAmount: '',
  startDate: '', endDate: '',
  mainImage: '', gallery: [], videoUrl: '',
  acceptItems: false, acceptedItemTypes: [],
};

// Resize + JPEG-compress an image file, returns base64 data URL
const compressImage = (file: File, maxPx = 1200, quality = 0.8): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = e => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target!.result as string;
    };
    reader.readAsDataURL(file);
  });

const GalleryUrlInput = ({ onAdd }: { onAdd: (url: string) => void }) => {
  const [draft, setDraft] = useState('');
  const add = () => {
    const url = draft.trim();
    if (url) { onAdd(url); setDraft(''); }
  };
  return (
    <div className="flex gap-2 flex-1">
      <input
        className="input flex-1"
        placeholder="https://... (URL imej)"
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
      />
      <Button type="button" variant="outline" onClick={add}>Tambah</Button>
    </div>
  );
};

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:  (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

export const CreateCampaignPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditMode = !!id;

  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [isAmendment, setIsAmendment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingCampaign, setIsLoadingCampaign] = useState(isEditMode);
  const [apiError, setApiError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [stepError, setStepError] = useState('');

  const mainImageRef = useRef<HTMLInputElement>(null);
  const galleryRef   = useRef<HTMLInputElement>(null);

  const handleMainImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { toast.error('Fail terlalu besar', 'Sila pilih imej kurang daripada 8MB.'); return; }
    try {
      const b64 = await compressImage(file);
      setForm(f => ({ ...f, mainImage: b64 }));
    } catch { toast.error('Gagal memuat naik imej'); }
    e.target.value = '';
  };

  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    try {
      const results = await Promise.all(
        files.map(f => {
          if (f.size > 8 * 1024 * 1024) { toast.error('Fail terlalu besar', `${f.name} melebihi 8MB.`); return null; }
          return compressImage(f);
        })
      );
      const valid = results.filter(Boolean) as string[];
      if (valid.length) setForm(f => ({ ...f, gallery: [...f.gallery, ...valid] }));
    } catch { toast.error('Gagal memuat naik imej'); }
    e.target.value = '';
  };

  useEffect(() => {
    if (!isEditMode) return;
    setIsLoadingCampaign(true);
    campaignApi.get(id)
      .then(campaign => {
        setIsAmendment(campaign.status === 'PINDAAN_DIPERLUKAN');
        setForm({
          title: campaign.title,
          description: campaign.description,
          objectives: campaign.objectives ?? [],
          category: campaign.category as CampaignCategory,
          targetAmount: String(campaign.targetAmount),
          startDate: new Date(campaign.startDate).toISOString().split('T')[0],
          endDate: new Date(campaign.endDate).toISOString().split('T')[0],
          mainImage: campaign.mainImage ?? '',
          gallery: campaign.gallery ?? [],
          videoUrl: campaign.videoUrl ?? '',
          acceptItems: campaign.acceptItems ?? false,
          acceptedItemTypes: campaign.acceptedItemTypes ?? [],
        });
      })
      .catch(() => setApiError('Gagal memuatkan maklumat kempen.'))
      .finally(() => setIsLoadingCampaign(false));
  }, [id, isEditMode]);

  const set = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm(f => ({ ...f, [field]: e.target.value }));

  const setCategory = (e: React.ChangeEvent<HTMLSelectElement>) =>
    setForm(f => ({ ...f, category: e.target.value as CampaignCategory | '' }));

  const validateStep = (step: number): string | null => {
    if (step === 1) {
      if (!form.title.trim()) return 'Sila masukkan tajuk kempen.';
      if (!form.category) return 'Sila pilih kategori kempen.';
      if (!form.description.trim()) return 'Sila masukkan deskripsi kempen.';
    }
    if (step === 2) {
      if (!form.targetAmount || Number(form.targetAmount) <= 0) return 'Sila masukkan sasaran kutipan yang sah.';
      if (!form.startDate) return 'Sila pilih tarikh mula.';
      if (!form.endDate) return 'Sila pilih tarikh tamat.';
      if (new Date(form.endDate) <= new Date(form.startDate)) return 'Tarikh tamat mestilah selepas tarikh mula.';
    }
    return null;
  };

  const goToStep = (step: number) => {
    if (step >= currentStep) return;
    setDirection(-1);
    setStepError('');
    setCurrentStep(step);
  };

  const handleNext = () => {
    const err = validateStep(currentStep);
    if (err) { setStepError(err); return; }
    setStepError('');
    setDirection(1);
    setCurrentStep(s => s + 1);
  };

  const handleBack = () => {
    setStepError('');
    setDirection(-1);
    setCurrentStep(s => s - 1);
  };

  const handleSubmit = async () => {
    setApiError('');
    setIsSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        objectives: form.objectives,
        category: form.category,
        targetAmount: Number(form.targetAmount),
        acceptItems: form.acceptItems,
        acceptedItemTypes: form.acceptItems ? form.acceptedItemTypes : [],
        mainImage: form.mainImage.trim() || undefined,
        gallery: form.gallery,
        videoUrl: form.videoUrl.trim() || undefined,
        startDate: form.startDate,
        endDate: form.endDate,
      };

      if (isEditMode) {
        await campaignApi.update(id, payload);
        toast.success('Kempen dikemas kini', 'Kempen anda telah dihantar semula kepada pentadbir untuk semakan.');
        navigate(`/campaigns/${id}`);
      } else {
        const created = await campaignApi.create(payload);
        toast.success('Kempen berjaya dicipta', 'Kempen anda telah disimpan sebagai draf.');
        navigate(`/campaigns/${created.id}`);
      }
    } catch (err: any) {
      setApiError(err.message || (isEditMode ? 'Gagal mengemaskini kempen. Sila cuba lagi.' : 'Gagal mencipta kempen. Sila cuba lagi.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingCampaign) {
    return <div className="min-h-screen flex items-center justify-center text-neutral-500">Memuatkan...</div>;
  }

  const stepData = STEPS[currentStep - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <div className="container-custom py-12 lg:py-16 max-w-3xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-800 transition-colors mb-4"
          >
            <ChevronLeft size={16} /> {isEditMode ? 'Kembali ke Kempen' : 'Kembali ke Papan Pemuka'}
          </button>
          <h1 className="text-4xl font-display font-bold text-neutral-900 mb-2">
            {isEditMode ? 'Kemaskini Kempen' : 'Cipta Kempen Baru'}
          </h1>
          <p className="text-neutral-600">
            {isEditMode
              ? 'Kemaskini maklumat kempen di bawah. Selepas disimpan, kempen akan dihantar semula kepada pentadbir untuk semakan.'
              : 'Isikan maklumat di bawah untuk mencipta kempen derma baharu bagi organisasi anda. Kempen akan disimpan sebagai draf dan boleh diaktifkan kemudian.'}
          </p>
        </motion.div>

        {/* Step Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-start">
            {STEPS.map((step, idx) => {
              const isCompleted = currentStep > step.id;
              const isActive = currentStep === step.id;
              return (
                <Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => goToStep(step.id)}
                    disabled={!isCompleted}
                    className="flex flex-col items-center gap-2 group min-w-0"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200
                      ${isActive
                        ? 'bg-primary-600 text-white ring-4 ring-primary-100 scale-110'
                        : isCompleted
                          ? 'bg-primary-600 text-white group-hover:scale-105 cursor-pointer'
                          : 'bg-neutral-100 text-neutral-400 cursor-default'}`}
                    >
                      {isCompleted ? <Check size={16} /> : step.id}
                    </div>
                    <span className={`text-xs font-medium hidden sm:block text-center leading-tight transition-colors
                      ${isActive ? 'text-primary-700 font-semibold' : isCompleted ? 'text-neutral-600' : 'text-neutral-400'}`}>
                      {step.label}
                    </span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-3 mt-5 rounded-full transition-colors duration-300
                      ${currentStep > step.id ? 'bg-primary-500' : 'bg-neutral-200'}`}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </motion.div>

        {/* Step Content */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              <Card className="space-y-5">
                <SectionHeader
                  icon={stepData.icon}
                  iconBg={stepData.iconBg}
                  iconColor={stepData.iconColor}
                  title={stepData.label}
                  subtitle={stepData.subtitle}
                />

                {currentStep === 1 && (
                  <>
                    <Input
                      label="Tajuk Kempen"
                      placeholder="Cth: Bantuan Peralatan Pembelajaran untuk Kanak-kanak OKU"
                      value={form.title}
                      onChange={set('title')}
                      required
                      maxLength={300}
                      leftIcon={<FileText size={16} />}
                    />

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Kategori <span className="text-red-500">*</span>
                      </label>
                      <select className="input" value={form.category} onChange={setCategory}>
                        <option value="">Pilih Kategori</option>
                        {CATEGORY_OPTIONS.map(c => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Deskripsi <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        rows={5}
                        className="input resize-none"
                        placeholder="Terangkan latar belakang, keperluan dan kumpulan sasaran kempen ini..."
                        value={form.description}
                        onChange={set('description')}
                      />
                    </div>

                    <TagInput
                      label="Objektif Kempen (pilihan)"
                      placeholder="Cth: Membeli 20 unit kerusi roda"
                      helperText='Taip objektif dan tekan Enter atau "Tambah" untuk menambahnya ke senarai'
                      values={form.objectives}
                      onChange={v => setForm(f => ({ ...f, objectives: v }))}
                    />
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    <Input
                      label="Sasaran Kutipan (RM)"
                      type="number"
                      placeholder="Cth: 50000"
                      value={form.targetAmount}
                      onChange={set('targetAmount')}
                      required
                      min={1}
                      leftIcon={<Target size={16} />}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Tarikh Mula"
                        type="date"
                        value={form.startDate}
                        onChange={set('startDate')}
                        required
                        leftIcon={<Calendar size={16} />}
                      />
                      <Input
                        label="Tarikh Tamat"
                        type="date"
                        value={form.endDate}
                        onChange={set('endDate')}
                        required
                        leftIcon={<Calendar size={16} />}
                      />
                    </div>
                  </>
                )}

                {currentStep === 3 && (
                  <>
                    {/* Main image */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">Imej Utama (pilihan)</label>
                      {form.mainImage ? (
                        <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-50">
                          <img src={form.mainImage} alt="Imej utama" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setForm(f => ({ ...f, mainImage: '' }))}
                            className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-lg shadow text-neutral-500 hover:text-red-500 transition-colors"
                            aria-label="Buang imej"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Input
                            placeholder="https://... (URL imej)"
                            value={form.mainImage}
                            onChange={set('mainImage')}
                            leftIcon={<ImageIcon size={16} />}
                          />
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-px bg-neutral-200" />
                            <span className="text-xs text-neutral-400">atau</span>
                            <div className="flex-1 h-px bg-neutral-200" />
                          </div>
                          <input ref={mainImageRef} type="file" accept="image/*" className="hidden" onChange={handleMainImageFile} />
                          <button
                            type="button"
                            onClick={() => mainImageRef.current?.click()}
                            className="w-full flex flex-col items-center gap-2 border-2 border-dashed border-neutral-300 hover:border-primary-400 rounded-2xl py-6 text-neutral-500 hover:text-primary-600 transition-colors"
                          >
                            <Upload size={22} />
                            <span className="text-sm font-medium">Muat naik dari fail</span>
                            <span className="text-xs text-neutral-400">JPG, PNG, WebP — maks 8MB</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Video — URL only */}
                    <div>
                      <Input
                        label="URL Video (pilihan)"
                        placeholder="https://youtube.com/... atau https://vimeo.com/..."
                        value={form.videoUrl}
                        onChange={set('videoUrl')}
                        leftIcon={<Link2 size={16} />}
                      />
                      <p className="mt-1 text-xs text-neutral-400">Gunakan pautan YouTube atau Vimeo. Muat naik fail video tidak disokong.</p>
                    </div>

                    {/* Gallery */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">Galeri Imej Tambahan (pilihan)</label>

                      <div className="flex gap-2 mb-2">
                        <GalleryUrlInput
                          onAdd={url => setForm(f => ({ ...f, gallery: [...f.gallery, url] }))}
                        />
                        <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryFile} />
                        <Button type="button" variant="outline" leftIcon={<Upload size={14} />} onClick={() => galleryRef.current?.click()}>
                          Fail
                        </Button>
                      </div>
                      <p className="text-xs text-neutral-400 mb-3">Tambah pautan URL atau muat naik fail imej (boleh pilih berbilang).</p>

                      {form.gallery.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                          {form.gallery.map((src, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50">
                              {src.startsWith('data:') || src.startsWith('http') ? (
                                <img src={src} alt={`Galeri ${idx + 1}`} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400 p-1 break-all">{src}</div>
                              )}
                              <button
                                type="button"
                                onClick={() => setForm(f => ({ ...f, gallery: f.gallery.filter((_, i) => i !== idx) }))}
                                className="absolute top-1 right-1 p-1 bg-white/90 hover:bg-white rounded-md shadow text-neutral-500 hover:text-red-500 transition-colors"
                                aria-label="Buang"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}

                {currentStep === 4 && (
                  <>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-1 w-5 h-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-400"
                        checked={form.acceptItems}
                        onChange={e => setForm(f => ({ ...f, acceptItems: e.target.checked }))}
                      />
                      <span>
                        <span className="block font-medium text-neutral-800">Terima sumbangan barangan</span>
                        <span className="block text-sm text-neutral-500">
                          Aktifkan jika penderma boleh menyumbang barangan (bukan tunai sahaja) untuk kempen ini.
                        </span>
                      </span>
                    </label>

                    {form.acceptItems && (
                      <TagInput
                        label="Jenis Barangan Diterima"
                        placeholder="Cth: Kerusi roda, Tongkat, Alat bantu dengar"
                        helperText="Senaraikan jenis barangan yang diterima untuk kempen ini"
                        values={form.acceptedItemTypes}
                        onChange={v => setForm(f => ({ ...f, acceptedItemTypes: v }))}
                      />
                    )}
                  </>
                )}
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Step error */}
        {stepError && (
          <motion.div
            key={stepError}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-3"
            role="alert"
          >
            {stepError}
          </motion.div>
        )}

        {/* API error */}
        {apiError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-3"
            role="alert"
          >
            {apiError}
          </motion.div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            leftIcon={<ChevronLeft size={16} />}
            onClick={currentStep === 1
              ? () => navigate(isEditMode ? `/campaigns/${id}` : '/org/dashboard')
              : handleBack}
          >
            {currentStep === 1 ? 'Batal' : 'Sebelumnya'}
          </Button>

          <div className="flex items-center gap-4">
            <span className="text-xs text-neutral-400 hidden sm:block">
              Langkah {currentStep} / {TOTAL_STEPS}
            </span>

            {currentStep < TOTAL_STEPS ? (
              <Button
                type="button"
                variant="primary"
                rightIcon={<ChevronRight size={16} />}
                onClick={handleNext}
              >
                Seterusnya
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                isLoading={isSubmitting}
                rightIcon={<Check size={16} />}
                onClick={handleSubmit}
              >
                {isEditMode ? (isAmendment ? 'Simpan & Hantar Semula' : 'Simpan') : 'Cipta Kempen'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Helper components ────────────────────────────────────────────────────────

interface SectionHeaderProps {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
}

const SectionHeader = ({ icon: Icon, iconBg, iconColor, title, subtitle }: SectionHeaderProps) => (
  <div className="flex items-center gap-3">
    <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center shrink-0`}>
      <Icon size={20} className={iconColor} />
    </div>
    <div>
      <h2 className="text-xl font-display font-bold text-neutral-900">{title}</h2>
      <p className="text-sm text-neutral-500">{subtitle}</p>
    </div>
  </div>
);

interface TagInputProps {
  label: string;
  placeholder?: string;
  helperText?: string;
  values: string[];
  onChange: (values: string[]) => void;
}

const TagInput = ({ label, placeholder, helperText, values, onChange }: TagInputProps) => {
  const [draft, setDraft] = useState('');

  const add = () => {
    const value = draft.trim();
    if (value && !values.includes(value)) onChange([...values, value]);
    setDraft('');
  };

  const remove = (index: number) => onChange(values.filter((_, i) => i !== index));

  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700 mb-2">{label}</label>
      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder={placeholder}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
        />
        <Button type="button" variant="outline" onClick={add}>Tambah</Button>
      </div>
      {helperText && <p className="mt-1 text-sm text-neutral-500">{helperText}</p>}
      {values.length > 0 && (
        <ul className="mt-3 space-y-2">
          {values.map((value, index) => (
            <li
              key={`${value}-${index}`}
              className="flex items-center justify-between gap-2 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm text-neutral-700"
            >
              <span className="break-words">{value}</span>
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-neutral-400 hover:text-red-500 transition-colors shrink-0"
                aria-label={`Buang ${value}`}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
