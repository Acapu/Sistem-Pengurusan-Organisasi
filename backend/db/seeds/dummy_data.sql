-- =============================================================
-- SPOKU Dummy Seed Data
-- Tables: organisasi, pengguna, kempen
-- All passwords are "test1234" (bcrypt, 10 rounds)
-- Run: mysql -u root -p spoku_db < dummy_data.sql
-- =============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- Reusable bcrypt hash for "test1234"
SET @pw = '$2a$10$iPemE/AOJGpddp4fg75d2.D1m2NL29o/uues2NNiacyORC.528e8m';

-- =============================================================
-- 1. ORGANISASI
-- =============================================================
INSERT INTO `organisasi`
  (`idOrganisasi`, `namaOrganisasi`, `noPendaftaran`, `alamat`, `emel`, `noTelefon`,
   `laman`, `visi`, `misi`, `tahunDitubuhkan`, `bilanganAhli`, `status`,
   `tarikhDaftar`, `updatedAt`)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Persatuan OKU Selangor',
    'PPM-001-12-12012010',
    'No 12, Jalan Utama, Seksyen 7, 40150 Shah Alam, Selangor',
    'admin@okuselangor.org.my',
    '+60355101234',
    'https://www.okuselangor.org.my',
    'Menjadi organisasi terkemuka dalam memperjuangkan hak dan kesejahteraan golongan OKU di Selangor.',
    'Menyediakan program bantuan, latihan kemahiran dan advokasi bagi meningkatkan kualiti hidup OKU.',
    2010, 320, 'APPROVED',
    '2024-01-15 08:00:00', '2024-01-20 10:00:00'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Yayasan Harapan OKU Malaysia',
    'PPM-002-08-05032015',
    'No 45, Jalan Ampang, 50450 Kuala Lumpur, WP Kuala Lumpur',
    'info@yayasanharapanoku.my',
    '+60321234567',
    'https://www.yayasanharapanoku.my',
    'Membina masyarakat inklusif di mana setiap individu OKU dapat hidup dengan maruah dan potensi penuh.',
    'Memberikan sokongan pendidikan, pekerjaan dan perubatan kepada golongan OKU di seluruh Malaysia.',
    2015, 580, 'APPROVED',
    '2024-02-01 09:00:00', '2024-02-10 11:00:00'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Pusat Kebajikan OKU Pulau Pinang',
    'PPM-003-15-20062018',
    'No 8, Jalan Masjid Negeri, 11600 Georgetown, Pulau Pinang',
    'contact@pkokupinang.org',
    '+60422334455',
    'https://www.pkokupinang.org',
    'Mewujudkan persekitaran mesra OKU di Pulau Pinang melalui program kebajikan yang berterusan.',
    'Menyediakan kemudahan, terapi dan program pemulihan kepada OKU tanpa mengira latar belakang.',
    2018, 210, 'APPROVED',
    '2024-02-20 10:00:00', '2024-03-01 09:00:00'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Pertubuhan Bantuan OKU Johor',
    'PPM-004-22-14092019',
    'No 30, Jalan Abdul Samad, 80100 Johor Bahru, Johor',
    'info@pbokujohor.org.my',
    '+60732112233',
    'https://www.pbokujohor.org.my',
    'Memastikan setiap OKU di Johor mendapat peluang yang sama dalam pendidikan dan pekerjaan.',
    'Menjalankan program latihan kemahiran, advokasi hak OKU dan bantuan peralatan keperluan khas.',
    2019, 175, 'APPROVED',
    '2024-03-05 08:30:00', '2024-03-15 10:30:00'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Persatuan Ibu Bapa Kanak-Kanak OKU Sabah',
    'PPM-005-09-30112020',
    'Lot 18, Jalan Lintas, 88300 Kota Kinabalu, Sabah',
    'admin@pibbokusabah.org',
    '+60882233445',
    'https://www.pibbokusabah.org',
    'Memperkasakan keluarga dan kanak-kanak OKU di Sabah melalui pendidikan inklusif dan sokongan komuniti.',
    'Menyediakan program intervensi awal, sokongan keluarga dan advokasi pendidikan untuk kanak-kanak OKU.',
    2020, 140, 'APPROVED',
    '2024-03-20 09:00:00', '2024-04-01 11:00:00'
  );

-- =============================================================
-- 2. PENGGUNA (1 ADMIN + 5 ORG_MANAGER)
-- =============================================================
INSERT INTO `pengguna`
  (`idPengguna`, `namaLengkap`, `emel`, `kataLaluan`, `noTelefon`,
   `tahapAkses`, `statusAktif`, `idOrganisasi`, `jawatan`, `perananOrg`, `statusPengesahan`,
   `avatar`, `tarikhDaftar`, `tarikhKemaskini`)
VALUES
  -- System Admin
  (
    '44444444-4444-4444-8444-444444444401',
    'Ahmad Fadzil bin Razali',
    'admin@spoku.gov.my',
    @pw,
    '+60123456789',
    'ADMIN', 1, NULL, 'Pentadbir Sistem', NULL, 1,
    NULL, '2024-01-01 08:00:00', '2024-01-01 08:00:00'
  ),
  -- ORG_MANAGER: Persatuan OKU Selangor
  (
    '22222222-2222-4222-8222-222222222201',
    'Nurul Ain binti Mahmud',
    'nurulain@okuselangor.org.my',
    @pw,
    '+60112223344',
    'ORG_MANAGER', 1,
    '11111111-1111-4111-8111-111111111101',
    'Pengurus Eksekutif', 'PENTADBIR', 1,
    NULL, '2024-01-15 09:00:00', '2024-01-15 09:00:00'
  ),
  -- ORG_MANAGER: Yayasan Harapan OKU Malaysia
  (
    '22222222-2222-4222-8222-222222222202',
    'Mohd Azri bin Hashim',
    'mohdazri@yayasanharapanoku.my',
    @pw,
    '+60198887766',
    'ORG_MANAGER', 1,
    '11111111-1111-4111-8111-111111111102',
    'Pengarah Operasi', 'PENTADBIR', 1,
    NULL, '2024-02-01 10:00:00', '2024-02-01 10:00:00'
  ),
  -- ORG_MANAGER: Pusat Kebajikan OKU Pulau Pinang
  (
    '22222222-2222-4222-8222-222222222203',
    'Siti Rahmah binti Othman',
    'sitirahmah@pkokupinang.org',
    @pw,
    '+60164455667',
    'ORG_MANAGER', 1,
    '11111111-1111-4111-8111-111111111103',
    'Pengurus Program', 'PENTADBIR', 1,
    NULL, '2024-02-20 11:00:00', '2024-02-20 11:00:00'
  ),
  -- ORG_MANAGER: Pertubuhan Bantuan OKU Johor
  (
    '22222222-2222-4222-8222-222222222204',
    'Kamaruddin bin Yusof',
    'kamaruddin@pbokujohor.org.my',
    @pw,
    '+60177665544',
    'ORG_MANAGER', 1,
    '11111111-1111-4111-8111-111111111104',
    'Penyelaras Projek', 'PENTADBIR', 1,
    NULL, '2024-03-05 09:30:00', '2024-03-05 09:30:00'
  ),
  -- ORG_MANAGER: Persatuan Ibu Bapa Kanak-Kanak OKU Sabah
  (
    '22222222-2222-4222-8222-222222222205',
    'Rozita binti Abdullah',
    'rozita@pibbokusabah.org',
    @pw,
    '+60168899001',
    'ORG_MANAGER', 1,
    '11111111-1111-4111-8111-111111111105',
    'Ketua Bahagian Kebajikan', 'PENTADBIR', 1,
    NULL, '2024-03-20 10:00:00', '2024-03-20 10:00:00'
  );

-- =============================================================
-- 3. KEMPEN
-- =============================================================
INSERT INTO `kempen`
  (`idKempen`, `idOrganisasi`, `idPencipta`, `tajukKempen`, `deskripsi`, `objektif`,
   `kategori`, `jumlahSasaran`, `jumlahSemasa`, `terimaSumbangan`,
   `jenisSumbanganDiterima`, `gambarUtama`, `galeri`, `urlVideo`,
   `tarikhMula`, `tarikhTamat`, `status`, `bilanganPenderma`,
   `tarikhCipta`, `updatedAt`)
VALUES
  -- Kempen 1: PENDIDIKAN (Selangor)
  (
    '55555555-5555-4555-8555-555555555501',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    'Tabung Biasiswa OKU Selangor 2025',
    'Program biasiswa tahunan untuk pelajar OKU yang cemerlang di peringkat universiti dan kolej. Dana ini membantu menampung yuran pengajian, buku teks dan kos sara hidup bagi memastikan pelajar OKU dapat meneruskan pengajian tanpa bebanan kewangan.',
    '["Membiayai yuran pengajian 30 pelajar OKU", "Menyediakan elaun bulanan RM300 selama 12 bulan", "Menyediakan buku dan peralatan pembelajaran"]',
    'PENDIDIKAN',
    150000.00, 87500.00, 0,
    '[]',
    NULL, '[]', NULL,
    '2025-01-01', '2025-12-31',
    'ACTIVE', 243,
    '2024-12-15 08:00:00', '2025-05-01 10:00:00'
  ),
  -- Kempen 2: KESIHATAN (KL)
  (
    '55555555-5555-4555-8555-555555555502',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    'Sumbangan Kerusi Roda & Alat Bantuan Mobiliti',
    'Kempen pengumpulan dana untuk membeli dan menderma kerusi roda elektrik, tongkat, alat bantu dengar dan peralatan mobiliti lain kepada OKU yang memerlukan di seluruh Malaysia. Setiap peralatan yang disumbangkan akan mengubah kehidupan penerimanya.',
    '["Membeli 50 unit kerusi roda standard", "Membeli 20 unit kerusi roda elektrik", "Menyediakan 100 unit alat bantu dengar", "Menampung kos penghantaran ke seluruh Malaysia"]',
    'KESIHATAN',
    200000.00, 134200.00, 1,
    '["Kerusi roda", "Tongkat", "Alat bantu dengar", "Walker"]',
    NULL, '[]', NULL,
    '2025-02-01', '2025-11-30',
    'ACTIVE', 412,
    '2025-01-20 09:00:00', '2025-05-10 11:00:00'
  ),
  -- Kempen 3: LATIHAN (Pulau Pinang)
  (
    '55555555-5555-4555-8555-555555555503',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222203',
    'Program Latihan Kemahiran Vokasional OKU Pinang',
    'Program latihan 6 bulan merangkumi kemahiran kraftangan, jahitan, pembuatan kek dan barangan bakeri, serta kemahiran digital asas. Peserta OKU akan mendapat sijil kemahiran yang diiktiraf dan bantuan untuk mencari pekerjaan atau memulakan perniagaan sendiri.',
    '["Melatih 60 peserta OKU dalam 4 kemahiran berbeza", "Menyediakan sijil kemahiran yang diiktiraf", "Membantu 80% peserta mendapat pekerjaan atau mulakan perniagaan", "Menyediakan modal permulaan perniagaan kecil"]',
    'LATIHAN',
    80000.00, 31600.00, 0,
    '[]',
    NULL, '[]', NULL,
    '2025-03-01', '2025-09-30',
    'ACTIVE', 98,
    '2025-02-10 10:00:00', '2025-04-20 09:00:00'
  ),
  -- Kempen 4: INFRASTRUKTUR (Johor)
  (
    '55555555-5555-4555-8555-555555555504',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222204',
    'Pusat Sehenti OKU Johor Bahru',
    'Pembinaan dan renovasi pusat komuniti mesra OKU yang lengkap dengan akses ramp, tandas OKU, bilik terapi fisio, bilik kaunseling dan kawasan rekreasi. Pusat ini akan menjadi hab utama perkhidmatan OKU di Johor Bahru dan kawasan sekitar.',
    '["Membina akses ramp di semua pintu masuk", "Menaik taraf 3 tandas menjadi mesra OKU", "Mewujudkan bilik terapi fisioterapi lengkap", "Menyediakan peralatan rekreasi adaptif"]',
    'INFRASTRUKTUR',
    300000.00, 118750.00, 0,
    '[]',
    NULL, '[]', NULL,
    '2025-01-15', '2025-10-31',
    'ACTIVE', 187,
    '2025-01-05 08:30:00', '2025-05-05 14:00:00'
  ),
  -- Kempen 5: PENDIDIKAN (Sabah)
  (
    '55555555-5555-4555-8555-555555555505',
    '11111111-1111-4111-8111-111111111105',
    '22222222-2222-4222-8222-222222222205',
    'Intervensi Awal Kanak-Kanak OKU Sabah',
    'Program intervensi awal komprehensif untuk kanak-kanak OKU berusia 2-7 tahun di Sabah, merangkumi terapi pertuturan, terapi cara kerja, fisioterapi dan sokongan psikologi. Program ini bertujuan memaksimumkan potensi perkembangan kanak-kanak OKU pada peringkat kritikal.',
    '["Menyediakan terapi pertuturan kepada 80 kanak-kanak OKU", "Menjalankan 500 sesi fisioterapi sepanjang program", "Melatih 40 ibu bapa dalam teknik sokongan di rumah", "Menerbitkan panduan intervensi awal dalam Bahasa Malaysia"]',
    'PENDIDIKAN',
    120000.00, 44800.00, 0,
    '[]',
    NULL, '[]', NULL,
    '2025-02-15', '2025-12-15',
    'ACTIVE', 156,
    '2025-02-01 09:00:00', '2025-04-30 10:30:00'
  );

SET FOREIGN_KEY_CHECKS = 1;
