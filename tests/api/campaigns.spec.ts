import { test, expect } from '@playwright/test';

let adminToken = '';
let orgManagerToken = '';
let publicUserToken = '';
let publicUserId = '';
let createdCampaignId = '';

test.describe('Modul Kempen (Campaigns)', () => {

  test.beforeAll(async ({ request }) => {
    // Admin token untuk cleanup
    const adminRes = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    if (adminRes.ok()) adminToken = (await adminRes.json()).data?.token;

    // Log masuk sebagai ORG_MANAGER — akaun seed, kata laluan: test1234
    const orgRes = await request.post('/api/auth/login', {
      data: { email: 'nurulain@okuselangor.org.my', password: 'test1234' },
    });
    if (orgRes.ok()) orgManagerToken = (await orgRes.json()).data?.token;

    // Daftar akaun PUBLIC_USER sementara
    const regEmail = `pub_${Date.now()}@ujian.com`;
    const regRes = await request.post('/api/auth/register', {
      data: { name: 'Pengguna Ujian Kempen', email: regEmail, password: 'Test@1234', phone: '0123456789' },
    });
    if (regRes.ok()) {
      const regBody = await regRes.json();
      publicUserId = regBody.data?.user?.idPengguna ?? '';
      const loginRes = await request.post('/api/auth/login', {
        data: { email: regEmail, password: 'Test@1234' },
      });
      if (loginRes.ok()) publicUserToken = (await loginRes.json()).data?.token;
    }
  });

  test.afterAll(async ({ request }) => {
    // Batalkan kempen ujian jika berjaya dicipta
    if (createdCampaignId && orgManagerToken) {
      await request.put(`/api/campaigns/${createdCampaignId}`, {
        headers: { Authorization: `Bearer ${orgManagerToken}` },
        data: { status: 'CANCELLED' },
      });
    }
    // Padam pengguna ujian
    if (publicUserId && adminToken) {
      await request.delete(`/api/admin/users/${publicUserId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
  });

  test('TC-KEMPEN-01: Senarai semua kempen aktif (akses awam)', async ({ request }) => {
    const res = await request.get('/api/campaigns');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(Array.isArray(body.data.data)).toBeTruthy();
  });

  test('TC-KEMPEN-02: Tapis kempen mengikut kategori', async ({ request }) => {
    const res = await request.get('/api/campaigns?category=PENDIDIKAN');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    if (body.data.data.length > 0) {
      body.data.data.forEach((k: any) => {
        expect(k.kategori).toBe('PENDIDIKAN');
      });
    }
  });

  test('TC-KEMPEN-03: Cipta kempen sebagai ORG_MANAGER (berjaya)', async ({ request }) => {
    test.skip(!orgManagerToken, 'ORG_MANAGER token tidak tersedia - semak seed data');

    const res = await request.post('/api/campaigns', {
      headers: { Authorization: `Bearer ${orgManagerToken}` },
      data: {
        title: 'Kempen Ujian Playwright',
        description: 'Kempen ini dicipta oleh skrip ujian automatik Playwright.',
        objectives: ['Menguji sistem', 'Memastikan API berfungsi'],
        category: 'PENDIDIKAN',
        targetAmount: 5000.00,
        startDate: '2026-07-01',
        endDate: '2026-12-31',
      },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(body.data).toHaveProperty('tajukKempen', 'Kempen Ujian Playwright');
    createdCampaignId = body.data?.idKempen ?? '';
  });

  test('TC-KEMPEN-04: Cipta kempen sebagai PUBLIC_USER - ditolak 403', async ({ request }) => {
    test.skip(!publicUserToken, 'PUBLIC_USER token tidak tersedia');

    const res = await request.post('/api/campaigns', {
      headers: { Authorization: `Bearer ${publicUserToken}` },
      data: { title: 'Kempen Tidak Dibenarkan', category: 'KESIHATAN', targetAmount: 1000, description: 'Test' },
    });
    expect(res.status()).toBe(403);
  });

  test('TC-KEMPEN-05: Dapatkan butiran kempen mengikut ID', async ({ request }) => {
    const listRes = await request.get('/api/campaigns');
    const rows = (await listRes.json()).data?.data;
    if (rows && rows.length > 0) {
      const id = rows[0].idKempen;
      const res = await request.get(`/api/campaigns/${id}`);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.data).toHaveProperty('idKempen', id);
      expect(body.data).toHaveProperty('tajukKempen');
    } else {
      test.skip(true, 'Tiada kempen dalam pangkalan data - semak seed data');
    }
  });

  test('TC-KEMPEN-06: ID kempen tidak wujud - kembalikan 404', async ({ request }) => {
    const res = await request.get('/api/campaigns/00000000-0000-0000-0000-000000000000');
    expect(res.status()).toBe(404);
  });

});
