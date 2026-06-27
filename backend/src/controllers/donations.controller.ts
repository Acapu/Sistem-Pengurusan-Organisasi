import { Response } from 'express'
import type { AuthRequest } from '../middleware/auth.js'
import { Campaign, Organization, Donation, CashDonation, ItemDonation, Notification, sequelize } from '../model/index.js'
import { config } from '../config/index.js'
import { createBill } from '../services/toyyibpay.service.js'
import { sendDonationReceipt, sendItemsDonationNotification } from '../services/email.service.js'

export async function donateCash(req: AuthRequest, res: Response): Promise<void> {
  const campaignId = req.params.id as string

  try {
    const campaign = await Campaign.findByPk(campaignId, {
      include: [{ model: Organization, as: 'organisasi', attributes: ['toyyibPayCategoryCode'] }],
    })
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }
    if (campaign.status !== 'ACTIVE') {
      res.status(400).json({ success: false, error: 'Kempen tidak aktif' })
      return
    }

    const { donorName, donorEmail, donorPhone, amount, paymentMethod, gatewayBayaran, isAnonymous } = req.body
    if (!donorName || (!isAnonymous && !donorEmail) || !amount || !paymentMethod) {
      res.status(400).json({ success: false, error: 'Maklumat derma tidak lengkap' })
      return
    }

    // Create donation as PENDING — only set COMPLETED after payment confirmed
    const result = await sequelize.transaction(async (t) => {
      const donation = await Donation.create({
        idKempen: campaignId,
        idPengguna: req.user?.userId ?? null,
        jenisSumbangan: 'TUNAI',
        jumlah: Number(amount),
        status: 'PENDING',
      }, { transaction: t })

      const cashDonation = await CashDonation.create({
        idSumbangan: donation.idSumbangan!,
        namaPenderma: donorName,
        emelPenderma: donorEmail ?? '',
        noTelefonPenderma: donorPhone ?? null,
        gatewayBayaran: gatewayBayaran ?? paymentMethod,
        kaedahBayaran: paymentMethod,
        noTransaksiGateway: null,
        urlResit: null,
      }, { transaction: t })

      return { donation, cashDonation }
    })

    const bill = await createBill({
      billName: `Derma ${campaign.tajukKempen}`.slice(0, 30),
      billDesc: `Sumbangan kepada kempen ${campaign.tajukKempen}`.slice(0, 100),
      amountRinggit: Number(amount),
      donorName,
      donorEmail: donorEmail ?? '',
      donorPhone: donorPhone ?? '',
      returnUrl: `${config.frontendUrl}/payment/return`,
      callbackUrl: `${config.backendUrl}/api/webhooks/toyyibpay`,
      externalRef: result.donation.idSumbangan!,
      paymentChannel: 0,  // 0 = all methods; ToyyibPay's page lets the donor choose
      categoryCode: (campaign as any).organisasi?.toyyibPayCategoryCode ?? undefined,
    })

    // Store the ToyyibPay bill code on the cash donation record
    await result.cashDonation.update({ noTransaksiGateway: bill.billCode })

    res.status(201).json({
      success: true,
      data: { donationId: result.donation.idSumbangan, paymentUrl: bill.paymentUrl },
    })
  } catch (err) {
    console.error('[donateCash]', err)
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

// Called by the webhook and the payment return page to confirm and complete a donation
export async function confirmPayment(billCode: string, transactionId?: string): Promise<boolean> {
  const cashDonation = await CashDonation.findOne({ where: { noTransaksiGateway: billCode } })
  if (!cashDonation) return false

  const donation = await Donation.findByPk(cashDonation.idSumbangan)
  if (!donation || donation.status !== 'PENDING') return false

  const campaign = await Campaign.findByPk(donation.idKempen)
  if (!campaign) return false

  await sequelize.transaction(async (t) => {
    await donation.update({ status: 'COMPLETED' }, { transaction: t })
    await campaign.increment(
      { jumlahSemasa: Number(donation.jumlah), bilanganPenderma: 1 },
      { transaction: t }
    )
    if (donation.idPengguna) {
      await Notification.create({
        idPengguna: donation.idPengguna,
        jenis: 'DONATION_RECEIVED',
        tajuk: 'Derma Berjaya',
        mesej: `Terima kasih! Derma anda sebanyak RM${donation.jumlah} untuk "${campaign.tajukKempen}" telah berjaya diproses.`,
        pautan: `/campaigns/${donation.idKempen}`,
      }, { transaction: t })
    }
  })

  // Send receipt email (non-blocking — don't fail the transaction if email fails)
  sendDonationReceipt({
    donorName: cashDonation.namaPenderma,
    donorEmail: cashDonation.emelPenderma,
    campaignTitle: campaign.tajukKempen,
    amount: Number(donation.jumlah),
    billCode,
  }).catch(err => console.error('[sendDonationReceipt]', err))

  return true
}

export async function donateItems(req: AuthRequest, res: Response): Promise<void> {
  const campaignId = req.params.id as string

  try {
    const campaign = await Campaign.findByPk(campaignId, {
      include: [{ model: Organization, as: 'organisasi', attributes: ['namaOrganisasi', 'emel'] }],
    })
    if (!campaign) {
      res.status(404).json({ success: false, error: 'Kempen tidak dijumpai' })
      return
    }
    if (campaign.status !== 'ACTIVE') {
      res.status(400).json({ success: false, error: 'Kempen tidak aktif' })
      return
    }
    if (!campaign.terimaSumbangan) {
      res.status(400).json({ success: false, error: 'Kempen ini tidak menerima derma barangan' })
      return
    }

    const {
      donorName, donorEmail, donorPhone, donorAddress, itemType,
      quantity, condition, description, images,
      estimatedValue, pickupDate, pickupTime,
    } = req.body

    if (!donorName || !donorPhone || !donorAddress || !itemType || !quantity || !condition || !description) {
      res.status(400).json({ success: false, error: 'Maklumat barangan tidak lengkap' })
      return
    }

    const now = new Date()
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
    const seq = Date.now().toString(36).toUpperCase().slice(-4)
    const refNum = `BARANG-${dateStr}-${seq}`

    const result = await sequelize.transaction(async (t) => {
      const donation = await Donation.create({
        idKempen: campaignId,
        idPengguna: req.user?.userId ?? null,
        jenisSumbangan: 'BARANG',
        jumlah: null,
        status: 'PENDING',
      }, { transaction: t })

      const itemDonation = await ItemDonation.create({
        idSumbangan: donation.idSumbangan!,
        namaPenderma: donorName,
        noTelefonPenderma: donorPhone ?? null,
        emelPenderma: donorEmail ?? null,
        alamatPenderma: donorAddress ?? null,
        jenisBarang: itemType,
        kuantiti: Number(quantity),
        keadaan: condition,
        penerangan: description ?? null,
        gambar: images ?? [],
        anggaran: estimatedValue ? Number(estimatedValue) : null,
        tarikhAmbil: pickupDate ? new Date(pickupDate) : null,
        masaAmbil: pickupTime ?? null,
        noRujukan: refNum,
      }, { transaction: t })

      if (req.user?.userId) {
        await Notification.create({
          idPengguna: req.user.userId,
          jenis: 'DONATION_RECEIVED',
          tajuk: 'Sumbangan Barangan Diterima',
          mesej: `Terima kasih! Sumbangan barangan anda untuk "${campaign.tajukKempen}" telah diterima. No. Rujukan: ${refNum}.`,
          pautan: `/campaigns/${campaignId}`,
        }, { transaction: t })
      }

      return { donation, itemDonation }
    })

    res.status(201).json({ success: true, data: result })

    const orgData = (campaign as any).organisasi
    sendItemsDonationNotification({
      donorEmail: donorEmail ?? '',
      donorName,
      orgEmail: orgData?.emel ?? '',
      orgName: orgData?.namaOrganisasi ?? campaign.tajukKempen,
      campaignTitle: campaign.tajukKempen,
      itemType,
      quantity: Number(quantity),
      referenceNo: refNum,
      pickupDate,
    }).catch(err => console.error('[sendItemsDonationNotification]', err))
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function myDonations(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const donations = await Donation.findAll({
      where: { idPengguna: req.user.userId, jenisSumbangan: 'TUNAI' },
      include: [
        { model: CashDonation, as: 'tunai' },
        { model: Campaign, as: 'kempen', attributes: ['idKempen', 'tajukKempen', 'gambarUtama'] },
      ],
      order: [['tarikhSumbang', 'DESC']],
    })

    res.json({ success: true, data: donations })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}

export async function myItemDonations(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Tidak disahkan' })
    return
  }

  try {
    const donations = await Donation.findAll({
      where: { idPengguna: req.user.userId, jenisSumbangan: 'BARANG' },
      include: [
        { model: ItemDonation, as: 'barang' },
        { model: Campaign, as: 'kempen', attributes: ['idKempen', 'tajukKempen', 'gambarUtama'] },
      ],
      order: [['tarikhSumbang', 'DESC']],
    })

    res.json({ success: true, data: donations })
  } catch {
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
}
