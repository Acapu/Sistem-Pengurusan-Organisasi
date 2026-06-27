import { test, expect } from '@playwright/test';

// ID kempen dari seed data (dummy_data.sql)
const CAMPAIGN_ACCEPTS_ITEMS = '55555555-5555-4555-8555-555555555502';  // terimaSumbangan = 1
const CAMPAIGN_NO_ITEMS      = '55555555-5555-4555-8555-555555555501';  // terimaSumbangan = 0

let adminToken = '';
let publicToken = '';
let donorUserId = '';

test.describe('Modul Sumbangan (Donations)', () => {

  test.beforeAll(async ({ request }) => {
    // Admin token untuk cleanup
    const adminRes = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    if (adminRes.ok()) adminToken = (await adminRes.json()).data?.token;

    // Daftar dan log masuk sebagai penderma
    const regEmail = `derma_${Date.now()}@ujian.com`;
    const regRes = await request.post('/api/auth/register', {
      data: { name: 'Penderma Ujian', email: regEmail, password: 'Test@1234', phone: '0123456789' },
    });
    if (regRes.ok()) {
      const regBody = await regRes.json();
      donorUserId = regBody.data?.user?.idPengguna ?? '';
      const loginRes = await request.post('/api/auth/login', {
        data: { email: regEmail, password: 'Test@1234' },
      });
      if (loginRes.ok()) publicToken = (await loginRes.json()).data?.token;
    }
  });

  test.afterAll(async ({ request }) => {
    // Padam akaun penderma ujian (rekod sumbangan akan kekal dengan idPengguna = null)
    if (donorUserId && adminToken) {
      await request.delete(`/api/admin/users/${donorUserId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
  });

  test('TC-DERMA-01: Sumbangan barang ke kempen yang menerima barang (berjaya)', async ({ request }) => {
    test.skip(!publicToken, 'Token tidak tersedia');

    const res = await request.post(`/api/campaigns/${CAMPAIGN_ACCEPTS_ITEMS}/donate/items`, {
      headers: { Authorization: `Bearer ${publicToken}` },
      data: {
        donorName: 'Ahmad Bin Ali',
        donorPhone: '0123456789',
        donorEmail: 'ahmad@ujian.com',
        donorAddress: 'No. 1, Jalan Ujian, 43600 Bangi, Selangor',
        itemType: 'Kerusi Roda',
        quantity: 2,
        condition: 'GOOD',
        description: 'Kerusi roda bekas pakai dalam keadaan baik',
        estimatedValue: 500.00,
        pickupDate: '2026-07-15',
        pickupTime: '10:00',
      },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(body.data.itemDonation).toHaveProperty('noRujukan');
    expect(body.data.itemDonation.noRujukan).toMatch(/^BARANG-\d{8}-[A-Z0-9]{4}$/);
  });

  test('TC-DERMA-02: Sumbangan barang ke kempen yang TIDAK menerima barang - ditolak 400', async ({ request }) => {
    test.skip(!publicToken, 'Token tidak tersedia');

    const res = await request.post(`/api/campaigns/${CAMPAIGN_NO_ITEMS}/donate/items`, {
      headers: { Authorization: `Bearer ${publicToken}` },
      data: {
        donorName: 'Siti Binti Ujian',
        donorPhone: '0198765432',
        donorAddress: 'No. 2, Jalan Ujian, 43600 Bangi, Selangor',
        itemType: 'Buku',
        quantity: 5,
        condition: 'GOOD',
        description: 'Buku teks sekolah',
        pickupDate: '2026-07-20',
        pickupTime: '14:00',
      },
    });
    expect(res.status()).toBe(400);
    expect((await res.json())).toHaveProperty('success', false);
  });

  test('TC-DERMA-03: Senarai sumbangan kempen (akses awam)', async ({ request }) => {
    const res = await request.get(`/api/campaigns/${CAMPAIGN_ACCEPTS_ITEMS}/donations`);
    expect(res.status()).toBe(200);
    expect((await res.json())).toHaveProperty('success', true);
  });

  test('TC-DERMA-04: Sumbangan barang tanpa log masuk - ditolak 401', async ({ request }) => {
    const res = await request.post(`/api/campaigns/${CAMPAIGN_ACCEPTS_ITEMS}/donate/items`, {
      data: {
        donorName: 'Ujian Tanpa Token',
        donorPhone: '0123456789',
        donorAddress: 'Alamat Ujian',
        itemType: 'Buku',
        quantity: 1,
        condition: 'NEW',
        description: 'Test tanpa auth',
        pickupDate: '2026-07-15',
        pickupTime: '09:00',
      },
    });
    expect(res.status()).toBe(401);
  });

  test('TC-DERMA-05: ID kempen tidak wujud - kembalikan 404', async ({ request }) => {
    test.skip(!publicToken, 'Token tidak tersedia');

    const res = await request.post(
      '/api/campaigns/00000000-0000-0000-0000-000000000000/donate/items',
      {
        headers: { Authorization: `Bearer ${publicToken}` },
        data: {
          donorName: 'Ujian',
          donorPhone: '0123456789',
          donorAddress: 'Alamat Ujian',
          itemType: 'Buku',
          quantity: 1,
          condition: 'NEW',
          description: 'Buku ujian',
          pickupDate: '2026-07-15',
          pickupTime: '09:00',
        },
      }
    );
    expect(res.status()).toBe(404);
  });

  test('TC-DERMA-06: Senarai sumbangan tunai pengguna tanpa token - ditolak 401', async ({ request }) => {
    const res = await request.get('/api/users/my-donations');
    expect(res.status()).toBe(401);
  });

});
