import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  Zap,
  Users,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  Package,
  // Handshake,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { useNavigate } from 'react-router-dom';
import { Campaign } from '../types';
import { dashboard } from '../services/api';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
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

const floatingVariants = {
  float: {
    y: [0, -20, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};


const steps = [
  {
    number: '01',
    title: 'Pilih Program OKU',
    description: 'Cari program bantuan OKU yang sesuai daripada pelbagai kategori seperti mobiliti, pemulihan, dan pendidikan.',
    icon: Heart,
  },
  {
    number: '02',
    title: 'Hulurkan Bantuan',
    description: 'Dermakan wang tunai atau peralatan bantuan seperti kerusi roda, tongkat, dan alat bantu dengar.',
    // icon: Handshake,
  },
  {
    number: '03',
    title: 'Ubah Kehidupan OKU',
    description: 'Saksikan bagaimana sumbangan anda membantu golongan OKU menjalani kehidupan yang lebih bermakna.',
    icon: Zap,
  },
];

const features = [
  {
    icon: Package,
    title: 'Derma Peralatan OKU',
    description:
      'Sumbangkan wang tunai atau peralatan bantuan OKU seperti kerusi roda, tongkat, alat bantu dengar, dan banyak lagi.',
  },
  {
    icon: Users,
    title: 'Komuniti Penyayang OKU',
    description:
      'Sertai ribuan penyokong yang prihatin terhadap kebajikan OKU. Bersama-sama kita membina masyarakat inklusif.',
  },
  {
    icon: TrendingUp,
    title: 'Jejak Impak Anda',
    description:
      'Pantau kemajuan setiap program OKU secara masa nyata. Lihat sendiri bagaimana sumbangan anda membantu.',
  },
  {
    icon: CheckCircle,
    title: 'Organisasi OKU Berdaftar',
    description:
      'Semua organisasi OKU telah disahkan oleh JKM. Sumbangan anda selamat dan sampai kepada yang memerlukan.',
  },
];

const stats = [
  { label: 'OKU Dibantu', value: '15K+', icon: Heart },
  { label: 'Program Aktif', value: '500+', icon: Zap },
  { label: 'Penyokong OKU', value: '50K+', icon: Users },
  { label: 'Dana Terkumpul', value: 'RM5J+', icon: TrendingUp },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const [featuredCampaigns, setFeaturedCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    dashboard.recommendedCampaigns()
      .then(setFeaturedCampaigns)
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 pb-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
            className="absolute bottom-20 right-10 w-72 h-72 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge variant="info" className="mb-6 inline-block">
              Bersama Menyokong Golongan OKU
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mb-6 text-neutral-900"
          >
            Bantu Golongan OKU,
            <span className="text-gradient"> Bina Masa Depan</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-neutral-600 mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            Platform sumbangan untuk golongan Orang Kurang Upaya (OKU). Bantu mereka mendapat peralatan, pendidikan, dan peluang pekerjaan yang sewajarnya.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              size="lg"
              onClick={() => navigate('/campaigns')}
              rightIcon={<ArrowRight size={20} />}
            >
              Bantu OKU Sekarang
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/login')}
            >
              Daftar Organisasi OKU
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Featured Campaigns Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-neutral-50 to-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="mb-4 text-neutral-900">Program Bantuan OKU</h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Program-program yang sedang aktif membantu golongan OKU di seluruh Malaysia
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {featuredCampaigns.map((campaign) => (
              <motion.div key={campaign.id} variants={itemVariants}>
                <Card interactive className="h-full overflow-hidden flex flex-col hover:shadow-hard">
                  <div className="relative h-40 overflow-hidden rounded-xl mb-4">
                    {campaign.mainImage ? (
                      <img src={campaign.mainImage} alt={campaign.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-400">Tiada Gambar</div>
                    )}
                    <Badge variant="warning" size="sm" className="absolute top-3 left-3">
                      {campaign.category}
                    </Badge>
                  </div>
                  <h4 className="text-lg text-neutral-900 mb-3 line-clamp-2">{campaign.title}</h4>
                  <ProgressBar value={campaign.currentAmount} max={campaign.targetAmount} showPercentage className="mb-4" />
                  <div className="flex items-center justify-between mb-4 mt-auto text-sm text-neutral-600">
                    <span className="font-medium">
                      RM{(campaign.currentAmount / 1000).toFixed(0)}K / RM{(campaign.targetAmount / 1000).toFixed(0)}K
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart size={16} className="text-primary-500" />
                      {campaign.donorCount}
                    </span>
                  </div>
                  <Button onClick={() => navigate(`/campaigns/${campaign.id}`)} variant="primary" size="sm" className="w-full">
                    Lihat Lanjut
                  </Button>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="mb-4 text-neutral-900">Cara Membantu OKU</h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Proses mudah untuk menyalurkan bantuan kepada golongan OKU yang memerlukan
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 relative"
          >
            {/* Connecting lines - hidden on mobile */}
            <div className="hidden md:block absolute top-24 left-0 right-0 h-1 bg-gradient-to-r from-primary-200 via-secondary-200 to-primary-200" />

            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div key={index} variants={itemVariants} className="relative">
                  <div className="bg-white rounded-2xl p-8 text-center relative z-10">
                    <div className="relative mb-6 inline-block">
                      <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full flex items-center justify-center mx-auto">
                        {/* <Icon size={40} className="text-primary-600" /> */}
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {step.number}
                      </div>
                    </div>
                    <h3 className="text-2xl text-neutral-900 mb-3">{step.title}</h3>
                    <p className="text-neutral-600 leading-relaxed">{step.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="mb-4 text-neutral-900">Mengapa Pilih Kami</h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Platform yang direka khas untuk memudahkan bantuan kepada golongan OKU
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div key={index} variants={itemVariants}>
                  <Card className="flex gap-6 h-full">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl">
                        <Icon size={32} className="text-primary-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl text-neutral-900 mb-2">{feature.title}</h4>
                      <p className="text-neutral-600 leading-relaxed">{feature.description}</p>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="text-center"
                >
                  <motion.div
                    variants={floatingVariants}
                    animate="float"
                    className="flex justify-center mb-4"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full flex items-center justify-center">
                      <Icon size={32} className="text-primary-600" />
                    </div>
                  </motion.div>
                  <h3 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500 mb-2">
                    {stat.value}
                  </h3>
                  <p className="text-neutral-600 font-medium">{stat.label}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary-500 to-secondary-500 relative overflow-hidden">
        {/* Decorative elements */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="absolute top-10 right-10 w-40 h-40 bg-white/10 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          className="absolute bottom-10 left-10 w-32 h-32 bg-white/10 rounded-full"
        />

        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center text-white max-w-2xl mx-auto"
          >
            <h2 className="mb-4 text-white">Jadilah Penyokong OKU Hari Ini</h2>
            <p className="text-lg text-white/90 mb-8 leading-relaxed">
              Setiap sumbangan memberi harapan kepada golongan OKU. Bersama kita bina masyarakat yang inklusif dan penyayang.
            </p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white hover:bg-white/10"
                onClick={() => navigate('/campaigns')}
                rightIcon={<ArrowRight size={20} />}
              >
                Lihat Program OKU
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer Info */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-neutral-100 border-t border-neutral-200">
        <div className="container-custom text-center">
          <p className="text-neutral-600">
            Sertai ribuan penyokong OKU di seluruh Malaysia. Bersama kita bina masyarakat inklusif.
          </p>
        </div>
      </section>
    </div>
  );
};
