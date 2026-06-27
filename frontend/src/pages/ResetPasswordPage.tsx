import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { auth } from '../services/api';
import { toast } from '../store/toastStore';

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

const PASSWORD_RULES = [
  { label: 'Minimum 8 aksara', test: (p: string) => p.length >= 8 },
  { label: 'Sekurang-kurangnya 1 huruf besar (A–Z)', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Sekurang-kurangnya 1 nombor (0–9)', test: (p: string) => /[0-9]/.test(p) },
];

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) navigate('/forgot-password', { replace: true });
  }, [token, navigate]);

  const passwordValid = PASSWORD_RULES.every((r) => r.test(newPassword));

  const validate = () => {
    const errs: typeof errors = {};
    if (!passwordValid) errs.newPassword = 'Kata laluan tidak memenuhi syarat';
    if (newPassword !== confirmPassword) errs.confirmPassword = 'Kata laluan tidak sepadan';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await auth.resetPassword(token, newPassword);
      toast.success('Kata laluan dikemaskini', 'Sila log masuk dengan kata laluan baharu anda.');
      navigate('/login', { replace: true });
    } catch (err: any) {
      const msg = err?.message ?? 'Pautan tidak sah atau telah tamat tempoh.';
      setErrors({ newPassword: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden">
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

      <div className="w-full max-w-md relative z-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
          }}
        >
          <Card className="w-full shadow-hard">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
              }}
            >
              <motion.div variants={itemVariants} className="mb-8">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-full flex items-center justify-center mb-4 shadow">
                  <Lock size={28} className="text-white" />
                </div>
                <h2 className="text-3xl text-neutral-900 mb-2">Kata Laluan Baharu</h2>
                <p className="text-neutral-600">Tetapkan kata laluan baharu untuk akaun anda.</p>
              </motion.div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div variants={itemVariants}>
                  <Input
                    type={showNew ? 'text' : 'password'}
                    label="Kata Laluan Baharu"
                    placeholder="Masukkan kata laluan baharu"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errors.newPassword) setErrors({ ...errors, newPassword: undefined });
                    }}
                    leftIcon={<Lock size={18} />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="text-neutral-400 hover:text-neutral-600 transition-colors"
                      >
                        {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    }
                    error={errors.newPassword}
                    disabled={isSubmitting}
                    required
                  />

                  {/* Password strength rules */}
                  {newPassword.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {PASSWORD_RULES.map((rule) => {
                        const pass = rule.test(newPassword);
                        return (
                          <li key={rule.label} className={`flex items-center gap-2 text-xs ${pass ? 'text-green-600' : 'text-neutral-400'}`}>
                            {pass ? <CheckCircle size={12} /> : <XCircle size={12} />}
                            {rule.label}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Input
                    type={showConfirm ? 'text' : 'password'}
                    label="Sahkan Kata Laluan"
                    placeholder="Masukkan semula kata laluan"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
                    }}
                    leftIcon={<Lock size={18} />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="text-neutral-400 hover:text-neutral-600 transition-colors"
                      >
                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    }
                    error={errors.confirmPassword}
                    disabled={isSubmitting}
                    required
                  />
                </motion.div>

                <motion.div variants={itemVariants} className="pt-2">
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    isLoading={isSubmitting}
                    disabled={isSubmitting || !passwordValid}
                    rightIcon={!isSubmitting && <ArrowRight size={20} />}
                  >
                    {isSubmitting ? 'Menyimpan...' : 'Tetapkan Kata Laluan'}
                  </Button>
                </motion.div>
              </form>

              <motion.div variants={itemVariants} className="mt-6 text-center">
                <Link to="/login" className="text-sm text-neutral-500 hover:text-primary-600 transition-colors">
                  Kembali ke Log Masuk
                </Link>
              </motion.div>
            </motion.div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
