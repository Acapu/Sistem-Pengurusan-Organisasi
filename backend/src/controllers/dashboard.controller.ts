import { Response } from 'express'
import { Op, fn, col } from 'sequelize'
import type { AuthRequest } from '../middleware/auth.js'
import { User, Organization, Campaign, Donation, CashDonation, ItemDonation } from '../model/index.js'

export async function getDashboardStats(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  const { userId, role } = req.user

  try {
    if (role === 'PUBLIC') {
      const [totalResult, campaignsSupported, itemResult] = await Promise.all([
        Donation.findOne({
          attributes: [[fn('COALESCE', fn('SUM', col('jumlah')), 0), 'total']],
          where: { idPengguna: userId, jenisSumbangan: 'TUNAI', status: 'COMPLETED' },
          raw: true,
        }) as Promise<any>,

        Donation.count({
          distinct: true,
          col: 'idKempen',
          where: { idPengguna: userId, jenisSumbangan: 'TUNAI', status: 'COMPLETED' },
        }),

        ItemDonation.findOne({
          attributes: [[fn('COALESCE', fn('SUM', col('kuantiti')), 0), 'total']],
          include: [{
            model: Donation,
            as: 'sumbangan',
            where: { idPengguna: userId },
            attributes: [],
          }],
          raw: true,
        }) as Promise<any>,
      ])

      res.json({
        success: true,
        data: {
          totalDonations: Number(totalResult?.total ?? 0),
          campaignsSupported,
          itemsDonated: Number(itemResult?.total ?? 0),
        },
      })
      return
    }

    if (role === 'ORG_MANAGER') {
      const manager = await User.findByPk(userId)
      if (!manager?.idOrganisasi) {
        res.json({ success: true, data: { activeCampaigns: 0, totalFundsRaised: 0, totalDonors: 0, pendingItems: 0 } })
        return
      }

      const orgCampaigns = await Campaign.findAll({
        where: { idPencipta: manager.idPengguna },
        attributes: ['idKempen', 'status'],
        raw: true,
      })
      const campaignIds = orgCampaigns.map((c: any) => c.idKempen)

      if (campaignIds.length === 0) {
        res.json({ success: true, data: { activeCampaigns: 0, totalFundsRaised: 0, totalDonors: 0, pendingItems: 0 } })
        return
      }

      const [activeCampaigns, fundResult, totalDonors, pendingItems] = await Promise.all([
        Campaign.count({ where: { idPencipta: manager.idPengguna, status: 'ACTIVE' } }),

        Donation.findOne({
          attributes: [[fn('COALESCE', fn('SUM', col('jumlah')), 0), 'total']],
          where: { idKempen: { [Op.in]: campaignIds }, jenisSumbangan: 'TUNAI', status: 'COMPLETED' },
          raw: true,
        }) as Promise<any>,

        Donation.count({
          distinct: true,
          col: 'idPengguna',
          where: {
            idKempen: { [Op.in]: campaignIds },
            jenisSumbangan: 'TUNAI',
            status: 'COMPLETED',
            idPengguna: { [Op.ne]: null },
          },
        }),

        Donation.count({
          where: { idKempen: { [Op.in]: campaignIds }, jenisSumbangan: 'BARANG', status: 'PENDING' },
        }),
      ])

      res.json({
        success: true,
        data: {
          activeCampaigns,
          totalFundsRaised: Number(fundResult?.total ?? 0),
          totalDonors,
          pendingItems,
        },
      })
      return
    }

    if (role === 'ADMIN') {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const [pendingOrganizations, activeOrganizations, activeCampaigns, todayTransactions] = await Promise.all([
        Organization.count({ where: { status: 'PENDING' } }),
        Organization.count({ where: { status: 'APPROVED' } }),
        Campaign.count({ where: { status: 'ACTIVE' } }),
        Donation.count({
          where: {
            jenisSumbangan: 'TUNAI',
            tarikhSumbang: { [Op.gte]: today, [Op.lt]: tomorrow },
          },
        }),
      ])

      res.json({
        success: true,
        data: { pendingOrganizations, activeOrganizations, activeCampaigns, todayTransactions },
      })
      return
    }

    res.json({ success: true, data: {} })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getDashboardActivity(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const { userId } = req.user

    const [cashRows, itemRows] = await Promise.all([
      Donation.findAll({
        where: { idPengguna: userId, jenisSumbangan: 'TUNAI' },
        include: [
          { model: CashDonation, as: 'tunai', attributes: [] },
          { model: Campaign, as: 'kempen', attributes: ['tajukKempen'] },
        ],
        order: [['tarikhSumbang', 'DESC']],
        limit: 10,
        raw: true,
        nest: true,
      }),

      Donation.findAll({
        where: { idPengguna: userId, jenisSumbangan: 'BARANG' },
        include: [
          { model: ItemDonation, as: 'barang', attributes: ['noRujukan', 'jenisBarang', 'kuantiti'] },
          { model: Campaign, as: 'kempen', attributes: ['tajukKempen'] },
        ],
        order: [['tarikhSumbang', 'DESC']],
        limit: 10,
        raw: true,
        nest: true,
      }),
    ])

    const cashActivity = (cashRows as any[]).map(d => ({
      id: d.idSumbangan,
      type: 'CASH_DONATION' as const,
      description: `Derma tunai RM${d.jumlah} untuk kempen "${d.kempen?.tajukKempen ?? 'Tidak diketahui'}"`,
      amount: d.jumlah,
      createdAt: d.tarikhSumbang,
    }))

    const itemActivity = (itemRows as any[]).map(d => ({
      id: d.idSumbangan,
      type: 'ITEM_DONATION' as const,
      description: `Derma ${d.barang?.kuantiti} unit ${d.barang?.jenisBarang} untuk kempen "${d.kempen?.tajukKempen ?? 'Tidak diketahui'}"`,
      referenceNumber: d.barang?.noRujukan,
      createdAt: d.tarikhSumbang,
    }))

    const activity = [...cashActivity, ...itemActivity]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20)

    res.json({ success: true, data: activity })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getMonthlyTrend(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const manager = await User.findByPk(req.user.userId)
    if (!manager?.idOrganisasi) {
      res.json({ success: true, data: [] })
      return
    }

    const orgCampaigns = await Campaign.findAll({
      where: { idOrganisasi: manager.idOrganisasi },
      attributes: ['idKempen'],
      raw: true,
    })
    const campaignIds = orgCampaigns.map((c: any) => c.idKempen)

    if (campaignIds.length === 0) {
      res.json({ success: true, data: [] })
      return
    }

    const year = Number(req.query.year) || new Date().getFullYear()
    const start = new Date(year, 0, 1)
    const end   = new Date(year, 11, 31, 23, 59, 59)
    const MALAY_MONTHS = ['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogs','Sep','Okt','Nov','Dis']

    const [cashRows, countRows] = await Promise.all([
      Donation.findAll({
        attributes: [
          [fn('DATE_FORMAT', col('tarikhSumbang'), '%Y-%m'), 'ym'],
          [fn('COALESCE', fn('SUM', col('jumlah')), 0), 'total'],
        ],
        where: {
          idKempen: { [Op.in]: campaignIds },
          jenisSumbangan: 'TUNAI',
          status: 'COMPLETED',
          tarikhSumbang: { [Op.between]: [start, end] },
        },
        group: [fn('DATE_FORMAT', col('tarikhSumbang'), '%Y-%m')],
        order: [[fn('DATE_FORMAT', col('tarikhSumbang'), '%Y-%m'), 'ASC']],
        raw: true,
      }) as Promise<any[]>,

      Donation.findAll({
        attributes: [
          [fn('DATE_FORMAT', col('tarikhSumbang'), '%Y-%m'), 'ym'],
          [fn('COUNT', col('idSumbangan')), 'count'],
        ],
        where: {
          idKempen: { [Op.in]: campaignIds },
          tarikhSumbang: { [Op.between]: [start, end] },
        },
        group: [fn('DATE_FORMAT', col('tarikhSumbang'), '%Y-%m')],
        order: [[fn('DATE_FORMAT', col('tarikhSumbang'), '%Y-%m'), 'ASC']],
        raw: true,
      }) as Promise<any[]>,
    ])

    const result = []
    for (let i = 0; i < 12; i++) {
      const ym = `${year}-${String(i + 1).padStart(2, '0')}`
      const cashRow  = cashRows.find((r: any) => r.ym === ym)
      const countRow = countRows.find((r: any) => r.ym === ym)
      result.push({
        month:    MALAY_MONTHS[i],
        tunai:    cashRow  ? Number(cashRow.total)  : 0,
        bilangan: countRow ? Number(countRow.count) : 0,
      })
    }

    res.json({ success: true, data: result })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getRecommendedCampaigns(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const campaigns = await Campaign.findAll({
      where: { status: 'ACTIVE' },
      include: [{ model: Organization, as: 'organisasi', attributes: ['idOrganisasi', 'namaOrganisasi', 'logo'] }],
      order: [['bilanganPenderma', 'DESC']],
      limit: 4,
    })
    res.json({ success: true, data: campaigns })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}
