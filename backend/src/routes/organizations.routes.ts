import { Router } from 'express'
import {
  listOrganizations,
  getOrganization,
  getMyOrganization,
  createOrganization,
  updateOrganization,
  updateOrgDocuments,
  resubmitOrganization,
  getOrganizationCampaigns,
  submitJoinRequest,
  getMyApplication,
  cancelMyApplication,
  listJoinRequests,
  approveJoinRequest,
  rejectJoinRequest,
  listMembers,
  removeMember,
  getOrgItemDonations,
  updateItemDonationStatus,
} from '../controllers/organizations.controller.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { uploadOrgDocs, uploadJoinDoc } from '../middleware/upload.js'

const router = Router()

router.get('/', listOrganizations)
router.post('/', authenticate, requireRole('ORG_MANAGER', 'ADMIN', 'SUPER_ADMIN'), uploadOrgDocs, createOrganization)

// /my/* routes must be defined before /:id to avoid "my" being captured as :id param
router.get('/my/profile',       authenticate, requireRole('ORG_MANAGER'), getMyOrganization)
router.get('/my/application',   authenticate, requireRole('ORG_MANAGER'), getMyApplication)
router.delete('/my/application',authenticate, requireRole('ORG_MANAGER'), cancelMyApplication)
router.get('/my/join-requests', authenticate, requireRole('ORG_MANAGER'), listJoinRequests)
router.get('/my/members',       authenticate, requireRole('ORG_MANAGER'), listMembers)
router.delete('/my/members/:userId', authenticate, requireRole('ORG_MANAGER'), removeMember)
router.get('/my/item-donations', authenticate, requireRole('ORG_MANAGER'), getOrgItemDonations)
router.patch('/my/item-donations/:id', authenticate, requireRole('ORG_MANAGER'), updateItemDonationStatus)

router.patch('/join-requests/:requestId/approve', authenticate, requireRole('ORG_MANAGER'), approveJoinRequest)
router.patch('/join-requests/:requestId/reject',  authenticate, requireRole('ORG_MANAGER'), rejectJoinRequest)

router.get('/:id', getOrganization)
router.put('/:id', authenticate, updateOrganization)
router.patch('/:id/documents', authenticate, requireRole('ORG_MANAGER'), uploadOrgDocs, updateOrgDocuments)
router.post('/:id/resubmit',  authenticate, requireRole('ORG_MANAGER'), resubmitOrganization)
router.get('/:id/campaigns', getOrganizationCampaigns)
router.post('/:id/join-request', authenticate, requireRole('ORG_MANAGER'), uploadJoinDoc.single('dokumenSokongan'), submitJoinRequest)

export default router
