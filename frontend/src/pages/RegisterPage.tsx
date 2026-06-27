import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  User,
  Phone,
  Building2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Users,
  Info,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { useAuthStore } from '../store/authStore';
import { toast } from '../store/toastStore';
import type { UserRole } from '../types';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
};

const exitVariants = {
  exit: {
    opacity: 0,
    x: -20,
    transition: {
      duration: 0.3,
    },
  },
};

const PASSWORD_RULES = [
  { label: 'Minimum 8 aksara', test: (p: string) => p.length >= 8 },
  { label: 'Sekurang-kurangnya 1 huruf besar (A–Z)', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Sekurang-kurangnya 1 nombor (0–9)', test: (p: string) => /[0-9]/.test(p) },
  { label: 'Sekurang-kurangnya 1 simbol (cth: @#$!%)', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

const isPasswordValid = (p: string) => PASSWORD_RULES.every((r) => r.test(p));

// Accept +60XXXXXXXXX or 0XXXXXXXXX (stripping spaces/dashes first)
import { isValidPhone, normalizePhone } from '../utils/phone';

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  phone: string;
  agreeTerms: boolean;
}

const initialFormData: FormData = {
  email: '',
  password: '',
  confirmPassword: '',
  name: '',
  phone: '',
  agreeTerms: false,
};

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();

  const [step, setStep] = useState<'type' | 'form'>('type');
  const [accountType, setAccountType] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const handleTypeSelect = (type: UserRole) => {
    setAccountType(type);
    setStep('form');
  };

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Partial<FormData> = {};

    if (!formData.email) {
      newErrors.email = 'Emel diperlukan';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format emel tidak sah';
    }

    if (!formData.password) {
      newErrors.password = 'Kata laluan diperlukan';
    } else if (!isPasswordValid(formData.password)) {
      newErrors.password = 'Kata laluan tidak memenuhi semua keperluan di bawah';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Pengesahan kata laluan diperlukan';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Kata laluan tidak sepadan';
    }

    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'Anda perlu bersetuju dengan terma dan syarat';
    }

    if (!formData.name) {
      newErrors.name = 'Nama penuh diperlukan';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Nama perlu sekurang-kurangnya 3 aksara';
    }

    if (!formData.phone) {
      newErrors.phone = 'Nombor telefon diperlukan';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Format tidak sah. Gunakan 01XXXXXXXX atau +601XXXXXXXX';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: accountType || 'PUBLIC',
        phone: formData.phone ? normalizePhone(formData.phone) : undefined,
      });
      toast.success('Pendaftaran berjaya!', `Selamat datang, ${formData.name}! Akaun anda telah dicipta.`);
      navigate(accountType === 'ORG_MANAGER' ? '/org/dashboard' : '/dashboard');
    } catch {
      toast.error('Pendaftaran gagal', 'Sila semak maklumat anda dan cuba lagi.');
      setErrors({ email: 'Gagal mendaftar. Sila cuba lagi.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToType = () => {
    setStep('type');
    setAccountType(null);
    setFormData(initialFormData);
    setErrors({});
    setPasswordTouched(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
        />
      </div>

      <div className="w-full max-w-2xl relative z-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Progress indicator */}
          <motion.div
            variants={itemVariants}
            className="mb-8 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <div
                className={`h-2 w-12 rounded-full transition-all ${
                  step === 'type' ? 'bg-primary-500' : 'bg-primary-300'
                }`}
              />
              <div
                className={`h-2 w-12 rounded-full transition-all ${
                  step === 'form' ? 'bg-primary-500' : 'bg-neutral-200'
                }`}
              />
            </div>
            <p className="text-sm text-neutral-600">
              {step === 'type' ? 'Langkah 1: Pilih Jenis Akaun' : 'Langkah 2: Isi Maklumat'}
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {step === 'type' ? (
              // Step 1: Account Type Selection
              <motion.div
                key="type-step"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={exitVariants}
              >
                <Card className="w-full shadow-hard">
                  <motion.div
                    variants={{
                      hidden: { opacity: 0 },
                      visible: {
                        opacity: 1,
                        transition: { staggerChildren: 0.1, delayChildren: 0.1 },
                      },
                    }}
                    initial="hidden"
                    animate="visible"
                  >
                    <motion.div variants={itemVariants} className="mb-8">
                      <h2 className="text-3xl md:text-4xl text-neutral-900 mb-2">
                        Daftar Akaun SPOKU
                      </h2>
                      <p className="text-neutral-600">
                        Pilih jenis akaun untuk memulakan perjalanan anda bersama SPOKU.
                      </p>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6"
                    >
                      {/* Public User Option */}
                      <motion.button
                        type="button"
                        onClick={() => handleTypeSelect('PUBLIC')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="group"
                      >
                        <Card interactive className="h-full text-left hover:shadow-hard">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Users size={28} className="text-primary-600" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors">
                                Pengguna Awam
                              </h3>
                              <p className="text-xs text-neutral-500">Penderma</p>
                            </div>
                            <CheckCircle2 size={20} className="text-neutral-300 group-hover:text-primary-500 transition-colors" />
                          </div>
                          <p className="text-sm text-neutral-600 leading-relaxed">
                            Saya ingin membuat sumbangan dan menyokong kempen.
                          </p>
                        </Card>
                      </motion.button>

                      {/* Organization Manager Option */}
                      <motion.button
                        type="button"
                        onClick={() => handleTypeSelect('ORG_MANAGER')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="group"
                      >
                        <Card interactive className="h-full text-left hover:shadow-hard">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Building2 size={28} className="text-primary-600" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors">
                                Pengurus Organisasi
                              </h3>
                              <p className="text-xs text-neutral-500">Pengurus Kempen</p>
                            </div>
                            <CheckCircle2 size={20} className="text-neutral-300 group-hover:text-primary-500 transition-colors" />
                          </div>
                          <p className="text-sm text-neutral-600 leading-relaxed">
                            Saya mewakili NGO dan ingin mengurus kempen.
                          </p>
                        </Card>
                      </motion.button>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      className="text-center text-sm text-neutral-600"
                    >
                      Sudah ada akaun?{' '}
                      <Link
                        to="/login"
                        className="text-primary-600 font-semibold hover:text-primary-700 transition-colors"
                      >
                        Log masuk di sini
                      </Link>
                    </motion.div>
                  </motion.div>
                </Card>
              </motion.div>
            ) : (
              // Step 2: Registration Form
              <motion.div
                key="form-step"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={exitVariants}
              >
                <Card className="w-full shadow-hard">
                  <form onSubmit={handleRegister}>
                    <motion.div
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: { staggerChildren: 0.08, delayChildren: 0.1 },
                        },
                      }}
                      initial="hidden"
                      animate="visible"
                    >
                      {/* Header */}
                      <motion.div variants={itemVariants} className="mb-8">
                        <h2 className="text-3xl md:text-4xl text-neutral-900 mb-2">
                          Maklumat Akaun
                        </h2>
                        <p className="text-neutral-600">
                          Lengkapkan maklumat anda untuk menyelesaikan pendaftaran
                        </p>
                      </motion.div>

                      {/* ORG_MANAGER notice */}
                      {accountType === 'ORG_MANAGER' && (
                        <motion.div
                          variants={itemVariants}
                          className="flex items-start gap-3 bg-primary-50 border border-primary-200 rounded-xl p-4 mb-6"
                        >
                          <Info size={18} className="text-primary-600 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-primary-700 leading-relaxed">
                            Selepas akaun anda berjaya didaftarkan, anda boleh mendaftarkan maklumat organisasi anda melalui papan pemuka.
                          </p>
                        </motion.div>
                      )}

                      {/* Form Fields */}
                      <motion.div variants={itemVariants} className="space-y-5 mb-6">
                        <Input
                          type="text"
                          label="Nama Penuh"
                          placeholder="Masukkan nama penuh anda"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          leftIcon={<User size={18} />}
                          error={errors.name}
                          disabled={isSubmitting}
                          required
                        />

                        <Input
                          type="email"
                          label="Alamat Emel"
                          placeholder="nama@contoh.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          leftIcon={<Mail size={18} />}
                          error={errors.email}
                          disabled={isSubmitting}
                          required
                        />

                        <Input
                          type="tel"
                          label="Nombor Telefon"
                          placeholder="Cth: 0123456789"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          leftIcon={<Phone size={18} />}
                          error={errors.phone}
                          helperText="Format: 01XXXXXXXX atau +601XXXXXXXX"
                          disabled={isSubmitting}
                          required
                        />

                        <div>
                          <Input
                            type="password"
                            label="Kata Laluan"
                            placeholder="Cipta kata laluan yang kuat"
                            value={formData.password}
                            onChange={(e) => {
                              handleInputChange('password', e.target.value);
                              setPasswordTouched(true);
                            }}
                            leftIcon={<Lock size={18} />}
                            error={errors.password}
                            disabled={isSubmitting}
                            required
                          />
                          {/* Password requirements checklist */}
                          {passwordTouched && (
                            <ul className="mt-2 space-y-1" aria-label="Keperluan kata laluan">
                              {PASSWORD_RULES.map((rule) => {
                                const passed = rule.test(formData.password);
                                return (
                                  <li
                                    key={rule.label}
                                    className={`flex items-center gap-1.5 text-xs transition-colors ${
                                      passed ? 'text-green-600' : 'text-neutral-400'
                                    }`}
                                  >
                                    {passed
                                      ? <CheckCircle2 size={13} aria-hidden="true" />
                                      : <XCircle size={13} aria-hidden="true" />}
                                    <span>{rule.label}</span>
                                    <span className="sr-only">{passed ? '(dipenuhi)' : '(belum dipenuhi)'}</span>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>

                        <Input
                          type="password"
                          label="Sahkan Kata Laluan"
                          placeholder="Ulang kata laluan anda"
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          leftIcon={<Lock size={18} />}
                          error={errors.confirmPassword}
                          disabled={isSubmitting}
                          required
                        />
                      </motion.div>

                      {/* Terms Checkbox */}
                      <motion.div variants={itemVariants} className="mb-8">
                        <label className="flex items-start gap-3 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={formData.agreeTerms}
                            onChange={(e) => handleInputChange('agreeTerms', e.target.checked)}
                            disabled={isSubmitting}
                            className="mt-1 w-4 h-4 rounded border-2 border-neutral-300 text-primary-600 focus:ring-2 focus:ring-primary-100 cursor-pointer"
                            required
                          />
                          <span className="text-sm text-neutral-600 group-hover:text-neutral-700 transition-colors leading-relaxed">
                            Saya bersetuju dengan{' '}
                            <a href="#" className="text-primary-600 hover:underline">
                              Terma &amp; Syarat
                            </a>{' '}
                            dan{' '}
                            <a href="#" className="text-primary-600 hover:underline">
                              Dasar Privasi
                            </a>
                          </span>
                        </label>
                        {errors.agreeTerms && (
                          <p className="mt-2 text-sm text-red-500">{errors.agreeTerms}</p>
                        )}
                      </motion.div>

                      {/* Action Buttons */}
                      <motion.div variants={itemVariants} className="flex gap-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          className="flex-1"
                          onClick={handleBackToType}
                          disabled={isSubmitting}
                          leftIcon={<ArrowLeft size={20} />}
                        >
                          Kembali
                        </Button>
                        <Button
                          type="submit"
                          size="lg"
                          className="flex-1"
                          isLoading={isSubmitting}
                          disabled={isSubmitting}
                          rightIcon={!isSubmitting && <ArrowRight size={20} />}
                        >
                          {isSubmitting ? 'Mendaftar...' : 'Daftar'}
                        </Button>
                      </motion.div>

                      {/* Sign in link */}
                      <motion.p
                        variants={itemVariants}
                        className="text-sm text-neutral-600 text-center mt-6"
                      >
                        Sudah ada akaun?{' '}
                        <Link
                          to="/login"
                          className="text-primary-600 font-semibold hover:text-primary-700 transition-colors"
                        >
                          Log masuk di sini
                        </Link>
                      </motion.p>
                    </motion.div>
                  </form>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};
