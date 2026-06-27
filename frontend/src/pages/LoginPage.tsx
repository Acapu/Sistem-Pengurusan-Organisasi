import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuthStore } from '../store/authStore';
import { toast } from '../store/toastStore';

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email) {
      newErrors.email = 'E-mel diperlukan';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Format e-mel tidak sah';
    }
    if (!password) {
      newErrors.password = 'Kata laluan diperlukan';
    } else if (password.length < 6) {
      newErrors.password = 'Kata laluan minimum 6 aksara';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      await login(email, password, rememberMe);
      const { user } = useAuthStore.getState();
      const role = user?.role;
      toast.success('Log masuk berjaya', `Selamat datang kembali, ${user?.name ?? ''}!`);
      navigate(
        role === 'ADMIN' || role === 'SUPER_ADMIN' ? '/admin/dashboard' :
        role === 'ORG_MANAGER' ? '/org/dashboard' : '/dashboard'
      );
    } catch {
      toast.error('Log masuk gagal', 'E-mel atau kata laluan tidak tepat. Sila cuba lagi.');
      setErrors({ email: 'E-mel atau kata laluan salah' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel ─────────────────────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-2/5 relative flex-col bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-600 overflow-hidden">

        {/* Subtle dot-grid texture overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Decorative blurred blobs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />

        {/* Brand tag — top left */}
        <div className="relative z-10 p-10">
          <p className="text-white font-display font-bold text-2xl tracking-tight">SPOKU</p>
          <p className="text-white/60 text-xs mt-0.5">Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
        </div>

        {/* Centred content */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-12 pb-16 text-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-8 shadow-lg">
            <Lock size={40} className="text-white" />
          </div>
          <h2 className="text-4xl font-display font-bold text-white mb-4">Selamat Datang</h2>
          <p className="text-white/75 text-lg leading-relaxed max-w-sm">
            Log masuk ke akaun anda untuk meneruskan perjalanan menderma dan memberi impak positif kepada golongan OKU.
          </p>
        </div>
      </div>

      {/* ── Right panel — login form ────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center bg-primary-50/40 px-6 py-12 overflow-y-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
          }}
          className="w-full max-w-md"
        >
          {/* Mobile brand (shown only when left panel is hidden) */}
          <motion.div variants={itemVariants} className="lg:hidden text-center mb-8">
            <p className="text-primary-600 font-display font-bold text-2xl">SPOKU</p>
          </motion.div>

          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-neutral-900 mb-2">Log Masuk</h2>
            <p className="text-neutral-600">
              Belum mempunyai akaun?{' '}
              <Link to="/register" className="text-primary-600 font-semibold hover:text-primary-700 transition-colors">
                Daftar di sini
              </Link>
            </p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <motion.div variants={itemVariants}>
              <Input
                type="email"
                label="Email"
                placeholder="nama@contoh.com"
                value={email}
                onChange={e => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: undefined }); }}
                leftIcon={<Mail size={18} />}
                error={errors.email}
                disabled={isSubmitting}
                required
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Input
                type={showPassword ? 'text' : 'password'}
                label="Kata Laluan"
                placeholder="Masukkan kata laluan anda"
                value={password}
                onChange={e => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: undefined }); }}
                leftIcon={<Lock size={18} />}
                rightIcon={
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-neutral-400 hover:text-neutral-600 transition-colors">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
                error={errors.password}
                disabled={isSubmitting}
                required
              />
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  disabled={isSubmitting}
                  className="w-4 h-4 rounded border-2 border-neutral-300 text-primary-600 focus:ring-2 focus:ring-primary-100 cursor-pointer"
                />
                <span className="text-sm text-neutral-600 group-hover:text-neutral-700 transition-colors">Ingat saya</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors">
                Lupa kata laluan?
              </Link>
            </motion.div>

            <motion.div variants={itemVariants} className="pt-4">
              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                rightIcon={!isSubmitting && <ArrowRight size={20} />}
              >
                {isSubmitting ? 'Sedang Log Masuk...' : 'Log Masuk'}
              </Button>
            </motion.div>
          </form>

          <motion.p variants={itemVariants} className="text-xs text-neutral-500 text-center mt-6">
            Dengan log masuk, anda bersetuju dengan{' '}
            <a href="#" className="text-primary-600 hover:underline">Terma & Syarat</a> kami
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};
