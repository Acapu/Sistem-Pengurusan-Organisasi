import AuditLog, { AuditTindakan, AuditModul } from '../model/AuditLog.js'

export interface AuditParams {
  userId?: string | null
  namaPengguna?: string | null
  peranan?: string | null
  tindakan: AuditTindakan
  modul: AuditModul
  idSumber?: string | null
  perihal: string
  dataBefore?: object | null
  dataAfter?: object | null
  ipAddress?: string | null
}

export function logAudit(params: AuditParams): void {
  AuditLog.create({
    idPengguna: params.userId ?? null,
    namaPengguna: params.namaPengguna ?? null,
    peranan: params.peranan ?? null,
    tindakan: params.tindakan,
    modul: params.modul,
    idSumber: params.idSumber ?? null,
    perihal: params.perihal,
    dataBefore: params.dataBefore ?? null,
    dataAfter: params.dataAfter ?? null,
    ipAddress: params.ipAddress ?? null,
  }).catch(() => {
    // Log silently — jangan ganggu request utama jika audit gagal
  })
}
