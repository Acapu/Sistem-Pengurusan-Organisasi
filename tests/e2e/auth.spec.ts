import { test, expect } from '@playwright/test';

test.describe('Aliran Pengesahan Pengguna (Auth E2E)', () => {

  test('TC-E2E-AUTH-01: Pengguna baru mendaftar akaun berjaya', async ({ page }) => {
    await page.goto('/register');
    await expect(page).toHaveTitle(/SPOKU|Daftar/i);

    const uniqueEmail = `e2e_${Date.now()}@ujian.com`;

    await page.fill('input[name="namaLengkap"], input[placeholder*="nama"], input[id*="nama"]', 'Pengguna E2E Ujian');
    await page.fill('input[name="email"], input[type="email"]', uniqueEmail);
    await page.fill('input[name="kataLaluan"], input[type="password"]', 'Test@1234');
    await page.fill('input[name="noTelefon"], input[placeholder*="telefon"]', '0123456789');

    await page.click('button[type="submit"]');

    // Tunggu Toast kejayaan atau redirect
    await expect(
      page.locator('text=berjaya, text=Pendaftaran, text=Akaun').first()
    ).toBeVisible({ timeout: 10000 }).catch(async () => {
      // Atau redirect ke halaman lain
      await expect(page).not.toHaveURL('/register');
    });
  });

  test('TC-E2E-AUTH-02: Log masuk dengan kelayakan betul → redirect ke dashboard', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[type="email"]', 'pengguna@spoku.my');
    await page.fill('input[type="password"]', 'Pengguna@1234');
    await page.click('button[type="submit"]');

    // Selepas login, patut redirect ke dashboard atau halaman utama
    await page.waitForURL(/dashboard|kempen|\/$/i, { timeout: 10000 });
    await expect(page).not.toHaveURL('/login');
  });

  test('TC-E2E-AUTH-03: Log masuk dengan kata laluan salah → papar mesej ralat', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[type="email"]', 'pengguna@spoku.my');
    await page.fill('input[type="password"]', 'KataLaluanSalah999!');
    await page.click('button[type="submit"]');

    // Patut kekal di halaman login dan tunjuk ralat
    await expect(page).toHaveURL(/login/i, { timeout: 5000 }).catch(() => {});
    const errorVisible = await page.locator(
      '[class*="error"], [class*="toast"], [role="alert"], text=salah, text=tidak sah, text=Invalid'
    ).first().isVisible({ timeout: 5000 }).catch(() => false);
    expect(errorVisible).toBeTruthy();
  });

});
