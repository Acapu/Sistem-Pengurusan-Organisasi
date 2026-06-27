import { Request, Response } from 'express'
import type { AuthRequest } from '../middleware/auth.js'
import { User, Notification } from '../model/index.js'
import { isValidPhone, normalizePhone } from '../utils/phone.js'

export async function getUser(req: Request, res: Response): Promise<void> {
  try {
    const user = await User.findByPk(req.params.id as string, {
      attributes: { exclude: ['kataLaluan'] },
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

export async function updateUser(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  const targetId = req.params.id as string
  if (req.user.userId !== targetId && req.user.role !== 'ADMIN') {
    res.status(403).json({ success: false, error: 'Akses tidak dibenarkan' })
    return
  }

  try {
    const user = await User.findByPk(targetId)
    if (!user) {
      res.status(404).json({ success: false, error: 'Pengguna tidak dijumpai' })
      return
    }

    const { name, email, phone, avatar } = req.body

    if (email !== undefined && email !== user.emel) {
      const taken = await User.findOne({ where: { emel: email.toLowerCase() } })
      if (taken) {
        res.status(409).json({ success: false, error: 'Emel sudah digunakan' })
        return
      }
    }

    if (phone !== undefined && phone !== null && phone !== '' && !isValidPhone(phone)) {
      res.status(400).json({ success: false, error: 'Format nombor telefon tidak sah. Gunakan format 01XXXXXXXX atau +601XXXXXXXX.' })
      return
    }

    await user.update({
      ...(name   !== undefined && { namaLengkap: name }),
      ...(email  !== undefined && { emel: email.toLowerCase() }),
      ...(phone  !== undefined && { noTelefon: phone ? normalizePhone(phone) : null }),
      ...(avatar !== undefined && { avatar: avatar ?? null }),
    })

    const { kataLaluan: _, ...pub } = user.toJSON() as any
    res.json({ success: true, data: pub })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function getNotifications(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const notifications = await Notification.findAll({
      where: { idPengguna: req.user.userId },
      order: [['tarikhCipta', 'DESC']],
    })
    res.json({ success: true, data: notifications })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function markNotificationRead(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const notification = await Notification.findOne({
      where: { idPemberitahuan: req.params.id as string, idPengguna: req.user.userId },
    })
    if (!notification) {
      res.status(404).json({ success: false, error: 'Notifikasi tidak dijumpai' })
      return
    }

    await notification.update({ sudahBaca: true })
    res.json({ success: true, data: notification })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function markAllNotificationsRead(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    await Notification.update(
      { sudahBaca: true },
      { where: { idPengguna: req.user.userId, sudahBaca: false } }
    )
    res.json({ success: true })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}
