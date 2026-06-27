import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { Op } from 'sequelize'
import { config } from '../config/index.js'
import type { AuthRequest } from '../middleware/auth.js'
import { User, Organization, PasswordResetToken } from '../model/index.js'
import { logAudit } from '../services/auditLog.service.js'
import { sendPasswordResetEmail, sendRegistrationConfirmation } from '../services/email.service.js'
import { isValidPhone, normalizePhone } from '../utils/phone.js'

function signToken(userId: string, role: string) {
  return jwt.sign({ userId, role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })
}

function toPublicUser(user: User) {
  const { kataLaluan: _, ...pub } = user.toJSON() as any
  return pub
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body
  if (!email || !password) {
    res.status(400).json({ success: false, error: 'E-mel dan kata laluan diperlukan' })
    return
  }

  try {
    const user = await User.findOne({ where: { emel: email.toLowerCase() } })
    if (!user) {
      res.status(401).json({ success: false, error: 'E-mel atau kata laluan tidak betul' })
      return
    }

    const valid = await bcrypt.compare(password, user.kataLaluan)
    if (!valid) {
      res.status(401).json({ success: false, error: 'E-mel atau kata laluan tidak betul' })
      return
    }

    if (!user.statusAktif) {
      res.status(403).json({ success: false, error: 'Akaun anda telah dinyahaktifkan' })
      return
    }

    const token = signToken(user.idPengguna!, user.tahapAkses)
    res.json({ success: true, data: { token, user: toPublicUser(user) } })

    logAudit({
      userId: user.idPengguna,
      namaPengguna: user.namaLengkap,
      peranan: user.tahapAkses,
      tindakan: 'LOGIN',
      modul: 'AUTH',
      idSumber: user.idPengguna,
      perihal: `Log masuk berjaya: ${user.emel}`,
      ipAddress: req.ip,
    })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password, role = 'PUBLIC', phone } = req.body

  if (!name || !email || !password) {
    res.status(400).json({ success: false, error: 'Nama, e-mel dan kata laluan diperlukan' })
    return
  }

  if (phone && !isValidPhone(phone)) {
    res.status(400).json({ success: false, error: 'Format nombor telefon tidak sah. Gunakan format 01XXXXXXXX atau +601XXXXXXXX.' })
    return
  }
  const normalizedPhone = phone ? normalizePhone(phone) : undefined

  try {
    const existing = await User.findOne({ where: { emel: email.toLowerCase() } })
    if (existing) {
      res.status(409).json({ success: false, error: 'E-mel sudah digunakan' })
      return
    }

    const hashed = await bcrypt.hash(password, config.bcryptRounds)
    const tahapAkses = role === 'ORG_MANAGER' ? 'ORG_MANAGER' : 'PUBLIC'

    const newUser = await User.create({
      namaLengkap: name,
      emel: email.toLowerCase(),
      kataLaluan: hashed,
      tahapAkses,
      noTelefon: normalizedPhone ?? null,
      idOrganisasi: null,
      jawatan: tahapAkses === 'ORG_MANAGER' ? 'Pengurus' : null,
      statusPengesahan: tahapAkses === 'ORG_MANAGER' ? false : null,
    })

    const token = signToken(newUser.idPengguna!, newUser.tahapAkses)
    res.status(201).json({ success: true, data: { token, user: toPublicUser(newUser) } })

    logAudit({
      userId: newUser.idPengguna,
      namaPengguna: newUser.namaLengkap,
      peranan: newUser.tahapAkses,
      tindakan: 'DAFTAR',
      modul: 'AUTH',
      idSumber: newUser.idPengguna,
      perihal: `Pendaftaran akaun baru: ${newUser.emel} (${newUser.tahapAkses})`,
      ipAddress: req.ip,
    })

    sendRegistrationConfirmation(newUser.emel, newUser.namaLengkap, newUser.tahapAkses)
      .catch(err => console.error('[sendRegistrationConfirmation]', err))
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan semasa pendaftaran' })
  }
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: { exclude: ['kataLaluan'] },
      include: [{ model: Organization, as: 'organisasi', required: false }],
    })
    if (!user) {
      res.status(404).json({ success: false, error: 'Pengguna tidak dijumpai' })
      return
    }
    res.json({ success: true, data: user })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export function logout(_req: Request, res: Response): void {
  res.json({ success: true, message: 'Log keluar berjaya' })
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body
  if (!email) {
    res.status(400).json({ success: false, error: 'E-mel diperlukan' })
    return
  }

  // Always respond the same way to prevent email enumeration
  const genericResponse = { success: true, message: 'Jika e-mel itu wujud, pautan reset telah dihantar.' }

  try {
    const user = await User.findOne({ where: { emel: email.toLowerCase() } })
    if (!user) {
      res.json({ success: true, data: genericResponse })
      return
    }

    const plainToken = crypto.randomBytes(32).toString('hex')
    const tokenHash = crypto.createHash('sha256').update(plainToken).digest('hex')
    const tamatTempoh = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    // Invalidate any existing tokens for this user
    await PasswordResetToken.destroy({ where: { idPengguna: user.idPengguna } })

    await PasswordResetToken.create({
      idPengguna: user.idPengguna!,
      tokenHash,
      tamatTempoh,
    })

    await sendPasswordResetEmail(user.emel, user.namaLengkap, plainToken)

    res.json({ success: true, data: genericResponse })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, newPassword } = req.body
  if (!token || !newPassword) {
    res.status(400).json({ success: false, error: 'Token dan kata laluan baharu diperlukan' })
    return
  }

  if (newPassword.length < 8) {
    res.status(400).json({ success: false, error: 'Kata laluan minimum 8 aksara' })
    return
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

    const record = await PasswordResetToken.findOne({
      where: {
        tokenHash,
        digunakanPada: null,
        tamatTempoh: { [Op.gt]: new Date() },
      },
    })

    if (!record) {
      res.status(400).json({ success: false, error: 'Pautan tidak sah atau telah tamat tempoh' })
      return
    }

    const user = await User.findByPk(record.idPengguna)
    if (!user) {
      res.status(400).json({ success: false, error: 'Pengguna tidak dijumpai' })
      return
    }

    const hashed = await bcrypt.hash(newPassword, config.bcryptRounds)
    await user.update({ kataLaluan: hashed })
    await record.update({ digunakanPada: new Date() })

    logAudit({
      userId: user.idPengguna,
      namaPengguna: user.namaLengkap,
      peranan: user.tahapAkses,
      tindakan: 'RESET_KATA_LALUAN',
      modul: 'AUTH',
      idSumber: user.idPengguna,
      perihal: `Kata laluan ditetapkan semula untuk: ${user.emel}`,
    })

    res.json({ success: true, message: 'Kata laluan berjaya dikemaskini' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}
