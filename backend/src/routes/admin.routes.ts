import { Router } from 'express'
import { authenticate, requireRole } from '../middleware/auth.js'
import {
  getAdminStats,
  listUsers,
  updateUserStatus,
  deleteUser,
  listAdminOrgs,
  verifyOrganization,
  listAuditLogs,
} from '../controllers/admin.controller.js'

const router = Router()

router.use(authenticate, requireRole('ADMIN', 'SUPER_ADMIN'))

router.get('/stats', getAdminStats)
router.get('/users', listUsers)
router.put('/users/:id/status', updateUserStatus)
router.delete('/users/:id', deleteUser)
router.get('/organizations', listAdminOrgs)
router.put('/organizations/:id/verify', verifyOrganization)
router.get('/audit-logs', listAuditLogs)

export default router
