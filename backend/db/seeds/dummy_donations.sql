-- =============================================================
-- SPOKU Dummy Donation Seed Data
-- Depends on: dummy_data.sql (organisasi, pengguna, kempen)
-- Tables: sumbangan, sumbangan_tunai, sumbangan_barang
--
-- Campaign totals matched to jumlahSemasa in dummy_data.sql:
--   Kempen 1 (PENDIDIKAN  / Selangor)   → RM  87,500
--   Kempen 2 (KESIHATAN   / KL)         → RM 134,200  + item donations
--   Kempen 3 (LATIHAN     / Pinang)     → RM  31,600
--   Kempen 4 (INFRASTRUKTUR / Johor)    → RM 118,750
--   Kempen 5 (PENDIDIKAN  / Sabah)      → RM  44,800
-- =============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================
-- 1. SUMBANGAN (parent)
-- =============================================================
INSERT INTO `sumbangan`
  (`idSumbangan`, `idKempen`, `idPengguna`, `jenisSumbangan`, `jumlah`, `status`, `tarikhSumbang`, `updatedAt`)
VALUES

  -- ── Kempen 1: Tabung Biasiswa OKU Selangor (PENDIDIKAN) ───────────────────
  ('aa000000-0000-4000-8000-000000000001', '55555555-5555-4555-8555-555555555501', NULL,         'TUNAI', 20000.00, 'COMPLETED', '2025-01-10 09:15:00', '2025-01-10 09:20:00'),
  ('aa000000-0000-4000-8000-000000000002', '55555555-5555-4555-8555-555555555501', NULL,         'TUNAI', 15000.00, 'COMPLETED', '2025-02-03 14:30:00', '2025-02-03 14:35:00'),
  ('aa000000-0000-4000-8000-000000000003', '55555555-5555-4555-8555-555555555501', NULL,         'TUNAI', 25000.00, 'COMPLETED', '2025-03-18 11:00:00', '2025-03-18 11:05:00'),
  ('aa000000-0000-4000-8000-000000000004', '55555555-5555-4555-8555-555555555501', NULL,         'TUNAI', 12500.00, 'COMPLETED', '2025-04-05 16:45:00', '2025-04-05 16:50:00'),
  ('aa000000-0000-4000-8000-000000000005', '55555555-5555-4555-8555-555555555501', NULL,         'TUNAI', 15000.00, 'COMPLETED', '2025-05-12 10:20:00', '2025-05-12 10:25:00'),

  -- ── Kempen 2: Sumbangan Kerusi Roda & Alat Bantuan Mobiliti (KESIHATAN) ───
  ('aa000000-0000-4000-8000-000000000006', '55555555-5555-4555-8555-555555555502', NULL,         'TUNAI', 50000.00, 'COMPLETED', '2025-02-05 08:30:00', '2025-02-05 08:35:00'),
  ('aa000000-0000-4000-8000-000000000007', '55555555-5555-4555-8555-555555555502', NULL,         'TUNAI', 30000.00, 'COMPLETED', '2025-02-20 13:00:00', '2025-02-20 13:05:00'),
  ('aa000000-0000-4000-8000-000000000008', '55555555-5555-4555-8555-555555555502', NULL,         'TUNAI', 25000.00, 'COMPLETED', '2025-03-10 15:15:00', '2025-03-10 15:20:00'),
  ('aa000000-0000-4000-8000-000000000009', '55555555-5555-4555-8555-555555555502', NULL,         'TUNAI', 29200.00, 'COMPLETED', '2025-04-22 09:45:00', '2025-04-22 09:50:00'),
  -- Item donations for Kempen 2 (jumlah NULL for goods)
  ('aa000000-0000-4000-8000-000000000010', '55555555-5555-4555-8555-555555555502', NULL,         'BARANG', NULL,     'COMPLETED', '2025-03-01 10:00:00', '2025-03-05 14:00:00'),
  ('aa000000-0000-4000-8000-000000000011', '55555555-5555-4555-8555-555555555502', NULL,         'BARANG', NULL,     'IN_PROCESS','2025-05-15 11:30:00', '2025-05-15 11:30:00'),

  -- ── Kempen 3: Latihan Kemahiran Vokasional OKU Pinang (LATIHAN) ───────────
  ('aa000000-0000-4000-8000-000000000012', '55555555-5555-4555-8555-555555555503', NULL,         'TUNAI', 10000.00, 'COMPLETED', '2025-03-05 09:00:00', '2025-03-05 09:05:00'),
  ('aa000000-0000-4000-8000-000000000013', '55555555-5555-4555-8555-555555555503', NULL,         'TUNAI', 12000.00, 'COMPLETED', '2025-03-25 14:00:00', '2025-03-25 14:05:00'),
  ('aa000000-0000-4000-8000-000000000014', '55555555-5555-4555-8555-555555555503', NULL,         'TUNAI',  9600.00, 'COMPLETED', '2025-04-18 10:30:00', '2025-04-18 10:35:00'),

  -- ── Kempen 4: Pusat Sehenti OKU Johor Bahru (INFRASTRUKTUR) ──────────────
  ('aa000000-0000-4000-8000-000000000015', '55555555-5555-4555-8555-555555555504', NULL,         'TUNAI', 50000.00, 'COMPLETED', '2025-01-20 08:00:00', '2025-01-20 08:05:00'),
  ('aa000000-0000-4000-8000-000000000016', '55555555-5555-4555-8555-555555555504', NULL,         'TUNAI', 30000.00, 'COMPLETED', '2025-02-14 11:00:00', '2025-02-14 11:05:00'),
  ('aa000000-0000-4000-8000-000000000017', '55555555-5555-4555-8555-555555555504', NULL,         'TUNAI', 25000.00, 'COMPLETED', '2025-03-30 15:45:00', '2025-03-30 15:50:00'),
  ('aa000000-0000-4000-8000-000000000018', '55555555-5555-4555-8555-555555555504', NULL,         'TUNAI', 13750.00, 'COMPLETED', '2025-04-28 10:00:00', '2025-04-28 10:05:00'),

  -- ── Kempen 5: Intervensi Awal Kanak-Kanak OKU Sabah (PENDIDIKAN) ─────────
  ('aa000000-0000-4000-8000-000000000019', '55555555-5555-4555-8555-555555555505', NULL,         'TUNAI', 15000.00, 'COMPLETED', '2025-02-18 09:00:00', '2025-02-18 09:05:00'),
  ('aa000000-0000-4000-8000-000000000020', '55555555-5555-4555-8555-555555555505', NULL,         'TUNAI', 20000.00, 'COMPLETED', '2025-03-22 13:30:00', '2025-03-22 13:35:00'),
  ('aa000000-0000-4000-8000-000000000021', '55555555-5555-4555-8555-555555555505', NULL,         'TUNAI',  9800.00, 'COMPLETED', '2025-05-01 10:15:00', '2025-05-01 10:20:00');

-- =============================================================
-- 2. SUMBANGAN_TUNAI (cash details — one row per TUNAI sumbangan)
-- =============================================================
INSERT INTO `sumbangan_tunai`
  (`idSumbanganTunai`, `idSumbangan`, `namaPenderma`, `emelPenderma`, `noTelefonPenderma`,
   `gatewayBayaran`, `kaedahBayaran`, `urlResit`, `createdAt`, `updatedAt`)
VALUES

  -- Kempen 1 cash donations
  ('bb000000-0000-4000-8000-000000000001', 'aa000000-0000-4000-8000-000000000001',
   'Hafizuddin bin Ramlan',     'hafizuddin@gmail.com',     '+60122334455', 'FPX',    'Online Banking', NULL, '2025-01-10 09:20:00', '2025-01-10 09:20:00'),
  ('bb000000-0000-4000-8000-000000000002', 'aa000000-0000-4000-8000-000000000002',
   'Syarifah Nora binti Idris', 'syarifahnora@yahoo.com',   '+60133445566', 'Stripe', 'Credit Card',    NULL, '2025-02-03 14:35:00', '2025-02-03 14:35:00'),
  ('bb000000-0000-4000-8000-000000000003', 'aa000000-0000-4000-8000-000000000003',
   'Tan Chee Keong',            'tanck88@hotmail.com',      '+60144556677', 'FPX',    'Online Banking', NULL, '2025-03-18 11:05:00', '2025-03-18 11:05:00'),
  ('bb000000-0000-4000-8000-000000000004', 'aa000000-0000-4000-8000-000000000004',
   'Rajendran a/l Subramaniam', 'rajendran.sub@gmail.com',  '+60155667788', 'Stripe', 'Debit Card',     NULL, '2025-04-05 16:50:00', '2025-04-05 16:50:00'),
  ('bb000000-0000-4000-8000-000000000005', 'aa000000-0000-4000-8000-000000000005',
   'Norzahra binti Kamarudin',  'norzahra.k@gmail.com',     '+60166778899', 'FPX',    'Online Banking', NULL, '2025-05-12 10:25:00', '2025-05-12 10:25:00'),

  -- Kempen 2 cash donations
  ('bb000000-0000-4000-8000-000000000006', 'aa000000-0000-4000-8000-000000000006',
   'Lim Boon Huat',             'lboonhuat@gmail.com',      '+60177889900', 'Stripe', 'Credit Card',    NULL, '2025-02-05 08:35:00', '2025-02-05 08:35:00'),
  ('bb000000-0000-4000-8000-000000000007', 'aa000000-0000-4000-8000-000000000007',
   'Aminah binti Zainudin',     'aminahz@yahoo.com',        '+60188990011', 'FPX',    'Online Banking', NULL, '2025-02-20 13:05:00', '2025-02-20 13:05:00'),
  ('bb000000-0000-4000-8000-000000000008', 'aa000000-0000-4000-8000-000000000008',
   'Krishnan a/l Pillai',       'krishnan.pillai@gmail.com','+60199001122', 'FPX',    'Online Banking', NULL, '2025-03-10 15:20:00', '2025-03-10 15:20:00'),
  ('bb000000-0000-4000-8000-000000000009', 'aa000000-0000-4000-8000-000000000009',
   'Farah Diyana binti Mustafa','farahd.mustafa@gmail.com', '+60111223344', 'Stripe', 'Debit Card',     NULL, '2025-04-22 09:50:00', '2025-04-22 09:50:00'),

  -- Kempen 3 cash donations
  ('bb000000-0000-4000-8000-000000000010', 'aa000000-0000-4000-8000-000000000012',
   'Wong Mei Ling',             'wongmeiling@gmail.com',    '+60122334466', 'FPX',    'Online Banking', NULL, '2025-03-05 09:05:00', '2025-03-05 09:05:00'),
  ('bb000000-0000-4000-8000-000000000011', 'aa000000-0000-4000-8000-000000000013',
   'Mohd Faris bin Zulkifli',   'mfaris.zul@gmail.com',     '+60133445577', 'Stripe', 'Credit Card',    NULL, '2025-03-25 14:05:00', '2025-03-25 14:05:00'),
  ('bb000000-0000-4000-8000-000000000012', 'aa000000-0000-4000-8000-000000000014',
   'Anbalagan a/l Krishnasamy', 'anbalagan.k@yahoo.com',    '+60144556688', 'FPX',    'Online Banking', NULL, '2025-04-18 10:35:00', '2025-04-18 10:35:00'),

  -- Kempen 4 cash donations
  ('bb000000-0000-4000-8000-000000000013', 'aa000000-0000-4000-8000-000000000015',
   'Zulaikha binti Hamdan',     'zulaikha.h@gmail.com',     '+60155667799', 'Stripe', 'Credit Card',    NULL, '2025-01-20 08:05:00', '2025-01-20 08:05:00'),
  ('bb000000-0000-4000-8000-000000000014', 'aa000000-0000-4000-8000-000000000016',
   'Ong Kah Wai',               'ong.kahwai@gmail.com',     '+60166778800', 'FPX',    'Online Banking', NULL, '2025-02-14 11:05:00', '2025-02-14 11:05:00'),
  ('bb000000-0000-4000-8000-000000000015', 'aa000000-0000-4000-8000-000000000017',
   'Siva a/l Ramasamy',         'siva.ramasamy@gmail.com',  '+60177889911', 'FPX',    'Online Banking', NULL, '2025-03-30 15:50:00', '2025-03-30 15:50:00'),
  ('bb000000-0000-4000-8000-000000000016', 'aa000000-0000-4000-8000-000000000018',
   'Nor Hidayah binti Azhar',   'norhidayah.a@gmail.com',   '+60188990022', 'Stripe', 'Debit Card',     NULL, '2025-04-28 10:05:00', '2025-04-28 10:05:00'),

  -- Kempen 5 cash donations
  ('bb000000-0000-4000-8000-000000000017', 'aa000000-0000-4000-8000-000000000019',
   'Rosmawati binti Daud',      'rosmawati.d@yahoo.com',    '+60199001133', 'FPX',    'Online Banking', NULL, '2025-02-18 09:05:00', '2025-02-18 09:05:00'),
  ('bb000000-0000-4000-8000-000000000018', 'aa000000-0000-4000-8000-000000000020',
   'Chong Wei Jian',            'chong.weijian@gmail.com',  '+60111223355', 'Stripe', 'Credit Card',    NULL, '2025-03-22 13:35:00', '2025-03-22 13:35:00'),
  ('bb000000-0000-4000-8000-000000000019', 'aa000000-0000-4000-8000-000000000021',
   'Sulastri binti Ibrahim',    'sulastri.ibrahim@gmail.com','+60122334477','FPX',    'Online Banking', NULL, '2025-05-01 10:20:00', '2025-05-01 10:20:00');

-- =============================================================
-- 3. SUMBANGAN_BARANG (item details — Kempen 2 only)
-- =============================================================
INSERT INTO `sumbangan_barang`
  (`idSumbanganBarang`, `idSumbangan`, `namaPenderma`, `noTelefonPenderma`, `alamatPenderma`,
   `jenisBarang`, `kuantiti`, `keadaan`, `penerangan`, `gambar`, `anggaran`,
   `tarikhAmbil`, `masaAmbil`, `noRujukan`, `catatan`, `createdAt`, `updatedAt`)
VALUES
  (
    'cc000000-0000-4000-8000-000000000001',
    'aa000000-0000-4000-8000-000000000010',
    'Halimah binti Salleh', '+60133556677',
    'No 12, Jalan Kenanga 3, Taman Maju, 68000 Ampang, Selangor',
    'Kerusi Roda Standard', 5, 'GOOD',
    'Kerusi roda dalam keadaan baik, telah digunakan kurang dari 2 tahun. Masih berfungsi dengan sempurna.',
    '[]', 8000.00,
    '2025-03-03', '10:00',
    'BARANG-20250301-0001',
    'Penderma bersedia untuk dihantar ke pusat pengumpulan.',
    '2025-03-01 10:00:00', '2025-03-05 14:00:00'
  ),
  (
    'cc000000-0000-4000-8000-000000000002',
    'aa000000-0000-4000-8000-000000000011',
    'Devindran a/l Nair', '+60144667788',
    'Unit 5-12, Residensi Harmoni, Jalan Gombak, 53000 Kuala Lumpur',
    'Alat Bantu Dengar', 10, 'NEW',
    '10 unit alat bantu dengar jenama Siemens model Lotus, masih dalam kotak asal. Dibeli tetapi tidak digunakan.',
    '[]', 3500.00,
    '2025-05-20', '14:00',
    'BARANG-20250515-0002',
    'Penderma akan hadir sendiri ke pusat.',
    '2025-05-15 11:30:00', '2025-05-15 11:30:00'
  );

SET FOREIGN_KEY_CHECKS = 1;
