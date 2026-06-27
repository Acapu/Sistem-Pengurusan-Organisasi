import nodemailer from 'nodemailer'
import { config } from '../config/index.js'

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: config.email.port === 465,
  auth: {
    user: config.email.user,
    pass: config.email.pass,
  },
})

export async function sendDonationReceipt({
  donorName, donorEmail, campaignTitle, amount, billCode,
}: {
  donorName: string
  donorEmail: string
  campaignTitle: string
  amount: number
  billCode: string
}) {
  const formattedAmount = `RM ${Number(amount).toFixed(2)}`
  console.log(`\n[SPOKU] Donation receipt for ${donorEmail}: ${formattedAmount} to "${campaignTitle}" (Ref: ${billCode})\n`)

  if (!config.email.user || !config.email.pass || !donorEmail) return

  await transporter.sendMail({
    from: config.email.from,
    to: donorEmail,
    subject: `SPOKU — Resit Derma: ${campaignTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; color: #1a1a1a;">
        <h2 style="color: #7c3aed;">SPOKU</h2>
        <p>Hai <strong>${donorName}</strong>,</p>
        <p>Terima kasih atas sumbangan anda! Berikut adalah butiran derma anda:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px 0;color:#666;">Kempen</td>
            <td style="padding:8px 0;font-weight:600;">${campaignTitle}</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px 0;color:#666;">Jumlah</td>
            <td style="padding:8px 0;font-weight:600;color:#7c3aed;">${formattedAmount}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#666;">No. Rujukan</td>
            <td style="padding:8px 0;font-family:monospace;">${billCode}</td>
          </tr>
        </table>
        <p style="color:#666;font-size:13px;">Simpan e-mel ini sebagai rekod derma anda.</p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
        <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
      </div>
    `,
  })
}

export async function sendRegistrationConfirmation(
  toEmail: string,
  toName: string,
  role: string,
): Promise<void> {
  console.log(`\n[SPOKU] Registration confirmation for ${toEmail} (${role})\n`)
  if (!config.email.user || !config.email.pass) return

  const isOrgManager = role === 'ORG_MANAGER'
  const bodyExtra = isOrgManager
    // ? `<p>Permohonan organisasi anda sedang menunggu pengesahan pentadbir. Anda akan dimaklumkan melalui e-mel apabila status berubah.</p>`
    ? `<p>Anda boleh mula mendaftar organisasi yang ingin anda tadbir atau membuat permohonan untuk menyertai sebarang 
    organisasi telah berdaftar sebagai ahli.</p>`
    : `<p>Anda boleh mula melayari kempen dan membuat sumbangan sekarang.</p>`

  await transporter.sendMail({
    from: config.email.from,
    to: toEmail,
    subject: `SPOKU — Selamat Datang, ${toName}!`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
        <h2 style="color:#7c3aed;">SPOKU</h2>
        <p>Hai <strong>${toName}</strong>,</p>
        <p>Akaun anda telah berjaya didaftarkan. Terima kasih kerana menyertai SPOKU!</p>
        ${bodyExtra}
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
        <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
      </div>`,
  })
}

export async function sendOrganisationStatusEmail(
  toEmail: string,
  toName: string,
  orgName: string,
  status: 'APPROVED' | 'MORE_INFO_REQUIRED',
  reason?: string,
): Promise<void> {
  console.log(`\n[SPOKU] Org status email to ${toEmail}: ${status} for "${orgName}"\n`)
  if (!config.email.user || !config.email.pass) return

  const subjectMap = {
    APPROVED: `SPOKU — Organisasi Diluluskan: ${orgName}`,
    MORE_INFO_REQUIRED: `SPOKU — Maklumat Tambahan Diperlukan: ${orgName}`,
  }
  const bodyMap = {
    APPROVED: `<p>Tahniah! Organisasi <strong>${orgName}</strong> anda telah diluluskan dan kini aktif dalam sistem.</p>
               <a href="${config.frontendUrl}/org/dashboard" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#7c3aed;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Pergi ke Dashboard</a>`,
    MORE_INFO_REQUIRED: `<p>Maklumat tambahan diperlukan untuk organisasi <strong>${orgName}</strong>.${reason ? `</p><p><strong>Nota:</strong> ${reason}` : ''}</p>`,
  }

  await transporter.sendMail({
    from: config.email.from,
    to: toEmail,
    subject: subjectMap[status],
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
        <h2 style="color:#7c3aed;">SPOKU</h2>
        <p>Hai <strong>${toName}</strong>,</p>
        ${bodyMap[status]}
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
        <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
      </div>`,
  })
}

export async function sendItemsDonationNotification(opts: {
  donorEmail: string
  donorName: string
  orgEmail: string
  orgName: string
  campaignTitle: string
  itemType: string
  quantity: number
  referenceNo: string
  pickupDate?: string
}): Promise<void> {
  console.log(`\n[SPOKU] Item donation notification — Ref: ${opts.referenceNo} (donor: ${opts.donorEmail}, org: ${opts.orgEmail})\n`)
  if (!config.email.user || !config.email.pass) return

  const itemInfo = `
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr style="border-bottom:1px solid #eee;">
        <td style="padding:8px 0;color:#666;">No. Rujukan</td>
        <td style="padding:8px 0;font-family:monospace;">${opts.referenceNo}</td>
      </tr>
      <tr style="border-bottom:1px solid #eee;">
        <td style="padding:8px 0;color:#666;">Kempen</td>
        <td style="padding:8px 0;font-weight:600;">${opts.campaignTitle}</td>
      </tr>
      <tr style="border-bottom:1px solid #eee;">
        <td style="padding:8px 0;color:#666;">Jenis Barangan</td>
        <td style="padding:8px 0;">${opts.itemType}</td>
      </tr>
      <tr>
        <td style="padding:8px 0;color:#666;">Kuantiti</td>
        <td style="padding:8px 0;">${opts.quantity}</td>
      </tr>
      ${opts.pickupDate ? `<tr><td style="padding:8px 0;color:#666;">Tarikh Ambil</td><td style="padding:8px 0;">${opts.pickupDate}</td></tr>` : ''}
    </table>`

  const mails = []

  if (opts.donorEmail) {
    mails.push(transporter.sendMail({
      from: config.email.from,
      to: opts.donorEmail,
      subject: `SPOKU — Sumbangan Barangan Diterima: ${opts.referenceNo}`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
          <h2 style="color:#7c3aed;">SPOKU</h2>
          <p>Hai <strong>${opts.donorName}</strong>,</p>
          <p>Terima kasih atas sumbangan barangan anda! Berikut adalah butiran sumbangan anda:</p>
          ${itemInfo}
          <p style="color:#666;font-size:13px;">Simpan e-mel ini sebagai rekod sumbangan anda.</p>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
        </div>`,
    }))
  }

  if (opts.orgEmail) {
    mails.push(transporter.sendMail({
      from: config.email.from,
      to: opts.orgEmail,
      subject: `SPOKU — Sumbangan Barangan Baharu: ${opts.referenceNo}`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
          <h2 style="color:#7c3aed;">SPOKU</h2>
          <p>Hai <strong>${opts.orgName}</strong>,</p>
          <p>Sumbangan barangan baharu telah diterima daripada <strong>${opts.donorName}</strong>.</p>
          ${itemInfo}
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
        </div>`,
    }))
  }

  await Promise.all(mails)
}

export async function sendJoinRequestSubmitted(opts: {
  applicantEmail: string
  applicantName: string
  orgName: string
  orgEmail: string
  orgManagerName: string
}): Promise<void> {
  console.log(`\n[SPOKU] Join request submitted — applicant: ${opts.applicantEmail}, org: ${opts.orgName}\n`)
  if (!config.email.user || !config.email.pass) return

  const mails = []

  if (opts.applicantEmail) {
    mails.push(transporter.sendMail({
      from: config.email.from,
      to: opts.applicantEmail,
      subject: `SPOKU — Permohonan Anda Telah Dihantar: ${opts.orgName}`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
          <h2 style="color:#7c3aed;">SPOKU</h2>
          <p>Hai <strong>${opts.applicantName}</strong>,</p>
          <p>Permohonan anda untuk menyertai <strong>${opts.orgName}</strong> telah berjaya dihantar dan sedang menunggu semakan pihak organisasi.</p>
          <p>Anda akan dimaklumkan melalui e-mel apabila permohonan anda diproses.</p>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
        </div>`,
    }))
  }

  if (opts.orgEmail) {
    mails.push(transporter.sendMail({
      from: config.email.from,
      to: opts.orgEmail,
      subject: `SPOKU — Permohonan Ahli Baharu: ${opts.orgName}`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
          <h2 style="color:#7c3aed;">SPOKU</h2>
          <p>Hai <strong>${opts.orgManagerName}</strong>,</p>
          <p><strong>${opts.applicantName}</strong> telah menghantar permohonan untuk menyertai organisasi <strong>${opts.orgName}</strong>.</p>
          <p>Sila log masuk ke SPOKU untuk menyemak dan memproses permohonan ini.</p>
          <a href="${config.frontendUrl}/org/profile" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#7c3aed;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Lihat Permohonan</a>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
        </div>`,
    }))
  }

  await Promise.all(mails)
}

export async function sendJoinRequestResult(
  toEmail: string,
  toName: string,
  orgName: string,
  status: 'DILULUSKAN' | 'DITOLAK',
  reason?: string,
): Promise<void> {
  console.log(`\n[SPOKU] Join request result to ${toEmail}: ${status} for "${orgName}"\n`)
  if (!config.email.user || !config.email.pass) return

  const isApproved = status === 'DILULUSKAN'

  await transporter.sendMail({
    from: config.email.from,
    to: toEmail,
    subject: isApproved
      ? `SPOKU — Permohonan Diluluskan: ${orgName}`
      : `SPOKU — Permohonan Ditolak: ${orgName}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a;">
        <h2 style="color:#7c3aed;">SPOKU</h2>
        <p>Hai <strong>${toName}</strong>,</p>
        ${isApproved
          ? `<p>Tahniah! Permohonan anda untuk menyertai <strong>${orgName}</strong> telah <strong>diluluskan</strong>. Selamat datang ke pasukan!</p>
             <a href="${config.frontendUrl}/org/profile" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#7c3aed;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Lihat Profil Organisasi</a>`
          : `<p>Maaf, permohonan anda untuk menyertai <strong>${orgName}</strong> telah <strong>ditolak</strong>.${reason ? `</p><p><strong>Sebab:</strong> ${reason}` : ''}</p>`
        }
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
        <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
      </div>`,
  })
}

export async function sendPasswordResetEmail(toEmail: string, toName: string, resetToken: string) {
  const resetUrl = `${config.frontendUrl}/reset-password?token=${resetToken}`

  // Always log to console so it works without real SMTP configured
  console.log(`\n[SPOKU] Password reset link for ${toEmail}:\n${resetUrl}\n`)

  if (!config.email.user || !config.email.pass) return

  await transporter.sendMail({
    from: config.email.from,
    to: toEmail,
    subject: 'SPOKU — Tetapkan Semula Kata Laluan Anda',
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; color: #1a1a1a;">
        <h2 style="color: #7c3aed;">SPOKU</h2>
        <p>Hai <strong>${toName}</strong>,</p>
        <p>Kami menerima permintaan untuk menetapkan semula kata laluan akaun anda.</p>
        <p>Klik butang di bawah untuk menetapkan semula kata laluan anda. Pautan ini hanya sah selama <strong>1 jam</strong>.</p>
        <a href="${resetUrl}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#7c3aed;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">
          Tetapkan Semula Kata Laluan
        </a>
        <p style="color:#666;font-size:13px;">Jika anda tidak membuat permintaan ini, abaikan e-mel ini. Kata laluan anda tidak akan berubah.</p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
        <p style="color:#999;font-size:12px;">SPOKU — Sistem Pengurusan Organisasi Kebajikan untuk OKU</p>
      </div>
    `,
  })
}
