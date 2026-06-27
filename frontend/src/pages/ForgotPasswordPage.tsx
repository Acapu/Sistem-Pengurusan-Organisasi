import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { auth } from '../services/api';

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('E-mel diperlukan');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Format e-mel tidak sah');
      return;
    }

    setIsSubmitting(true);
    try {
      await auth.forgotPassword(email);
      setSent(true);
    } catch {
      // Still show success to prevent email enumeration
      setSent(true);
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
              {sent ? (
                <motion.div variants={itemVariants} className="text-center py-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={32} className="text-green-600" />
                  </div>
                  <h2 className="text-2xl text-neutral-900 mb-2">Semak E-mel Anda</h2>
                  <p className="text-neutral-600 mb-6">
                    Jika e-mel <strong>{email}</strong> berdaftar, anda akan menerima pautan untuk menetapkan semula kata laluan dalam masa beberapa minit.
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700 transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Kembali ke Log Masuk
                  </Link>
                </motion.div>
              ) : (
                <>
                  <motion.div variants={itemVariants} className="mb-8">
                    <h2 className="text-3xl text-neutral-900 mb-2">Lupa Kata Laluan?</h2>
                    <p className="text-neutral-600">
                      Masukkan e-mel anda dan kami akan menghantar pautan untuk menetapkan semula kata laluan.
                    </p>
                  </motion.div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <motion.div variants={itemVariants}>
                      <Input
                        type="email"
                        label="Alamat E-mel"
                        placeholder="nama@contoh.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        leftIcon={<Mail size={18} />}
                        error={error}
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
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'Menghantar...' : 'Hantar Pautan Reset'}
                      </Button>
                    </motion.div>
                  </form>

                  <motion.div variants={itemVariants} className="mt-6 text-center">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-primary-600 transition-colors"
                    >
                      <ArrowLeft size={16} />
                      Kembali ke Log Masuk
                    </Link>
                  </motion.div>
                </>
              )}
            </motion.div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
