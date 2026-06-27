import multer, { FileFilterCallback } from 'multer'
import { fileURLToPath } from 'url'
import { dirname, join, extname } from 'path'
import { mkdirSync } from 'fs'
import type { Request } from 'express'

const __dir = dirname(fileURLToPath(import.meta.url))

const ORG_DOCS_DEST = join(__dir, '../../uploads/org-docs')
const JOIN_DOCS_DEST = join(__dir, '../../uploads/join-requests')
mkdirSync(ORG_DOCS_DEST, { recursive: true })
mkdirSync(JOIN_DOCS_DEST, { recursive: true })

function makeStorage(dest: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
      cb(null, `${Date.now()}-${safe}`)
    },
  })
}

function makeFileFilter(allowed: string[]) {
  return function fileFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
    if (allowed.includes(extname(file.originalname).toLowerCase())) {
      cb(null, true)
    } else {
      cb(new Error(`Hanya fail ${allowed.join(', ').toUpperCase()} dibenarkan`))
    }
  }
}

export const uploadOrgDocs = multer({
  storage: makeStorage(ORG_DOCS_DEST),
  fileFilter: makeFileFilter(['.pdf', '.jpg', '.jpeg', '.png']),
  limits: { fileSize: 5 * 1024 * 1024 },
}).fields([
  { name: 'sijilPendaftaran', maxCount: 1 },
  { name: 'dokumenSokong', maxCount: 1 },
])

export const uploadJoinDoc = multer({
  storage: makeStorage(JOIN_DOCS_DEST),
  fileFilter: makeFileFilter(['.pdf']),
  limits: { fileSize: 5 * 1024 * 1024 },
})
