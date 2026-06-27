import { motion } from 'framer-motion';
import { Heart, Users, ShieldCheck, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const values = [
  {
    icon: Heart,
    title: 'Belas Ihsan',
    description: 'Setiap sumbangan, besar atau kecil, membawa perubahan nyata kepada kehidupan komuniti OKU.',
  },
  {
    icon: ShieldCheck,
    title: 'Amanah & Telus',
    description: 'Setiap sen yang disumbangkan diurus dengan penuh amanah dan boleh disemak oleh penyumbang.',
  },
  {
    icon: Users,
    title: 'Inklusif',
    description: 'Platform ini direka untuk semua — penderma individu mahupun organisasi NGO yang berdedikasi.',
  },
  {
    icon: Target,
    title: 'Berfokus',
    description: 'Kami menumpukan sepenuh perhatian kepada golongan Orang Kurang Upaya (OKU) di Malaysia.',
  },
];

const steps = [
  { number: '01', title: 'NGO Daftar & Cipta Kempen', description: 'Organisasi berdaftar mencipta kempen dengan matlamat dan had masa yang jelas.' },
  { number: '02', title: 'Penderma Menyumbang', description: 'Individu menyemak kempen dan membuat sumbangan dengan selamat melalui platform.' },
  { number: '03', title: 'Dana Diurus & Disalur', description: 'Dana dikumpul dan disalurkan terus kepada program yang membantu golongan OKU.' },
];

export const AboutPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <motion.div
          className="container-custom relative z-10 py-24 text-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="flex justify-center mb-6">
            <img src="/logo/spoku-open-circle-256x256.webp" alt="SPOKU" className="w-20 h-20" />
          </motion.div>
          <motion.h1 variants={itemVariants} className="text-4xl md:text-5xl font-display font-bold mb-4">
            Tentang SPOKU
          </motion.h1>
          <motion.p variants={itemVariants} className="text-lg md:text-xl text-primary-100 max-w-2xl mx-auto leading-relaxed">
            Sistem Pengurusan Badan Bukan Kerajaan untuk golongan Orang Kurang Upaya — menjembatani jarak antara penyumbang dan mereka yang memerlukan.
          </motion.p>
        </motion.div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <motion.div
          className="container-custom max-w-3xl text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.h2 variants={itemVariants} className="text-3xl font-display font-bold text-neutral-900 mb-6">
            Misi Kami
          </motion.h2>
          <motion.p variants={itemVariants} className="text-neutral-600 text-lg leading-relaxed mb-4">
            SPOKU wujud untuk memastikan setiap organisasi NGO yang menjaga kebajikan OKU di Malaysia mempunyai akses kepada platform pengurusan kempen yang mudah, selamat, dan telus.
          </motion.p>
          <motion.p variants={itemVariants} className="text-neutral-500 leading-relaxed">
            Kami percaya bahawa teknologi boleh menghubungkan hati yang ingin membantu dengan tangan yang memerlukan sokongan — tanpa halangan birokrasi yang rumit.
          </motion.p>
        </motion.div>
      </section>

      {/* Values */}
      <section className="py-20 bg-neutral-50">
        <motion.div
          className="container-custom"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.h2 variants={itemVariants} className="text-3xl font-display font-bold text-neutral-900 text-center mb-12">
            Nilai Teras Kami
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => (
              <motion.div
                key={v.title}
                variants={itemVariants}
                className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 text-center"
              >
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <v.icon size={24} className="text-primary-600" />
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">{v.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <motion.div
          className="container-custom"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.h2 variants={itemVariants} className="text-3xl font-display font-bold text-neutral-900 text-center mb-12">
            Cara Ia Berfungsi
          </motion.h2>
          <div className="max-w-3xl mx-auto space-y-8">
            {steps.map((s, i) => (
              <motion.div
                key={s.number}
                variants={itemVariants}
                className="flex items-start gap-6"
              >
                <div className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center font-display font-bold text-lg flex-shrink-0">
                  {s.number}
                </div>
                <div className="pt-1">
                  <h3 className="font-semibold text-neutral-900 text-lg mb-1">{s.title}</h3>
                  <p className="text-neutral-500 leading-relaxed">{s.description}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="absolute" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary-600 text-white text-center">
        <motion.div
          className="container-custom max-w-xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.h2 variants={itemVariants} className="text-3xl font-display font-bold mb-4">
            Sertai Kami Hari Ini
          </motion.h2>
          <motion.p variants={itemVariants} className="text-primary-100 mb-8 leading-relaxed">
            Sama ada anda seorang penderma atau wakil NGO, SPOKU sedia membantu anda membuat perbezaan.
          </motion.p>
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" variant="secondary">
                Daftar Sekarang
              </Button>
            </Link>
            <Link to="/campaigns">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Lihat Kempen
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
};
