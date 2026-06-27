import { test, expect } from '@playwright/test';

let adminToken = '';
let publicToken = '';
let publicUserId = '';
let targetUserId = '';

test.describe('Modul Pentadbiran (Admin)', () => {

  test.beforeAll(async ({ request }) => {
    // Akaun seed — kata laluan: test1234
    const adminRes = await request.post('/api/auth/login', {
      data: { email: 'admin@spoku.gov.my', password: 'test1234' },
    });
    if (adminRes.ok()) adminToken = (await adminRes.json()).data?.token;

    // Daftar pengguna awam sementara
    const regEmail = `pub_admin_${Date.now()}@ujian.com`;
    const regRes = await request.post('/api/auth/register', {
      data: { name: 'Pengguna Ujian Admin', email: regEmail, password: 'Test@1234', phone: '0198765432' },
    });
    if (regRes.ok()) {
      const regBody = await regRes.json();
      publicUserId = regBody.data?.user?.idPengguna ?? '';
      const loginRes = await request.post('/api/auth/login', {
        data: { email: regEmail, password: 'Test@1234' },
      });
      if (loginRes.ok()) publicToken = (await loginRes.json()).data?.token;
    }
  });

  test.afterAll(async ({ request }) => {
    // Padam hanya pengguna ujian yang dicipta — JANGAN padam akaun seed
    if (publicUserId && adminToken) {
      await request.delete(`/api/admin/users/${publicUserId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
    // targetUserId adalah akaun seed — pastikan ia diaktifkan semula sebelum tinggalkan
    // (TC-ADMIN-04 sepatutnya sudah aktifkan semula, ini sebagai langkah keselamatan)
    if (targetUserId && adminToken) {
      await request.put(`/api/admin/users/${targetUserId}/status`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: { statusAktif: true },
      });
    }
  });

  test('TC-ADMIN-01: PUBLIC_USER cuba akses senarai pengguna - ditolak 403', async ({ request }) => {
    test.skip(!publicToken, 'Public token tidak tersedia');

    const res = await request.get('/api/admin/users', {
      headers: { Authorization: `Bearer ${publicToken}` },
    });
    expect(res.status()).toBe(403);
  });

  test('TC-ADMIN-02: Admin dapatkan senarai semua pengguna', async ({ request }) => {
    test.skip(!adminToken, 'Admin token tidak tersedia');

    const res = await request.get('/api/admin/users', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('success', true);
    expect(Array.isArray(body.data.data)).toBeTruthy();
    if (body.data.data.length > 0) {
      // Pilih pengguna bukan admin dan bukan akaun ujian kita sendiri untuk ujian status
      const target = body.data.data.find(
        (u: any) => u.tahapAkses !== 'ADMIN' && u.idPengguna !== publicUserId
      );
      if (target) targetUserId = target.idPengguna;
    }
  });

  test('TC-ADMIN-03: Admin nyahaktifkan akaun pengguna', async ({ request }) => {
    test.skip(!adminToken || !targetUserId, 'Token atau ID pengguna tidak tersedia');

    const res = await request.put(`/api/admin/users/${targetUserId}/status`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { statusAktif: false },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).data).toHaveProperty('statusAktif', false);
  });

  test('TC-ADMIN-04: Admin aktifkan semula akaun pengguna', async ({ request }) => {
    test.skip(!adminToken || !targetUserId, 'Token atau ID pengguna tidak tersedia');

    const res = await request.put(`/api/admin/users/${targetUserId}/status`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { statusAktif: true },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).data).toHaveProperty('statusAktif', true);
  });

  test('TC-ADMIN-05: Admin dapatkan log audit', async ({ request }) => {
    test.skip(!adminToken, 'Admin token tidak tersedia');

    const res = await request.get('/api/admin/audit-logs', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(res.status()).toBe(200);
    expect((await res.json())).toHaveProperty('success', true);
  });

  test('TC-ADMIN-06: Akses tanpa token - ditolak 401', async ({ request }) => {
    const res = await request.get('/api/admin/users');
    expect(res.status()).toBe(401);
  });

});
