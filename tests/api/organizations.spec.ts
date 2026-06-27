import { test, expect } from '@playwright/test';

let adminToken = '';
let orgToken = '';
let newOrgId = '';

test.describe('Modul Organisasi (Organizations)', () => {

  test.afterAll(async ({ request }) => {
    // Jika organisasi ujian berjaya dicipta (status PENDING), batalkan permohonan
    // Nota: nurulain sudah ada org, jadi TC-ORG-02 lazimnya akan gagal (400)
    // Ini sebagai langkah keselamatan sekiranya permohonan berjaya dicipta
    if (newOrgId && orgToken) {
      await request.delete('/api/organizations/my/application', {
        headers: { Authorization: `Bearer ${orgToken}` },
      });
    }
  });

  test.beforeAll(async ({ request }) => {
    // Akaun seed — kata laluan: test1234
    const adminRes = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    if (adminRes.ok()) adminToken = (await adminRes.json()).data?.token;

    const orgRes = await request.post('/api/auth/login', {
      data: { email: 'nurulain@okuselangor.org.my', password: 'test1234' },
    });
    if (orgRes.ok()) orgToken = (await orgRes.json()).data?.token;
  });

  test('TC-ORG-01: Senarai semua organisasi yang diluluskan (akses awam)', async ({ request }) => {
    const res = await request.get('/api/organizations');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(Array.isArray(body.data)).toBeTruthy();
    // Hanya org berstatus APPROVED patut muncul untuk akses awam
    body.data.forEach((org: any) => {
      expect(org.status).toBe('APPROVED');
    });
  });

  test('TC-ORG-02: Daftar organisasi baru - status awal PENDING', async ({ request }) => {
    test.skip(!orgToken, 'Token tidak tersedia');

    // Request body uses English field names
    const res = await request.post('/api/organizations', {
      headers: { Authorization: `Bearer ${orgToken}` },
      data: {
        name: 'Persatuan Ujian Playwright',
        type: 'NGO',
        registrationNumber: 'PPM-001-TEST-2026',
        address: 'No. 1, Jalan Teknologi, 43600 UKM Bangi, Selangor',
        email: 'ujian@persatuan.org',
        phone: '0389254000',
        vision: 'Menjadi organisasi ujian terbaik',
        mission: 'Menguji sistem SPOKU dengan teliti',
        yearEstablished: 2020,
      },
    });
    // 201 jika berjaya, 400/409 jika pengguna sudah ada org berdaftar
    const validStatuses = [201, 400, 409];
    expect(validStatuses).toContain(res.status());

    if (res.status() === 201) {
      const body = await res.json();
      expect(body.data.status).toBe('PENDING');
      newOrgId = body.data.idOrganisasi;
    }
  });

  test('TC-ORG-03: Kemaskini organisasi orang lain - ditolak 403 atau 404', async ({ request }) => {
    test.skip(!orgToken, 'Token tidak tersedia');

    const res = await request.put('/api/organizations/00000000-0000-0000-0000-000000000001', {
      headers: { Authorization: `Bearer ${orgToken}` },
      data: { name: 'Nama Diubah Haram' },
    });
    const validStatuses = [403, 404];
    expect(validStatuses).toContain(res.status());
  });

  test('TC-ORG-04: Admin luluskan organisasi', async ({ request }) => {
    test.skip(!adminToken || !newOrgId, 'Token admin atau ID org tidak tersedia');

    const res = await request.put(`/api/admin/organizations/${newOrgId}/verify`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      // Request body uses: status, reason
      data: { status: 'APPROVED', reason: 'Diluluskan melalui ujian automatik' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.data.status).toBe('APPROVED');
  });

  test('TC-ORG-05: Butiran organisasi mengikut ID (akses awam)', async ({ request }) => {
    const listRes = await request.get('/api/organizations');
    const listBody = await listRes.json();
    if (listBody.data && listBody.data.length > 0) {
      // Primary key is idOrganisasi
      const id = listBody.data[0].idOrganisasi;
      const res = await request.get(`/api/organizations/${id}`);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.data).toHaveProperty('idOrganisasi', id);
      // Response uses Malay model field names
      expect(body.data).toHaveProperty('namaOrganisasi');
    } else {
      test.skip(true, 'Tiada organisasi dalam pangkalan data');
    }
  });

});
