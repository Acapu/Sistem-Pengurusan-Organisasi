import { Response } from 'express'
import { Op } from 'sequelize'
import type { AuthRequest } from '../middleware/auth.js'
import { User, Organization, Campaign, Donation, AuditLog, Notification, JoinRequest, PasswordResetToken, sequelize } from '../model/index.js'
import { logAudit } from '../services/auditLog.service.js'
import { sendOrganisationStatusEmail } from '../services/email.service.js'

async function getAdminName(userId: string): Promise<string | null> {
  try {
    const u = await User.findByPk(userId, { attributes: ['namaLengkap'] })
    return (u as any)?.namaLengkap ?? null
  } catch {
    return null
  }
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export async function getAdminStats(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const [totalUsers, activeUsers, pendingOrgs, activeOrgs, activeCampaigns, totalCampaigns, todayDonations] =
      await Promise.all([
        User.count(),
        User.count({ where: { statusAktif: true } }),
        Organization.count({ where: { status: 'PENDING' } }),
        Organization.count({ where: { status: 'APPROVED' } }),
        Campaign.count({ where: { status: 'ACTIVE' } }),
        Campaign.count(),
        Donation.count({
          where: {
            jenisSumbangan: 'TUNAI',
            tarikhSumbang: { [Op.gte]: today, [Op.lt]: tomorrow },
          },
        }),
      ])

    res.json({
      success: true,
      data: { totalUsers, activeUsers, pendingOrgs, activeOrgs, activeCampaigns, totalCampaigns, todayDonations },
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// ── Users ─────────────────────────────────────────────────────────────────────

export async function listUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const search = req.query.search as string | undefined
    const role = req.query.role as string | undefined
    const status = req.query.status as string | undefined
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20)
    const offset = (page - 1) * limit

    const where: any = {}
    if (search) {
      where[Op.or] = [
        { namaLengkap: { [Op.like]: `%${search}%` } },
        { emel: { [Op.like]: `%${search}%` } },
      ]
    }
    if (role && ['PUBLIC', 'ORG_MANAGER', 'ADMIN'].includes(role)) where.tahapAkses = role
    if (status === 'active') where.statusAktif = true
    if (status === 'inactive') where.statusAktif = false

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['kataLaluan'] },
      order: [['tarikhDaftar', 'DESC']],
      limit,
      offset,
    })

    res.json({
      success: true,
      data: { data: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) },
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function updateUserStatus(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = String(req.params.id)
    const { statusAktif } = req.body

    if (typeof statusAktif !== 'boolean') {
      res.status(400).json({ success: false, error: 'statusAktif mesti boolean' })
      return
    }
    if (id === req.user?.userId) {
      res.status(400).json({ success: false, error: 'Tidak boleh ubah status akaun sendiri' })
      return
    }

    const user = await User.findByPk(id)
    if (!user) {
      res.status(404).json({ success: false, error: 'Pengguna tidak dijumpai' })
      return
    }

    const statusLama = user.statusAktif
    await user.update({ statusAktif })
    res.json({ success: true, data: { statusAktif: user.statusAktif } })

    const adminName = await getAdminName(req.user!.userId)
    logAudit({
      userId: req.user?.userId,
      namaPengguna: adminName,
      peranan: req.user?.role,
      tindakan: statusAktif ? 'AKTIF' : 'NYAHAKTIF',
      modul: 'PENGGUNA',
      idSumber: user.idPengguna ?? undefined,
      perihal: `Akaun "${user.namaLengkap}" (${user.emel}) ${statusAktif ? 'diaktifkan' : 'dinyahaktifkan'}`,
      dataBefore: { statusAktif: statusLama },
      dataAfter: { statusAktif },
      ipAddress: req.ip,
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function deleteUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string

    if (id === req.user?.userId) {
      res.status(400).json({ success: false, error: 'Tidak boleh padam akaun sendiri' })
      return
    }

    const user = await User.findByPk(id)
    if (!user) {
      res.status(404).json({ success: false, error: 'Pengguna tidak dijumpai' })
      return
    }

    const snapshot = { id: user.idPengguna, nama: user.namaLengkap, emel: user.emel, peranan: user.tahapAkses }

    await sequelize.transaction(async (t) => {
      await PasswordResetToken.destroy({ where: { idPengguna: id }, transaction: t })
      await Notification.destroy({ where: { idPengguna: id }, transaction: t })
      await JoinRequest.destroy({ where: { idPengguna: id }, transaction: t })
      await Donation.update({ idPengguna: null }, { where: { idPengguna: id }, transaction: t })
      // Cancel running campaigns and null out creator attribution
      await Campaign.update(
        { idPencipta: null, status: 'CANCELLED' },
        { where: { idPencipta: id, status: { [Op.notIn]: ['COMPLETED', 'CANCELLED'] } }, transaction: t }
      )
      await Campaign.update(
        { idPencipta: null },
        { where: { idPencipta: id, status: { [Op.in]: ['COMPLETED', 'CANCELLED'] } }, transaction: t }
      )
      await user.destroy({ transaction: t })
    })

    res.json({ success: true, message: 'Akaun pengguna berjaya dipadam' })

    const adminName = await getAdminName(req.user!.userId)
    logAudit({
      userId: req.user?.userId,
      namaPengguna: adminName,
      peranan: req.user?.role,
      tindakan: 'PADAM',
      modul: 'PENGGUNA',
      idSumber: snapshot.id ?? undefined,
      perihal: `Akaun pengguna "${snapshot.nama}" (${snapshot.emel}) dipadam`,
      dataBefore: snapshot,
      ipAddress: req.ip,
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// ── Organizations ─────────────────────────────────────────────────────────────

export async function listAdminOrgs(req: AuthRequest, res: Response): Promise<void> {
  try {
    const status = req.query.status as string | undefined
    const search = req.query.search as string | undefined

    const where: any = {}
    if (status && ['PENDING', 'APPROVED', 'REJECTED', 'MORE_INFO_REQUIRED'].includes(status)) {
      where.status = status
    }
    if (search) {
      where[Op.or] = [
        { namaOrganisasi: { [Op.like]: `%${search}%` } },
        { noPendaftaran: { [Op.like]: `%${search}%` } },
        { emel: { [Op.like]: `%${search}%` } },
      ]
    }

    const orgs = await Organization.findAll({ where, order: [['tarikhDaftar', 'DESC']] })
    res.json({ success: true, data: orgs })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function verifyOrganization(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { status, reason } = req.body

    const validStatuses = ['APPROVED', 'MORE_INFO_REQUIRED']
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, error: 'Status tidak sah' })
      return
    }

    const org = await Organization.findByPk(req.params.id as string)
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }

    const statusLama = org.status
    await org.update({ status })
    res.json({ success: true, data: { id: org.idOrganisasi, status: org.status, reason } })

    const tindakanMap: Record<string, 'LULUS' | 'MAKLUMAT'> = {
      APPROVED: 'LULUS',
      MORE_INFO_REQUIRED: 'MAKLUMAT',
    }
    const perihalMap: Record<string, string> = {
      APPROVED: `Organisasi "${org.namaOrganisasi}" diluluskan`,
      MORE_INFO_REQUIRED: `Maklumat tambahan diminta daripada "${org.namaOrganisasi}"${reason ? `: ${reason}` : ''}`,
    }

    const adminName = await getAdminName(req.user!.userId)
    logAudit({
      userId: req.user?.userId,
      namaPengguna: adminName,
      peranan: req.user?.role,
      tindakan: tindakanMap[status],
      modul: 'ORGANISASI',
      idSumber: org.idOrganisasi ?? undefined,
      perihal: perihalMap[status],
      dataBefore: { status: statusLama },
      dataAfter: { status, reason: reason ?? null },
      ipAddress: req.ip,
    });

    const notifTajuk: Record<string, string> = {
      APPROVED: 'Organisasi Diluluskan',
      MORE_INFO_REQUIRED: 'Maklumat Tambahan Diperlukan',
    }
    const notifMesej: Record<string, string> = {
      APPROVED: `Tahniah! Organisasi "${org.namaOrganisasi}" anda telah diluluskan dan kini aktif dalam sistem.`,
      MORE_INFO_REQUIRED: `Maklumat tambahan diperlukan untuk organisasi "${org.namaOrganisasi}".${reason ? ` Nota: ${reason}` : ''}`,
    };
    (async () => {
      try {
        const pentadbir = await User.findOne({
          where: { idOrganisasi: org.idOrganisasi, perananOrg: 'PENTADBIR' },
        })
        if (pentadbir) {
          await Notification.create({
            idPengguna: pentadbir.idPengguna!,
            jenis: 'ORG_STATUS',
            tajuk: notifTajuk[status],
            mesej: notifMesej[status],
            pautan: '/org/profile',
          })
          sendOrganisationStatusEmail(
            pentadbir.emel,
            pentadbir.namaLengkap,
            org.namaOrganisasi,
            status as 'APPROVED' | 'MORE_INFO_REQUIRED',
            reason,
          ).catch(err => console.error('[sendOrganisationStatusEmail]', err))
        }
      } catch {}
    })()
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// ── Audit Logs ────────────────────────────────────────────────────────────────

export async function listAuditLogs(req: AuthRequest, res: Response): Promise<void> {
  try {
    const search   = req.query.search   as string | undefined
    const modul    = req.query.modul    as string | undefined
    const tindakan = req.query.tindakan as string | undefined
    const dateFrom = req.query.dateFrom as string | undefined
    const dateTo   = req.query.dateTo   as string | undefined
    const page  = Math.max(1, parseInt(req.query.page  as string) || 1)
    const limit = Math.min(100, parseInt(req.query.limit as string) || 25)
    const offset = (page - 1) * limit

    const where: any = {}

    if (search) where.perihal = { [Op.like]: `%${search}%` }

    if (modul && ['AUTH', 'PENGGUNA', 'ORGANISASI', 'KEMPEN', 'SUMBANGAN'].includes(modul)) {
      where.modul = modul
    }

    const validTindakan = ['LOGIN', 'DAFTAR', 'CIPTA', 'KEMASKINI', 'PADAM', 'LULUS', 'TOLAK', 'MAKLUMAT', 'AKTIF', 'NYAHAKTIF']
    if (tindakan && validTindakan.includes(tindakan)) {
      where.tindakan = tindakan
    }

    if (dateFrom || dateTo) {
      where.tarikhCipta = {}
      if (dateFrom) where.tarikhCipta[Op.gte] = new Date(dateFrom)
      if (dateTo) {
        const end = new Date(dateTo)
        end.setHours(23, 59, 59, 999)
        where.tarikhCipta[Op.lte] = end
      }
    }

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      order: [['tarikhCipta', 'DESC']],
      limit,
      offset,
    })

    res.json({
      success: true,
      data: { data: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) },
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}
