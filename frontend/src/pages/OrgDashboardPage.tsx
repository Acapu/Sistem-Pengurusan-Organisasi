import { useState, useEffect, useMemo, useRef } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Chart, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);
import { motion } from 'framer-motion';
import { TrendingUp, Users, DollarSign, Filter, FileSpreadsheet, FileText, FileImage, X } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Campaign, CashDonation, OrgDashboardStats } from '../types';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { dashboard, organizations as orgApi, campaigns as campaignApi } from '../services/api';

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

type TrendPoint = { month: string; tunai: number; bilangan: number };
type DonationRow = CashDonation & { campaignTitle: string };

const SumbanganChart = ({ data, chartRef }: { data: TrendPoint[]; chartRef?: React.RefObject<any> }) => {
  const chartData = {
    labels: data.map(d => d.month),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Jumlah Tunai (RM)',
        data: data.map(d => d.tunai),
        backgroundColor: 'rgba(99, 102, 241, 0.75)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1,
        borderRadius: 6,
        borderSkipped: false,
        yAxisID: 'y',
      },
      {
        type: 'line' as const,
        label: 'Bilangan Transaksi',
        data: data.map(d => d.bilangan),
        borderColor: '#a78bfa',
        backgroundColor: 'rgba(167, 139, 250, 0.1)',
        borderWidth: 2.5,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#a78bfa',
        pointBorderWidth: 2,
        pointRadius: 4,
        tension: 0.35,
        fill: true,
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            if (ctx.dataset.yAxisID === 'y') return ` RM ${Number(ctx.raw).toLocaleString()}`;
            return ` ${ctx.raw} transaksi`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af', font: { size: 12 } },
      },
      y: {
        position: 'left' as const,
        grid: { color: '#f3f4f6' },
        ticks: {
          color: '#9ca3af',
          font: { size: 11 },
          callback: (v: any) => v >= 1000 ? `RM ${(v / 1000).toFixed(0)}k` : `RM ${v}`,
        },
      },
      y1: {
        position: 'right' as const,
        grid: { drawOnChartArea: false },
        ticks: {
          color: '#c4b5fd',
          font: { size: 11 },
          callback: (v: any) => `${v} tx`,
        },
      },
    },
  };

  if (data.length === 0) return (
    <div className="flex items-center justify-center h-40 text-neutral-400 text-sm">Tiada data lagi</div>
  );

  return <Chart ref={chartRef} type="bar" data={chartData} options={options} />;
};

const CATEGORY_LABELS: Record<string, string> = {
  PENDIDIKAN:    'Pendidikan',
  KESIHATAN:     'Kesihatan',
  BENCANA:       'Bencana',
  KECEMASAN:     'Kecemasan',
  INFRASTRUKTUR: 'Infrastruktur',
  LATIHAN:       'Latihan',
  LAIN_LAIN:     'Lain-lain',
};

const CATEGORY_COLORS = [
  'rgba(99, 102, 241, 0.85)',
  'rgba(34, 197, 94, 0.85)',
  'rgba(239, 68, 68, 0.85)',
  'rgba(249, 115, 22, 0.85)',
  'rgba(168, 85, 247, 0.85)',
  'rgba(20, 184, 166, 0.85)',
  'rgba(156, 163, 175, 0.85)',
];

const CategoryPieChart = ({ data, chartRef }: { data: Record<string, number>; chartRef?: React.RefObject<any> }) => {
  const entries = Object.entries(data).filter(([, v]) => v > 0);

  if (entries.length === 0) return (
    <div className="flex items-center justify-center h-48 text-neutral-400 text-sm">Tiada data lagi</div>
  );

  const labels = entries.map(([k]) => CATEGORY_LABELS[k] ?? k);
  const values = entries.map(([, v]) => v);
  const colors = entries.map((_, i) => CATEGORY_COLORS[i % CATEGORY_COLORS.length]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-48 h-48">
        <Pie
          ref={chartRef}
          data={{
            labels,
            datasets: [{ data: values, backgroundColor: colors, borderColor: '#fff', borderWidth: 2 }],
          }}
          options={{
            responsive: true,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: ctx => ` ${ctx.label}: ${ctx.raw} kempen`,
                },
              },
            },
          }}
        />
      </div>
      <div className="w-full grid grid-cols-2 gap-x-4 gap-y-1.5">
        {entries.map(([key, count], i) => (
          <div key={key} className="flex items-center gap-2 text-xs text-neutral-600">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
            <span className="truncate">{CATEGORY_LABELS[key] ?? key}</span>
            <span className="ml-auto font-semibold text-neutral-800">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const DonationStatusBadge = ({ status }: { status: string }) => {
  if (status === 'COMPLETED')  return <Badge variant="success" size="sm">Selesai</Badge>;
  if (status === 'IN_PROCESS') return <Badge variant="info" size="sm">Diproses</Badge>;
  if (status === 'PENDING')    return <Badge variant="warning" size="sm">Tertangguh</Badge>;
  if (status === 'CANCELLED')  return <Badge variant="danger" size="sm">Dibatalkan</Badge>;
  return <Badge size="sm">{status}</Badge>;
};

export const OrgDashboardPage = () => {
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();

  const trendChartRef = useRef<any>(null);
  const pieChartRef   = useRef<any>(null);

  const exportChartPng = (ref: React.RefObject<any>, filename: string) => {
    const canvas: HTMLCanvasElement | undefined = ref.current?.canvas;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const exportChartPdf = (ref: React.RefObject<any>, title: string, filename: string) => {
    const canvas: HTMLCanvasElement | undefined = ref.current?.canvas;
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const doc = new jsPDF({ orientation: canvas.width > canvas.height ? 'landscape' : 'portrait' });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 14;
    doc.setFontSize(14);
    doc.text(title, margin, 15);
    doc.setFontSize(9);
    doc.text(`Dijana: ${new Date().toLocaleDateString('ms-MY')}`, margin, 22);
    const imgW = pageW - margin * 2;
    const imgH = (canvas.height / canvas.width) * imgW;
    doc.addImage(imgData, 'PNG', margin, 28, imgW, imgH);
    doc.save(`${filename}.pdf`);
  };

  const [stats, setStats] = useState<OrgDashboardStats>({ activeCampaigns: 0, totalFundsRaised: 0, totalDonors: 0, pendingItems: 0 });
  const [orgName, setOrgName] = useState('Organisasi Anda');
  const [trendData, setTrendData] = useState<TrendPoint[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [allDonations, setAllDonations] = useState<DonationRow[]>([]);
  const [donationsLoading, setDonationsLoading] = useState(true);

  const [filterCampaignId, setFilterCampaignId] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const [chartYear, setChartYear] = useState(new Date().getFullYear());
  const [availableYears, setAvailableYears] = useState<number[]>([new Date().getFullYear()]);

  useEffect(() => {
    if (user && user.role === 'ORG_MANAGER' && !user.organizationId) {
      navigate('/org/setup', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    const orgId = (user as any)?.organizationId;
    if (!orgId) return;

    Promise.all([dashboard.stats(), orgApi.get(orgId), campaignApi.orgCampaigns()])
      .then(([s, o, c]) => {
        setStats(s as OrgDashboardStats);
        if (o) setOrgName(o.name);
        const campaignList = c ?? [];
        setCampaigns(campaignList);

        return Promise.all(
          campaignList.map(camp =>
            campaignApi.getDonations(camp.id)
              .then(ds => ds.map(d => ({ ...d, campaignTitle: camp.title })))
              .catch(() => [] as DonationRow[])
          )
        );
      })
      .then(donationsByCampaign => {
        const merged = donationsByCampaign
          .flat()
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        setAllDonations(merged);
        const years = [...new Set(merged.map(d => d.createdAt.getFullYear()))].sort((a, b) => b - a);
        const yearsWithData = years.length ? years : [new Date().getFullYear()];
        setAvailableYears(yearsWithData);
        setChartYear(yearsWithData[0]);
      })
      .catch(() => {})
      .finally(() => setDonationsLoading(false));
  }, [user]);

  useEffect(() => {
    dashboard.trend(chartYear).then(setTrendData).catch(() => {});
  }, [chartYear]);

  const filteredDonations = useMemo(() =>
    allDonations.filter(d => {
      if (filterCampaignId && d.campaignId !== filterCampaignId) return false;
      if (filterYear && d.createdAt.getFullYear() !== Number(filterYear)) return false;
      if (filterMonth && d.createdAt.getMonth() + 1 !== Number(filterMonth)) return false;
      if (filterStatus && d.status !== filterStatus) return false;
      return true;
    }),
    [allDonations, filterCampaignId, filterYear, filterMonth, filterStatus]
  );

  const hasActiveFilter = !!(filterCampaignId || filterYear || filterMonth || filterStatus);

  const resetFilters = () => {
    setFilterCampaignId('');
    setFilterYear('');
    setFilterMonth('');
    setFilterStatus('');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(filteredDonations.length / PAGE_SIZE));

  const paginatedDonations = useMemo(
    () => filteredDonations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredDonations, page, PAGE_SIZE]
  );

  useEffect(() => { setPage(1); }, [filterCampaignId, filterYear, filterMonth, filterStatus]);

  const categoryData = useMemo(() => {
    const idsInYear = new Set(
      allDonations
        .filter(d => d.createdAt.getFullYear() === chartYear)
        .map(d => d.campaignId)
    );
    const counts: Record<string, number> = {};
    campaigns
      .filter(c => idsInYear.has(c.id))
      .forEach(c => { counts[c.category] = (counts[c.category] ?? 0) + 1; });
    return counts;
  }, [campaigns, allDonations, chartYear]);

  const exportRows = () => filteredDonations.map(d => ({
    Tarikh: d.createdAt.toLocaleDateString('ms-MY', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    Penderma: d.donorName || '—',
    Emel: d.donorEmail || '—',
    Kempen: d.campaignTitle,
    'Jumlah (RM)': Number(d.amount),
    'Kaedah Bayaran': d.paymentMethod || '—',
    Status: d.status,
  }));

  const exportFilename = () => {
    const date = new Date().toISOString().slice(0, 10);
    const suffix = filterCampaignId
      ? campaigns.find(c => c.id === filterCampaignId)?.title.slice(0, 30) ?? 'kempen'
      : 'semua-kempen';
    return `laporan-sumbangan-${suffix}-${date}`;
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(exportRows());
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sumbangan');
    XLSX.writeFile(wb, `${exportFilename()}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(14);
    doc.text('Laporan Sumbangan Diterima', 14, 15);
    doc.setFontSize(9);
    doc.text(`Dijana: ${new Date().toLocaleDateString('ms-MY')}`, 14, 22);
    autoTable(doc, {
      startY: 27,
      head: [['Tarikh', 'Penderma', 'Emel', 'Kempen', 'Jumlah (RM)', 'Kaedah', 'Status']],
      body: exportRows().map(r => [
        r['Tarikh'], r['Penderma'], r['Emel'], r['Kempen'],
        r['Jumlah (RM)'].toLocaleString(), r['Kaedah Bayaran'], r['Status'],
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [99, 102, 241] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save(`${exportFilename()}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="container-custom pt-12 lg:pt-16 pb-8"
      >
        <div className="mb-8">
          <p className="text-neutral-500 text-sm mb-1">{orgName}</p>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-neutral-900">
            Selamat datang, {user?.name ?? 'Pengurus'}!
          </h1>
        </div>

        {/* Stats */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-stretch">
          <motion.div variants={itemVariants} className="h-full">
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Jumlah Dana Terkumpul</p>
                  <p className="text-3xl font-display font-bold text-neutral-900">
                    RM {stats.totalFundsRaised >= 1000 ? (stats.totalFundsRaised / 1000).toFixed(0) + 'K' : stats.totalFundsRaised}
                  </p>
                </div>
                <div className="flex items-center justify-center flex-shrink-0">
                  <DollarSign size={32} className="text-primary-400" strokeWidth={1.5} />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="h-full">
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Kempen Aktif</p>
                  <p className="text-3xl font-display font-bold text-neutral-900">{stats.activeCampaigns}</p>
                </div>
                <div className="flex items-center justify-center flex-shrink-0">
                  <TrendingUp size={32} className="text-secondary-400" strokeWidth={1.5} />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="h-full">
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Penyumbang Unik</p>
                  <p className="text-3xl font-display font-bold text-neutral-900">{stats.totalDonors.toLocaleString()}</p>
                  <p className="text-xs text-neutral-500 mt-1">Termasuk sumbangan tunai dan barang</p>
                </div>
                <div className="flex items-center justify-center flex-shrink-0">
                  <Users size={32} className="text-orange-400" strokeWidth={1.5} />
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </motion.section>

      <div className="container-custom pb-16">
        <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-8">
          {/* Charts row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Trend chart — takes 2/3 */}
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-bold text-neutral-900">Trend Sumbangan Bulanan</h2>
                <div className="flex items-center gap-3">
                  <select
                    value={chartYear}
                    onChange={e => setChartYear(Number(e.target.value))}
                    className="text-sm border border-neutral-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-neutral-700"
                  >
                    {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <div className="hidden sm:flex items-center gap-4 text-xs text-neutral-500">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm inline-block bg-indigo-500 opacity-75" />Jumlah Tunai (RM)</span>
                    <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 inline-block bg-violet-400" />Bilangan Transaksi</span>
                  </div>
                  {trendData.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => exportChartPng(trendChartRef, 'trend-sumbangan')}
                        className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 transition-colors"
                        title="Muat turun PNG"
                      >
                        <FileImage size={13} /> PNG
                      </button>
                      <button
                        onClick={() => exportChartPdf(trendChartRef, 'Trend Sumbangan Bulanan', 'trend-sumbangan')}
                        className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                        title="Muat turun PDF"
                      >
                        <FileText size={13} /> PDF
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <SumbanganChart data={trendData} chartRef={trendChartRef} />
            </Card>

            {/* Pie chart — takes 1/3 */}
            <Card>
              <div className="mb-4">
                <h2 className="text-xl font-display font-bold text-neutral-900">Kempen Mengikut Kategori</h2>
                <p className="text-xs text-neutral-400 mt-0.5">{chartYear}</p>
              </div>
              {Object.values(categoryData).some(v => v > 0) && (
                <div className="flex items-center gap-1.5 mb-5">
                  <button
                    onClick={() => exportChartPng(pieChartRef, 'kategori-kempen')}
                    className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 transition-colors"
                    title="Muat turun PNG"
                  >
                    <FileImage size={13} /> PNG
                  </button>
                  <button
                    onClick={() => exportChartPdf(pieChartRef, 'Kempen Mengikut Kategori', 'kategori-kempen')}
                    className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                    title="Muat turun PDF"
                  >
                    <FileText size={13} /> PDF
                  </button>
                </div>
              )}
              <CategoryPieChart data={categoryData} chartRef={pieChartRef} />
            </Card>
          </motion.div>

          {/* Donations Table */}
          <motion.div variants={itemVariants}>
            <Card>
              {/* Table header */}
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-display font-bold text-neutral-900">Senarai Sumbangan Diterima</h2>
                  {!donationsLoading && (
                    <p className="text-sm text-neutral-500 mt-0.5">
                      {filteredDonations.length} rekod
                      {filterYear ? ` • ${filterYear}` : ''}
                      {filterMonth ? ` • ${['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogs','Sep','Okt','Nov','Dis'][Number(filterMonth)-1]}` : ''}
                      {filterStatus ? ` • ${{ COMPLETED: 'Selesai', IN_PROCESS: 'Diproses', PENDING: 'Tertangguh', CANCELLED: 'Dibatalkan' }[filterStatus]}` : ''}
                    </p>
                  )}
                </div>

                {/* Export buttons */}
                {filteredDonations.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleExportExcel}
                      className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-green-200 text-green-700 bg-green-50 hover:bg-green-100 transition-colors"
                      title="Eksport ke Excel"
                    >
                      <FileSpreadsheet size={14} />
                      Excel
                    </button>
                    <button
                      onClick={handleExportPDF}
                      className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                      title="Eksport ke PDF"
                    >
                      <FileText size={14} />
                      PDF
                    </button>
                  </div>
                )}
              </div>

              {/* Filter row */}
              <div className="flex flex-wrap items-center gap-3 pb-5 mb-5 border-b border-neutral-100">
                <div className="flex items-center gap-2 text-neutral-400">
                  <Filter size={15} className="shrink-0" />
                  <span className="text-xs font-medium text-neutral-500">Penapis:</span>
                </div>

                {/* Campaign filter */}
                <select
                  value={filterCampaignId}
                  onChange={e => setFilterCampaignId(e.target.value)}
                  className="flex-1 min-w-[160px] text-sm border border-neutral-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-neutral-700"
                >
                  <option value="">Semua Kempen</option>
                  {campaigns.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>

                {/* Status filter */}
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="text-sm border border-neutral-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-neutral-700"
                >
                  <option value="">Semua Status</option>
                  <option value="COMPLETED">Selesai</option>
                  <option value="IN_PROCESS">Diproses</option>
                  <option value="PENDING">Tertangguh</option>
                  <option value="CANCELLED">Dibatalkan</option>
                </select>

                {/* Year filter */}
                <select
                  value={filterYear}
                  onChange={e => { setFilterYear(e.target.value); setFilterMonth(''); }}
                  className="text-sm border border-neutral-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-neutral-700"
                >
                  <option value="">Semua Tahun</option>
                  {[...new Set(allDonations.map(d => d.createdAt.getFullYear()))].sort((a, b) => b - a)
                    .map(y => <option key={y} value={y}>{y}</option>)}
                </select>

                {/* Month filter */}
                <select
                  value={filterMonth}
                  onChange={e => setFilterMonth(e.target.value)}
                  className="text-sm border border-neutral-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-neutral-700"
                >
                  <option value="">Semua Bulan</option>
                  {['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogs','Sep','Okt','Nov','Dis']
                    .map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                </select>

                {/* Reset filters */}
                {hasActiveFilter && (
                  <button
                    onClick={resetFilters}
                    className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-neutral-200 text-neutral-600 bg-neutral-50 hover:bg-neutral-100 transition-colors"
                    title="Kosongkan semua penapis"
                  >
                    <X size={13} />
                    Reset
                  </button>
                )}
              </div>

              {donationsLoading ? (
                <div className="text-center py-10 text-neutral-400 text-sm">Memuatkan sumbangan...</div>
              ) : filteredDonations.length === 0 ? (
                <div className="text-center py-10 text-neutral-400 text-sm">Tiada sumbangan diterima lagi.</div>
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-100">
                          <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3 pr-4">Tarikh</th>
                          <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3 pr-4">Penderma</th>
                          <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3 pr-4">Kempen</th>
                          <th className="text-right text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3 pr-4">Jumlah</th>
                          <th className="text-left text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3 pr-4">Kaedah</th>
                          <th className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-wide pb-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-50">
                        {paginatedDonations.map(d => (
                          <tr key={d.id} className="hover:bg-neutral-50 transition-colors">
                            <td className="py-3 pr-4 text-neutral-500 whitespace-nowrap text-xs">
                              {d.createdAt.toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="py-3 pr-4">
                              <p className="font-medium text-neutral-800 truncate max-w-[140px]">{d.donorName || '—'}</p>
                              {d.donorEmail && <p className="text-xs text-neutral-400 truncate max-w-[140px]">{d.donorEmail}</p>}
                            </td>
                            <td className="py-3 pr-4 text-neutral-600 max-w-[180px]">
                              <p className="line-clamp-2 text-xs">{d.campaignTitle}</p>
                            </td>
                            <td className="py-3 pr-4 text-right whitespace-nowrap">
                              <span className="font-semibold text-neutral-900">RM {Number(d.amount).toLocaleString()}</span>
                            </td>
                            <td className="py-3 pr-4 text-neutral-500 text-xs whitespace-nowrap">
                              {d.paymentMethod || '—'}
                            </td>
                            <td className="py-3 text-center">
                              <DonationStatusBadge status={d.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="md:hidden space-y-3">
                    {paginatedDonations.map(d => (
                      <div key={d.id} className="border border-neutral-100 rounded-2xl p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <p className="font-semibold text-neutral-800 text-sm">{d.donorName || '—'}</p>
                            <p className="text-xs text-neutral-400">{d.createdAt.toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                          </div>
                          <DonationStatusBadge status={d.status} />
                        </div>
                        <p className="text-xs text-neutral-500 mb-2 line-clamp-1">{d.campaignTitle}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-neutral-400">{d.paymentMethod || '—'}</span>
                          <span className="font-bold text-primary-600">RM {Number(d.amount).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-neutral-100">
                      <p className="text-xs text-neutral-400">
                        Halaman {page} daripada {totalPages} &nbsp;·&nbsp; {filteredDonations.length} rekod
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setPage(1)}
                          disabled={page === 1}
                          className="px-2 py-1 text-xs rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          «
                        </button>
                        <button
                          onClick={() => setPage(p => p - 1)}
                          disabled={page === 1}
                          className="px-2.5 py-1 text-xs rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          ‹
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                          .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                            if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('...');
                            acc.push(p);
                            return acc;
                          }, [])
                          .map((p, i) =>
                            p === '...' ? (
                              <span key={`ellipsis-${i}`} className="px-1.5 text-xs text-neutral-400">…</span>
                            ) : (
                              <button
                                key={p}
                                onClick={() => setPage(p as number)}
                                className={`min-w-[28px] px-2 py-1 text-xs rounded-lg border transition-colors ${
                                  page === p
                                    ? 'border-primary-400 bg-primary-50 text-primary-700 font-semibold'
                                    : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                                }`}
                              >
                                {p}
                              </button>
                            )
                          )}

                        <button
                          onClick={() => setPage(p => p + 1)}
                          disabled={page === totalPages}
                          className="px-2.5 py-1 text-xs rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          ›
                        </button>
                        <button
                          onClick={() => setPage(totalPages)}
                          disabled={page === totalPages}
                          className="px-2 py-1 text-xs rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          »
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
};
