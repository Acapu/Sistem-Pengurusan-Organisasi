import { config } from '../config/index.js'

interface CreateBillParams {
  billName: string
  billDesc: string
  amountRinggit: number
  donorName: string
  donorEmail: string
  donorPhone: string
  returnUrl: string
  callbackUrl: string
  externalRef: string
  paymentChannel?: 0 | 1 | 2  // 0=all, 1=FPX, 2=credit card
  categoryCode?: string  // override: org's own category; falls back to global config if omitted
}

interface CreateBillResult {
  billCode: string
  paymentUrl: string
}

interface BillTransaction {
  id: string
  billCode: string
  billpaymentStatus: string  // '1'=success, '2'=pending, '3'=failed
  billpaymentAmount: string  // in sen (cents)
  billpaymentInvoiceNo: string
}

export async function createBill(params: CreateBillParams): Promise<CreateBillResult> {
  const { secretKey, baseUrl } = config.toyyibpay
  const categoryCode = params.categoryCode ?? config.toyyibpay.categoryCode

  // ToyyibPay amounts are in sen (cents): RM 10.00 = 1000
  const amountInSen = Math.round(params.amountRinggit * 100)

  const body = new URLSearchParams({
    userSecretKey: secretKey,
    categoryCode,
    billName: params.billName.slice(0, 30),
    billDescription: params.billDesc.slice(0, 100),
    billPriceSetting: '1',   // fixed amount
    billPayorInfo: '1',       // collect payor info
    billAmount: String(amountInSen),
    billReturnUrl: params.returnUrl,
    billCallbackUrl: params.callbackUrl,
    billExternalReferenceNo: params.externalRef,
    billTo: params.donorName,
    billEmail: params.donorEmail,
    billPhone: params.donorPhone,
    billPaymentChannel: String(params.paymentChannel ?? 0),
  })

  const response = await fetch(`${baseUrl}/index.php/api/createBill`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })

  if (!response.ok) {
    throw new Error(`ToyyibPay createBill failed: HTTP ${response.status}`)
  }

  const data = await response.json() as Array<{ BillCode?: string; msg?: string }>

  if (!Array.isArray(data) || !data[0]?.BillCode) {
    throw new Error(`ToyyibPay createBill error: ${JSON.stringify(data)}`)
  }

  const billCode = data[0].BillCode
  return { billCode, paymentUrl: `${baseUrl}/${billCode}` }
}

export async function getBillTransactions(billCode: string): Promise<BillTransaction[]> {
  const { secretKey, baseUrl } = config.toyyibpay

  const body = new URLSearchParams({ billCode, userSecretKey: secretKey })

  const response = await fetch(`${baseUrl}/index.php/api/getBillTransactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })

  if (!response.ok) return []

  const data = await response.json()
  return Array.isArray(data) ? data : []
}
