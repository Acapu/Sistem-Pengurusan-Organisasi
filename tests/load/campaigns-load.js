import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Metrik tersuai
const errorRate = new Rate('ralat_permintaan');
const responseTrend = new Trend('masa_tindak_balas', true);

// Konfigurasi ujian beban
export const options = {
  // Senario: naik kepada 100 pengguna, kekal 30s, turun semula
  stages: [
    { duration: '10s', target: 50 },   // Naik kepada 50 pengguna dalam 10 saat
    { duration: '30s', target: 100 },  // Naik kepada 100 pengguna, kekal 30 saat
    { duration: '10s', target: 0 },    // Turun kepada 0
  ],
  // Kriteria lulus berdasarkan Keperluan Bukan Fungsi SPOKU:
  // "sistem boleh memuatkan 100 orang pengguna" dengan masa muatkan < 3 saat
  thresholds: {
    'http_req_duration': ['p(95)<3000'],  // 95% permintaan selesai dalam 3 saat
    'ralat_permintaan': ['rate<0.01'],    // Kadar ralat < 1%
    'http_req_failed': ['rate<0.01'],
  },
};

const BASE_URL = 'http://localhost:5000';

export default function () {
  // === Senario 1: Senarai Kempen (halaman paling kerap dilawati) ===
  const resSenarai = http.get(`${BASE_URL}/api/campaigns`);
  errorRate.add(resSenarai.status !== 200);
  responseTrend.add(resSenarai.timings.duration);

  check(resSenarai, {
    'Senarai kempen: status 200': (r) => r.status === 200,
    'Senarai kempen: masa < 3000ms': (r) => r.timings.duration < 3000,
    'Senarai kempen: badan JSON sah': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.success === true;
      } catch {
        return false;
      }
    },
  });

  sleep(1);

  // === Senario 2: Dashboard Statistik ===
  const resDashboard = http.get(`${BASE_URL}/api/dashboard/stats`);
  errorRate.add(resDashboard.status !== 200);
  responseTrend.add(resDashboard.timings.duration);

  check(resDashboard, {
    'Dashboard stats: status 200 atau 401': (r) => [200, 401].includes(r.status),
    'Dashboard stats: masa < 3000ms': (r) => r.timings.duration < 3000,
  });

  sleep(1);

  // === Senario 3: Senarai Organisasi (akses awam) ===
  const resOrg = http.get(`${BASE_URL}/api/organizations`);
  errorRate.add(resOrg.status !== 200);
  responseTrend.add(resOrg.timings.duration);

  check(resOrg, {
    'Senarai org: status 200': (r) => r.status === 200,
    'Senarai org: masa < 3000ms': (r) => r.timings.duration < 3000,
  });

  sleep(1);
}
