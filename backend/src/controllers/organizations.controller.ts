import { Request, Response } from 'express'
import { Op } from 'sequelize'
import type { AuthRequest } from '../middleware/auth.js'
import { Organization, Campaign, User, JoinRequest, Notification, Donation, ItemDonation, sequelize } from '../model/index.js'
import { sendJoinRequestSubmitted, sendJoinRequestResult } from '../services/email.service.js'
import { isValidPhone, normalizePhone } from '../utils/phone.js'

const PUBLIC_ORG_ATTRIBUTES = [
  'idOrganisasi', 'namaOrganisasi', 'jenis', 'noPendaftaran', 'alamat', 'emel',
  'noTelefon', 'laman', 'logo', 'visi', 'misi', 'tahunDitubuhkan',
  'bilanganAhli', 'status', 'tarikhDaftar', 'updatedAt',
  'sijilPendaftaranUrl', 'dokumenSokongUrl',
] as const  // toyyibPayCategoryCode intentionally excluded from public responses

export async function listOrganizations(_req: Request, res: Response): Promise<void> {
  try {
    const orgs = await Organization.findAll({
      where: { status: 'APPROVED' },
      attributes: [...PUBLIC_ORG_ATTRIBUTES],
    })
    res.json({ success: true, data: orgs })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getOrganization(req: Request, res: Response): Promise<void> {
  try {
    const org = await Organization.findByPk(req.params.id as string, {
      attributes: [...PUBLIC_ORG_ATTRIBUTES],
    })
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }
    res.json({ success: true, data: org })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function createOrganization(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const manager = await User.findByPk(req.user.userId)
    if (!manager) {
      res.status(404).json({ success: false, error: 'Pengguna tidak dijumpai' })
      return
    }
    if (manager.idOrganisasi) {
      res.status(409).json({ success: false, error: 'Anda sudah mempunyai organisasi berdaftar' })
      return
    }

    const {
      name, registrationNumber, email, phone, address,
      website, vision, mission, yearEstablished, memberCount, type,
    } = req.body

    if (!name || !registrationNumber || !email || !phone || !address || !vision || !mission) {
      res.status(400).json({ success: false, error: 'Maklumat organisasi tidak lengkap' })
      return
    }

    if (!isValidPhone(phone)) {
      res.status(400).json({ success: false, error: 'Format nombor telefon tidak sah. Gunakan format 01XXXXXXXX atau +601XXXXXXXX.' })
      return
    }
    const normalizedPhone = normalizePhone(phone)

    const files = req.files as { [field: string]: Express.Multer.File[] } | undefined
    const sijilUrl = files?.sijilPendaftaran?.[0]
      ? `/uploads/org-docs/${files.sijilPendaftaran[0].filename}`
      : null
    const dokumenUrl = files?.dokumenSokong?.[0]
      ? `/uploads/org-docs/${files.dokumenSokong[0].filename}`
      : null

    const org = await sequelize.transaction(async (t) => {
      const newOrg = await Organization.create({
        namaOrganisasi: name,
        jenis: type ?? null,
        noPendaftaran: registrationNumber,
        alamat: address,
        emel: email,
        noTelefon: normalizedPhone,
        laman: website ?? null,
        visi: vision,
        misi: mission,
        tahunDitubuhkan: yearEstablished ? Number(yearEstablished) : new Date().getFullYear(),
        bilanganAhli: memberCount ? Number(memberCount) : 1,
        sijilPendaftaranUrl: sijilUrl,
        dokumenSokongUrl: dokumenUrl,
        status: 'PENDING',
      }, { transaction: t })

      await manager.update({
        idOrganisasi: newOrg.idOrganisasi,
        tahapAkses: 'ORG_MANAGER',
        perananOrg: 'PENTADBIR',
        statusPengesahan: true,
      }, { transaction: t })

      return newOrg
    })

    res.status(201).json({ success: true, data: org })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getMyOrganization(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }
  try {
    const manager = await User.findByPk(req.user.userId)
    if (!manager?.idOrganisasi) {
      res.status(404).json({ success: false, error: 'Tiada organisasi berdaftar' })
      return
    }
    const org = await Organization.findByPk(manager.idOrganisasi)
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }
    res.json({ success: true, data: org })  // includes toyyibPayCategoryCode for the owner
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function updateOrganization(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const org = await Organization.findByPk(req.params.id as string)
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }

    if (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
      const manager = await User.findByPk(req.user.userId)
      if (!manager || manager.idOrganisasi !== org.idOrganisasi) {
        res.status(403).json({ success: false, error: 'Tiada kebenaran' })
        return
      }
    }

    const { name, type, vision, mission, email, phone, address, website, memberCount, yearEstablished, logo, toyyibPayCategoryCode } = req.body

    if (phone !== undefined && phone !== null && phone !== '' && !isValidPhone(phone)) {
      res.status(400).json({ success: false, error: 'Format nombor telefon tidak sah. Gunakan format 01XXXXXXXX atau +601XXXXXXXX.' })
      return
    }

    await org.update({
      ...(name                    !== undefined && { namaOrganisasi: name }),
      ...(type                    !== undefined && { jenis: type || null }),
      ...(vision                  !== undefined && { visi: vision }),
      ...(mission                 !== undefined && { misi: mission }),
      ...(email                   !== undefined && { emel: email }),
      ...(phone                   !== undefined && { noTelefon: phone ? normalizePhone(phone) : null }),
      ...(address                 !== undefined && { alamat: address }),
      ...(website                 !== undefined && { laman: website }),
      ...(memberCount             !== undefined && { bilanganAhli: Number(memberCount) }),
      ...(yearEstablished         !== undefined && { tahunDitubuhkan: Number(yearEstablished) }),
      ...(logo                    !== undefined && { logo }),
      ...(toyyibPayCategoryCode   !== undefined && { toyyibPayCategoryCode: toyyibPayCategoryCode || null }),
    })

    res.json({ success: true, data: org })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function resubmitOrganization(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const manager = await User.findByPk(req.user.userId)
    if (!manager?.idOrganisasi) {
      res.status(404).json({ success: false, error: 'Tiada organisasi' })
      return
    }

    const org = await Organization.findByPk(manager.idOrganisasi)
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }

    if (org.status !== 'MORE_INFO_REQUIRED') {
      res.status(400).json({ success: false, error: 'Hanya organisasi berstatus "Maklumat Diperlukan" boleh dihantar semula' })
      return
    }

    await org.update({ status: 'PENDING' })
    res.json({ success: true, data: { status: org.status } })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function updateOrgDocuments(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const org = await Organization.findByPk(req.params.id as string)
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }

    const manager = await User.findByPk(req.user.userId)
    if (!manager || manager.idOrganisasi !== org.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Tiada kebenaran' })
      return
    }

    const files = req.files as { [field: string]: Express.Multer.File[] } | undefined
    if (!files?.sijilPendaftaran?.[0] && !files?.dokumenSokong?.[0]) {
      res.status(400).json({ success: false, error: 'Tiada dokumen dimuat naik' })
      return
    }

    const updates: Record<string, string> = {}
    if (files?.sijilPendaftaran?.[0]) {
      updates.sijilPendaftaranUrl = `/uploads/org-docs/${files.sijilPendaftaran[0].filename}`
    }
    if (files?.dokumenSokong?.[0]) {
      updates.dokumenSokongUrl = `/uploads/org-docs/${files.dokumenSokong[0].filename}`
    }

    await org.update(updates)
    res.json({ success: true, data: { sijilPendaftaranUrl: org.sijilPendaftaranUrl, dokumenSokongUrl: org.dokumenSokongUrl } })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getOrganizationCampaigns(req: Request, res: Response): Promise<void> {
  try {
    const org = await Organization.findByPk(req.params.id as string)
    if (!org) {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai' })
      return
    }

    const campaigns = await Campaign.findAll({
      where: { idOrganisasi: org.idOrganisasi, status: { [Op.notIn]: ['DRAFT', 'PAUSED'] } },
      order: [['tarikhCipta', 'DESC']],
    })

    res.json({ success: true, data: campaigns })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// ── Join Request handlers ────────────────────────────────────────────────────

export async function submitJoinRequest(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const requester = await User.findByPk(req.user.userId)
    if (!requester) { res.status(404).json({ success: false, error: 'Pengguna tidak dijumpai' }); return }

    if (requester.idOrganisasi) {
      res.status(409).json({ success: false, error: 'Anda sudah menjadi ahli sebuah organisasi' })
      return
    }

    const org = await Organization.findByPk(req.params.id as string)
    if (!org || org.status !== 'APPROVED') {
      res.status(404).json({ success: false, error: 'Organisasi tidak dijumpai atau belum diluluskan' })
      return
    }

    const existing = await JoinRequest.findOne({
      where: { idPengguna: req.user.userId, status: 'MENUNGGU' },
    })
    if (existing) {
      res.status(409).json({ success: false, error: 'Anda sudah mempunyai permohonan yang sedang menunggu. Sila tarik balik permohonan sedia ada sebelum memohon semula.' })
      return
    }

    const { jawatan, mesej } = req.body

    if (!jawatan) {
      res.status(400).json({ success: false, error: 'Jawatan dalam organisasi diperlukan' })
      return
    }

    if (!req.file) {
      res.status(400).json({ success: false, error: 'Dokumen sokongan diperlukan' })
      return
    }
    const dokumenSokonganUrl = `/uploads/join-requests/${req.file.filename}`

    const request = await JoinRequest.create({
      idPengguna: req.user.userId,
      idOrganisasi: org.idOrganisasi!,
      jawatan,
      mesej: mesej ?? null,
      dokumenSokonganUrl,
      catatanPenolakan: null,
      diproseOleh: null,
      tarikhDiproses: null,
    })

    User.findOne({ where: { idOrganisasi: org.idOrganisasi, perananOrg: 'PENTADBIR' } })
      .then(pentadbir => {
        if (!pentadbir) return
        Notification.create({
          idPengguna: pentadbir.idPengguna!,
          jenis: 'ORG_STATUS',
          tajuk: 'Permohonan Ahli Baharu',
          mesej: `${requester.namaLengkap} telah menghantar permohonan untuk menyertai organisasi anda.`,
          pautan: '/org/profile',
        }).catch(() => {})
        sendJoinRequestSubmitted({
          applicantEmail: requester.emel,
          applicantName: requester.namaLengkap,
          orgName: org.namaOrganisasi,
          orgEmail: pentadbir.emel,
          orgManagerName: pentadbir.namaLengkap,
        }).catch(err => console.error('[sendJoinRequestSubmitted]', err))
      })
      .catch(() => {})

    res.status(201).json({ success: true, data: request })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getMyApplication(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const request = await JoinRequest.findOne({
      where: { idPengguna: req.user.userId },
      include: [{
        model: Organization,
        as: 'organisasi',
        attributes: ['idOrganisasi', 'namaOrganisasi', 'logo', 'noPendaftaran'],
      }],
      order: [['tarikhDiminta', 'DESC']],
    })

    res.json({ success: true, data: request ?? null })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function cancelMyApplication(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const request = await JoinRequest.findOne({
      where: { idPengguna: req.user.userId, status: 'MENUNGGU' },
    })

    if (!request) {
      res.status(404).json({ success: false, error: 'Tiada permohonan yang boleh dibatalkan' })
      return
    }

    await request.destroy()
    res.json({ success: true, message: 'Permohonan berjaya dibatalkan' })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function listJoinRequests(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const pemilik = await User.findByPk(req.user.userId)
    if (!pemilik?.idOrganisasi || pemilik.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pemilik organisasi boleh melihat permohonan ini' })
      return
    }

    const requests = await JoinRequest.findAll({
      where: { idOrganisasi: pemilik.idOrganisasi, status: 'MENUNGGU' },
      include: [{ model: User, as: 'pemohon', attributes: ['idPengguna', 'namaLengkap', 'emel', 'noTelefon', 'avatar'] }],
      order: [['tarikhDiminta', 'DESC']],
    })

    res.json({ success: true, data: requests })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function approveJoinRequest(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const pemilik = await User.findByPk(req.user.userId)
    if (!pemilik?.idOrganisasi || pemilik.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pemilik organisasi boleh meluluskan permohonan' })
      return
    }

    const joinReq = await JoinRequest.findByPk(req.params.requestId as string)
    if (!joinReq || joinReq.idOrganisasi !== pemilik.idOrganisasi) {
      res.status(404).json({ success: false, error: 'Permohonan tidak dijumpai' })
      return
    }
    if (joinReq.status !== 'MENUNGGU') {
      res.status(409).json({ success: false, error: 'Permohonan ini sudah diproses' })
      return
    }

    await sequelize.transaction(async (t) => {
      await joinReq.update(
        { status: 'DILULUSKAN', diproseOleh: req.user!.userId, tarikhDiproses: new Date() },
        { transaction: t }
      )
      await User.update(
        { idOrganisasi: pemilik.idOrganisasi, perananOrg: 'AHLI', jawatan: joinReq.jawatan, statusPengesahan: true },
        { where: { idPengguna: joinReq.idPengguna }, transaction: t }
      )
    })

    Notification.create({
      idPengguna: joinReq.idPengguna,
      jenis: 'ORG_STATUS',
      tajuk: 'Permohonan Diluluskan',
      mesej: `Permohonan anda untuk menyertai organisasi telah diluluskan. Selamat datang ke pasukan!`,
      pautan: '/org/profile',
    }).catch(() => {})

    res.json({ success: true, message: 'Permohonan telah diluluskan' })

    ;(async () => {
      try {
        const [applicant, org] = await Promise.all([
          User.findByPk(joinReq.idPengguna, { attributes: ['emel', 'namaLengkap'] }),
          Organization.findByPk(pemilik.idOrganisasi!, { attributes: ['namaOrganisasi'] }),
        ])
        if (applicant && org) {
          await sendJoinRequestResult(applicant.emel, applicant.namaLengkap, org.namaOrganisasi, 'DILULUSKAN')
        }
      } catch (err) {
        console.error('[sendJoinRequestResult]', err)
      }
    })()
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function rejectJoinRequest(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const pemilik = await User.findByPk(req.user.userId)
    if (!pemilik?.idOrganisasi || pemilik.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pemilik organisasi boleh menolak permohonan' })
      return
    }

    const joinReq = await JoinRequest.findByPk(req.params.requestId as string)
    if (!joinReq || joinReq.idOrganisasi !== pemilik.idOrganisasi) {
      res.status(404).json({ success: false, error: 'Permohonan tidak dijumpai' })
      return
    }
    if (joinReq.status !== 'MENUNGGU') {
      res.status(409).json({ success: false, error: 'Permohonan ini sudah diproses' })
      return
    }

    const { catatanPenolakan } = req.body

    await joinReq.update({
      status: 'DITOLAK',
      catatanPenolakan: catatanPenolakan ?? null,
      diproseOleh: req.user.userId,
      tarikhDiproses: new Date(),
    })

    Notification.create({
      idPengguna: joinReq.idPengguna,
      jenis: 'ORG_STATUS',
      tajuk: 'Permohonan Ditolak',
      mesej: `Maaf, permohonan anda untuk menyertai organisasi telah ditolak.${catatanPenolakan ? ` Sebab: ${catatanPenolakan}` : ''}`,
      pautan: null,
    }).catch(() => {})

    res.json({ success: true, message: 'Permohonan telah ditolak' })

    ;(async () => {
      try {
        const [applicant, org] = await Promise.all([
          User.findByPk(joinReq.idPengguna, { attributes: ['emel', 'namaLengkap'] }),
          Organization.findByPk(pemilik.idOrganisasi!, { attributes: ['namaOrganisasi'] }),
        ])
        if (applicant && org) {
          await sendJoinRequestResult(applicant.emel, applicant.namaLengkap, org.namaOrganisasi, 'DITOLAK', catatanPenolakan ?? undefined)
        }
      } catch (err) {
        console.error('[sendJoinRequestResult]', err)
      }
    })()
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function listMembers(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const requestor = await User.findByPk(req.user.userId)
    if (!requestor?.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Anda bukan ahli mana-mana organisasi' })
      return
    }

    const members = await User.findAll({
      where: { idOrganisasi: requestor.idOrganisasi },
      attributes: ['idPengguna', 'namaLengkap', 'emel', 'noTelefon', 'avatar', 'jawatan', 'perananOrg', 'tarikhDaftar'],
      order: [['perananOrg', 'ASC'], ['tarikhDaftar', 'ASC']],
    })

    res.json({ success: true, data: members })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function removeMember(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }

  try {
    const pemilik = await User.findByPk(req.user.userId)
    if (!pemilik?.idOrganisasi || pemilik.perananOrg !== 'PENTADBIR') {
      res.status(403).json({ success: false, error: 'Hanya pemilik organisasi boleh mengeluarkan ahli' })
      return
    }

    const targetId = req.params.userId as string
    if (targetId === req.user.userId) {
      res.status(400).json({ success: false, error: 'Anda tidak boleh mengeluarkan diri sendiri' })
      return
    }

    const target = await User.findByPk(targetId)
    if (!target || target.idOrganisasi !== pemilik.idOrganisasi) {
      res.status(404).json({ success: false, error: 'Ahli tidak dijumpai dalam organisasi ini' })
      return
    }

    await target.update({ idOrganisasi: null, perananOrg: null, jawatan: null, statusPengesahan: false })

    Notification.create({
      idPengguna: target.idPengguna!,
      jenis: 'ORG_STATUS',
      tajuk: 'Dikeluarkan dari Organisasi',
      mesej: `Anda telah dikeluarkan dari organisasi. Sila hubungi pentadbir jika ada pertanyaan.`,
      pautan: null,
    }).catch(() => {})

    res.json({ success: true, message: 'Ahli telah dikeluarkan dari organisasi' })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// ── Item Donation Management ─────────────────────────────────────────────────

export async function getOrgItemDonations(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }
  try {
    const member = await User.findByPk(req.user.userId)
    if (!member?.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Tiada organisasi berdaftar' })
      return
    }

    const orgCampaigns = await Campaign.findAll({
      where: { idOrganisasi: member.idOrganisasi },
      attributes: ['idKempen'],
      raw: true,
    })
    const campaignIds = orgCampaigns.map((c: any) => c.idKempen)

    if (campaignIds.length === 0) {
      res.json({ success: true, data: [] })
      return
    }

    const whereClause: any = { idKempen: { [Op.in]: campaignIds }, jenisSumbangan: 'BARANG' }
    if (req.query.status) whereClause.status = req.query.status

    const donations = await Donation.findAll({
      where: whereClause,
      include: [
        { model: ItemDonation, as: 'barang' },
        { model: Campaign, as: 'kempen', attributes: ['idKempen', 'tajukKempen'] },
      ],
      order: [['tarikhSumbang', 'DESC']],
    })

    res.json({ success: true, data: donations })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function updateItemDonationStatus(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) { res.status(401).json({ success: false, error: 'Tidak disahkan' }); return }
  try {
    const { id } = req.params as { id: string }
    const { status, catatan } = req.body

    if (!['COMPLETED', 'CANCELLED'].includes(status)) {
      res.status(400).json({ success: false, error: 'Status tidak sah' })
      return
    }

    const donation = await Donation.findByPk(id, {
      include: [
        { model: ItemDonation, as: 'barang' },
        { model: Campaign, as: 'kempen', attributes: ['idKempen', 'tajukKempen', 'idOrganisasi'] },
      ],
    })

    if (!donation) {
      res.status(404).json({ success: false, error: 'Sumbangan tidak dijumpai' })
      return
    }

    const member = await User.findByPk(req.user.userId)
    if (!member?.idOrganisasi || (donation as any).kempen?.idOrganisasi !== member.idOrganisasi) {
      res.status(403).json({ success: false, error: 'Akses tidak dibenarkan' })
      return
    }

    await donation.update({ status })

    if ((donation as any).barang && catatan !== undefined) {
      await (donation as any).barang.update({ catatan })
    }

    if (donation.idPengguna) {
      const isTerima = status === 'COMPLETED'
      Notification.create({
        idPengguna: donation.idPengguna,
        jenis: 'DONATION_RECEIVED',
        tajuk: isTerima ? 'Sumbangan Barangan Diterima' : 'Sumbangan Barangan Tidak Dapat Diterima',
        mesej: isTerima
          ? `Sumbangan barangan anda untuk "${(donation as any).kempen?.tajukKempen}" telah diterima oleh organisasi. Terima kasih!`
          : `Maaf, sumbangan barangan anda untuk "${(donation as any).kempen?.tajukKempen}" tidak dapat diterima.${catatan ? ` Sebab: ${catatan}` : ''}`,
        pautan: `/campaigns/${donation.idKempen}`,
      }).catch(() => {})
    }

    res.json({ success: true, data: donation })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}
