import { Router, Request, Response } from 'express'
import { CashDonation, Donation, Campaign } from '../model/index.js'
import { getBillTransactions } from '../services/toyyibpay.service.js'
import { confirmPayment } from '../controllers/donations.controller.js'

const router = Router()

// ToyyibPay posts here after payment (server-to-server, no CORS check)
router.post('/toyyibpay', async (req: Request, res: Response) => {
  try {
    const { billcode, status_id, transaction_id } = req.body as {
      billcode?: string
      status_id?: string
      transaction_id?: string
    }

    if (!billcode) {
      res.status(400).send('Missing billcode')
      return
    }

    if (status_id === '1') {
      await confirmPayment(billcode, transaction_id)
    }

    // ToyyibPay requires a 200 response to stop retrying
    res.status(200).send('OK')
  } catch (err) {
    console.error('[webhook/toyyibpay]', err)
    res.status(200).send('OK')  // Still return 200 so ToyyibPay doesn't retry endlessly
  }
})

// Called by the frontend PaymentReturnPage after redirect — works for local dev too
router.get('/status/:billCode', async (req: Request, res: Response) => {
  try {
    const billCode = req.params.billCode as string

    const cashDonation = await CashDonation.findOne({ where: { noTransaksiGateway: billCode } })
    if (!cashDonation) {
      res.status(404).json({ success: false, error: 'Transaksi tidak dijumpai' })
      return
    }

    const donation = await Donation.findByPk(cashDonation.idSumbangan)
    const campaign = donation ? await Campaign.findByPk(donation.idKempen) : null

    // If still pending, ask ToyyibPay directly — useful when webhook hasn't fired yet (local dev)
    if (donation?.status === 'PENDING') {
      const transactions = await getBillTransactions(billCode)
      const success = transactions.some(tx => tx.billpaymentStatus === '1')
      if (success) {
        await confirmPayment(billCode)
        await donation.reload()
      }
    }

    res.json({
      success: true,
      data: {
        status: donation?.status ?? 'UNKNOWN',
        amount: donation?.jumlah,
        campaignId: donation?.idKempen,
        campaignTitle: campaign ? (campaign as any).tajukKempen : null,
        donorName: cashDonation.namaPenderma,
        billCode,
      },
    })
  } catch (err) {
    console.error('[payment/status]', err)
    res.status(500).json({ success: false, error: 'Ralat pelayan' })
  }
})

export default router
