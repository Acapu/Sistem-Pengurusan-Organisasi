import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('ralat_log_masuk');
const loginTrend = new Trend('masa_log_masuk', true);

export const options = {
  stages: [
    { duration: '5s', target: 25 },
    { duration: '20s', target: 50 },  // 50 log masuk serentak
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000'],  // Log masuk patut < 2 saat
    'ralat_log_masuk': ['rate<0.05'],     // Kadar ralat < 5%
  },
};

const BASE_URL = 'http://localhost:5000';

// Senarai kelayakan ujian — akaun seed (kata laluan: test1234)
const credentials = [
  { email: 'admin@spoku.gov.my', kataLaluan: 'test1234' },
  { email: 'nurulain@okuselangor.org.my', kataLaluan: 'test1234' },
  { email: 'mohdazri@yayasanharapanoku.my', kataLaluan: 'test1234' },
];

export default function () {
  // Pilih kelayakan secara rawak
  const cred = credentials[Math.floor(Math.random() * credentials.length)];

  const payload = JSON.stringify({
    email: cred.email,
    kataLaluan: cred.kataLaluan,
  });

  const headers = { 'Content-Type': 'application/json' };
  const res = http.post(`${BASE_URL}/api/auth/login`, payload, { headers });

  errorRate.add(res.status !== 200);
  loginTrend.add(res.timings.duration);

  check(res, {
    'Log masuk: status 200': (r) => r.status === 200,
    'Log masuk: ada token dalam respons': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.data.token !== undefined;
      } catch {
        return false;
      }
    },
    'Log masuk: masa < 2000ms': (r) => r.timings.duration < 2000,
  });

  sleep(0.5);
}
