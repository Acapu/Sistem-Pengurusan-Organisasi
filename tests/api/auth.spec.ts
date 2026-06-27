import { test, expect } from '@playwright/test';

const testEmail = `testuser_${Date.now()}@spoku.test`;
const duplikatEmail = `duplikat_${Date.now()}@spoku.test`;
const testPassword = 'Test@1234';

let adminToken = '';
const createdUserIds: string[] = [];

test.describe('Modul Pengesahan (Auth)', () => {

  test.beforeAll(async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    if (res.ok()) adminToken = (await res.json()).data?.token;
  });

  test.afterAll(async ({ request }) => {
    for (const id of createdUserIds) {
      await request.delete(`/api/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
  });

  test('TC-AUTH-01: Pendaftaran pengguna baru berjaya', async ({ request }) => {
    const res = await request.post('/api/auth/register', {
      data: {
        name: 'Pengguna Ujian',
        email: testEmail,
        password: testPassword,
        phone: '0123456789',
      },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(body.data).toHaveProperty('token');
    expect(body.data.user).toHaveProperty('emel', testEmail);
    if (body.data.user?.idPengguna) createdUserIds.push(body.data.user.idPengguna);
  });

  test('TC-AUTH-02: Pendaftaran gagal - email yang sudah wujud', async ({ request }) => {
    const firstRes = await request.post('/api/auth/register', {
      data: { name: 'Pengguna Duplikat', email: duplikatEmail, password: testPassword },
    });
    const firstBody = await firstRes.json();
    if (firstBody.data?.user?.idPengguna) createdUserIds.push(firstBody.data.user.idPengguna);

    const res = await request.post('/api/auth/register', {
      data: { name: 'Pengguna Duplikat 2', email: duplikatEmail, password: testPassword },
    });
    expect(res.status()).toBe(409);
    expect((await res.json())).toHaveProperty('success', false);
  });

  test('TC-AUTH-03: Log masuk dengan kelayakan yang sah', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(body.data).toHaveProperty('token');
  });

  test('TC-AUTH-04: Log masuk gagal - kata laluan salah', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'KataLaluanSalah999' },
    });
    expect(res.status()).toBe(401);
    expect((await res.json())).toHaveProperty('success', false);
  });

  test('TC-AUTH-05: Dapatkan profil dengan token yang sah', async ({ request }) => {
    const loginRes = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    const token = (await loginRes.json()).data.token;

    const res = await request.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).data).toHaveProperty('emel', 'admin@spoku.gov.my');
  });

  test('TC-AUTH-06: Dapatkan profil tanpa token - ditolak 401', async ({ request }) => {
    const res = await request.get('/api/auth/me');
    expect(res.status()).toBe(401);
  });

});
