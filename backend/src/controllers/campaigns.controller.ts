import { Request, Response } from 'express'
import { Op, Order, literal } from 'sequelize'
import type { AuthRequest } from '../middleware/auth.js'
import { Campaign, Organization, Donation, CashDonation, User, Notification } from '../model/index.js'

export async function listCampaigns(req: Request, res: Response): Promise<void> {
  const {
    search, category, organizationId, status,
    targetMin, targetMax, sortBy,
    page = '1', limit = '6',
  } = req.query as Record<string, string>

  const where: any = {}

  if (search) {
    where[Op.or] = [
      { tajukKempen: { [Op.like]: `%${search}%` } },
      { deskripsi: { [Op.like]: `%${search}%` } },
    ]
  }

  if (category) where.kategori = { [Op.in]: category.split(',') }
  if (organizationId) where.idOrganisasi = Number(organizationId)

  if (status && status !== 'all') {
    if (status === 'ending_soon') {
      where.status = 'ACTIVE'
      where.tarikhTamat = { [Op.lte]: new Date(Date.now() + 7 * 86400000) }
    } else {
      where.status = status.toUpperCase()
    }
  } else {
    where.status = { [Op.notIn]: ['DRAFT', 'PAUSED', 'MENUNGGU_KELULUSAN', 'PINDAAN_DIPERLUKAN', 'DITOLAK'] }
  }

  const amountWhere: any = {}
  if (targetMin) amountWhere[Op.gte] = Number(targetMin)
  if (targetMax) amountWhere[Op.lte] = Number(targetMax)
  if (Object.keys(amountWhere).length > 0 || Object.getOwnPropertySymbols(amountWhere).length > 0) {
    where.jumlahSasaran = amountWhere
  }

  let order: Order = [['tarikhCipta', 'DESC']]
  switch (sortBy) {
    case 'ending_soon':   order = [['tarikhTamat', 'ASC']]; break
    case 'most_popular':  order = [['bilanganPenderma', 'DESC']]; break
    case 'highest_progress': order = [[literal('jumlahSemasa / jumlahSasaran'), 'DESC']]; break
  }

  const pageNum  = Math.max(1, parseInt(page))
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)))

  try {
    const { count, rows } = await Campaign.findAndCountAll({
      where,
      include: [{
        model: Organization,
        as: 'organisasi',
        attributes: ['idOrganisasi', 'namaOrganisasi', 'logo'],
      }],
      order,
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
      distinct: true,
    })

    res.json({
      success: true,
      data: { data: rows, total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) },
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getCampaign(req: Request, res: Response): Promise<void> {
  try {
    const campaign = await Campaign.findByPk(req.params.id as string, {
      include: [
        { model: Organization, as: 'organisasi' },
        { model: User, as: 'pencipta', attributes: ['idPengguna', 'namaLengkap'] },
      ],
    })
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }
    res.json({ success: true, data: campaign })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function createCampaign(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const manager = await User.findByPk(req.user.userId)
    if (!manager?.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Tiada organisasi berdaftar' })
      return
    }

    const {
      title, description, objectives, category, targetAmount,
      acceptItems, acceptedItemTypes, mainImage, gallery,
      videoUrl, startDate, endDate,
    } = req.body

    if (!title || !description || !category || !targetAmount) {
      res.status(400).json({ success: false, error: 'Maklumat kempen tidak lengkap' })
      return
    }

    const isPentadbir = manager.perananOrg === 'PENTADBIR'
    const initialStatus = isPentadbir ? 'DRAFT' : 'MENUNGGU_KELULUSAN'

    const campaign = await Campaign.create({
      idOrganisasi: manager.idOrganisasi,
      idPencipta: manager.idPengguna,
      tajukKempen: title,
      deskripsi: description,
      objektif: objectives ?? [],
      kategori: category,
      jumlahSasaran: Number(targetAmount),
      terimaSumbangan: acceptItems ?? false,
      jenisSumbanganDiterima: acceptedItemTypes ?? [],
      gambarUtama: mainImage ?? null,
      galeri: gallery ?? [],
      urlVideo: videoUrl ?? null,
      tarikhMula: startDate ? new Date(startDate) : new Date(),
      tarikhTamat: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 86400000),
      status: initialStatus,
    })

    if (initialStatus === 'MENUNGGU_KELULUSAN') {
      User.findOne({ where: { idOrganisasi: manager.idOrganisasi, perananOrg: 'PENTADBIR' } })
        .then(pentadbir => (pentadbir && pentadbir.idPengguna !== manager.idPengguna
          ? Notification.create({
              idPengguna: pentadbir.idPengguna!,
              jenis: 'CAMPAIGN_UPDATE',
              tajuk: 'Kempen Baharu Menunggu Semakan',
              mesej: `${manager.namaLengkap} telah mencipta kempen "${campaign.tajukKempen}" yang memerlukan kelulusan anda.`,
              pautan: '/org/dashboard',
            })
          : null))
        .catch(() => {})
    }

    res.status(201).json({ success: true, data: campaign })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getMyCampaigns(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const campaigns = await Campaign.findAll({
      where: { idPencipta: req.user.userId },
      include: [{
        model: Organization,
        as: 'organisasi',
        attributes: ['idOrganisasi', 'namaOrganisasi', 'logo'],
      }],
      order: [['tarikhCipta', 'DESC']],
    })

    res.json({ success: true, data: campaigns })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function updateCampaign(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const campaign = await Campaign.findByPk(req.params.id as string)
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }

    const updater = await User.findByPk(req.user.userId)
    if (req.user.role !== 'ADMIN') {
      if (updater?.idOrganisasi !== campaign.idOrganisasi) {
        res.status(403).json({ success: false, error: 'Akses tidak dibenarkan' })
        return
      }
    }

    const {
      title, description, objectives, targetAmount, acceptItems,
      acceptedItemTypes, mainImage, gallery, videoUrl, startDate, endDate, status,
    } = req.body

    const isResubmit =
      campaign.status === 'PINDAAN_DIPERLUKAN' &&
      campaign.idPencipta === updater?.idPengguna

    await campaign.update({
      ...(title !== undefined           && { tajukKempen: title }),
      ...(description !== undefined     && { deskripsi: description }),
      ...(objectives !== undefined      && { objektif: objectives }),
      ...(targetAmount !== undefined    && { jumlahSasaran: Number(targetAmount) }),
      ...(acceptItems !== undefined     && { terimaSumbangan: acceptItems }),
      ...(acceptedItemTypes !== undefined && { jenisSumbanganDiterima: acceptedItemTypes }),
      ...(mainImage !== undefined       && { gambarUtama: mainImage }),
      ...(gallery !== undefined         && { galeri: gallery }),
      ...(videoUrl !== undefined        && { urlVideo: videoUrl }),
      ...(startDate !== undefined       && { tarikhMula: new Date(startDate) }),
      ...(endDate !== undefined         && { tarikhTamat: new Date(endDate) }),
      ...(status !== undefined          && { status }),
      ...(isResubmit && status === undefined && { status: 'MENUNGGU_KELULUSAN', catatanPindaan: null }),
    })

    if (isResubmit && status === undefined) {
      User.findOne({ where: { idOrganisasi: campaign.idOrganisasi, perananOrg: 'PENTADBIR' } })
        .then(pentadbir => (pentadbir && pentadbir.idPengguna !== updater?.idPengguna
          ? Notification.create({
              idPengguna: pentadbir.idPengguna!,
              jenis: 'CAMPAIGN_UPDATE',
              tajuk: 'Kempen Dikemaskini untuk Semakan',
              mesej: `Kempen "${campaign.tajukKempen}" telah dikemaskini dan menunggu semakan anda semula.`,
              pautan: '/org/dashboard',
            })
          : null))
        .catch(() => {})
    }

    res.json({ success: true, data: campaign })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getCampaignDonations(req: Request, res: Response): Promise<void> {
  const { page = '1', limit = '10' } = req.query as Record<string, string>
  const campaignId = req.params.id as string

  try {
    const campaign = await Campaign.findByPk(campaignId)
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }

    const pageNum  = Math.max(1, parseInt(page))
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)))

    const { count, rows } = await Donation.findAndCountAll({
      where: { idKempen: campaignId, jenisSumbangan: 'TUNAI', status: 'COMPLETED' },
      include: [{ model: CashDonation, as: 'tunai' }],
      order: [['tarikhSumbang', 'DESC']],
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
      distinct: true,
    })

    res.json({
      success: true,
      data: { data: rows, total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) },
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getOrgCampaigns(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }
  try {
    const member = await User.findByPk(req.user.userId)
    if (!member?.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Tiada organisasi berdaftar' })
      return
    }
    const campaigns = await Campaign.findAll({
      where: { idOrganisasi: member.idOrganisasi },
      include: [
        { model: Organization, as: 'organisasi', attributes: ['idOrganisasi', 'namaOrganisasi', 'logo'] },
        { model: User, as: 'pencipta', attributes: ['idPengguna', 'namaLengkap'] },
      ],
      order: [['tarikhCipta', 'DESC']],
    })
    res.json({ success: true, data: campaigns })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function approveCampaign(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }
  try {
    const pentadbir = await User.findByPk(req.user.userId)
    if (pentadbir?.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pentadbir organisasi boleh meluluskan kempen' })
      return
    }
    const campaign = await Campaign.findByPk(req.params.id as string)
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }
    if (campaign.idOrganisasi !== pentadbir.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Akses tidak dibenarkan' })
      return
    }
    if (campaign.status !== 'MENUNGGU_KELULUSAN') {
      res.status(400).json({ success: false, error: 'Kempen tidak dalam status menunggu kelulusan' })
      return
    }
    await campaign.update({ status: 'DRAFT', catatanPindaan: null })

    Notification.create({
      idPengguna: campaign.idPencipta!,
      jenis: 'CAMPAIGN_UPDATE',
      tajuk: 'Kempen Diluluskan',
      mesej: `Kempen "${campaign.tajukKempen}" anda telah diluluskan dan kini dalam status draf. Sila aktifkan kempen untuk menerima sumbangan.`,
      pautan: '/org/dashboard',
    }).catch(() => {})

    res.json({ success: true, data: campaign })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function rejectCampaign(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }
  try {
    const pentadbir = await User.findByPk(req.user.userId)
    if (pentadbir?.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pentadbir organisasi boleh menolak kempen' })
      return
    }
    const campaign = await Campaign.findByPk(req.params.id as string)
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }
    if (campaign.idOrganisasi !== pentadbir.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Akses tidak dibenarkan' })
      return
    }
    if (campaign.status !== 'MENUNGGU_KELULUSAN') {
      res.status(400).json({ success: false, error: 'Kempen tidak dalam status menunggu kelulusan' })
      return
    }
    const { note } = req.body
    await campaign.update({ status: 'DITOLAK', catatanPindaan: note ?? null })

    Notification.create({
      idPengguna: campaign.idPencipta!,
      jenis: 'CAMPAIGN_UPDATE',
      tajuk: 'Kempen Ditolak',
      mesej: `Kempen "${campaign.tajukKempen}" anda telah ditolak.${note ? ` Sebab: ${note}` : ''}`,
      pautan: '/org/dashboard',
    }).catch(() => {})

    res.json({ success: true, data: campaign })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function returnForAmendment(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }
  try {
    const pentadbir = await User.findByPk(req.user.userId)
    if (pentadbir?.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pentadbir organisasi boleh memulangkan kempen' })
      return
    }
    const campaign = await Campaign.findByPk(req.params.id as string)
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }
    if (campaign.idOrganisasi !== pentadbir.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Akses tidak dibenarkan' })
      return
    }
    if (campaign.status !== 'MENUNGGU_KELULUSAN') {
      res.status(400).json({ success: false, error: 'Kempen tidak dalam status menunggu kelulusan' })
      return
    }
    const { note } = req.body
    await campaign.update({ status: 'PINDAAN_DIPERLUKAN', catatanPindaan: note ?? null })

    Notification.create({
      idPengguna: campaign.idPencipta!,
      jenis: 'CAMPAIGN_UPDATE',
      tajuk: 'Pindaan Diperlukan',
      mesej: `Kempen "${campaign.tajukKempen}" memerlukan pindaan sebelum boleh diluluskan.${note ? ` Nota: ${note}` : ''}`,
      pautan: '/org/dashboard',
    }).catch(() => {})

    res.json({ success: true, data: campaign })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// Placeholder — a CampaignUpdate model is not yet defined in the schema.
export async function getCampaignUpdates(req: Request, res: Response): Promise<void> {
  const campaign = await Campaign.findByPk(req.params.id as string)
  if (!campaign) {
    res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
    return
  }
  res.json({ success: true, data: [] })
}
