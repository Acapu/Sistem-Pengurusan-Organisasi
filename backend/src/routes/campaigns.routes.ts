import { Router } from 'express'
import {
  listCampaigns,
  getCampaign,
  createCampaign,
  getMyCampaigns,
  getOrgCampaigns,
  updateCampaign,
  approveCampaign,
  rejectCampaign,
  returnForAmendment,
  getCampaignDonations,
  getCampaignUpdates,
} from '../controllers/campaigns.controller.js'
import { donateCash, donateItems } from '../controllers/donations.controller.js'
import { authenticate, requireRole, optionalAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', listCampaigns)
router.post('/', authenticate, requireRole('ORG_MANAGER', 'ADMIN', 'SUPER_ADMIN'), createCampaign)

// /mine and /org must come before /:id
router.get('/mine', authenticate, requireRole('ORG_MANAGER', 'ADMIN', 'SUPER_ADMIN'), getMyCampaigns)
router.get('/org',  authenticate, requireRole('ORG_MANAGER', 'ADMIN', 'SUPER_ADMIN'), getOrgCampaigns)

router.get('/:id', getCampaign)
router.put('/:id', authenticate, requireRole('ORG_MANAGER', 'ADMIN', 'SUPER_ADMIN'), updateCampaign)

router.patch('/:id/approve', authenticate, requireRole('ORG_MANAGER'), approveCampaign)
router.patch('/:id/return',  authenticate, requireRole('ORG_MANAGER'), returnForAmendment)
router.patch('/:id/reject',  authenticate, requireRole('ORG_MANAGER'), rejectCampaign)

router.get('/:id/donations', getCampaignDonations)
router.get('/:id/updates', getCampaignUpdates)

router.post('/:id/donate/cash', optionalAuth, donateCash)
router.post('/:id/donate/items', optionalAuth, donateItems)

export default router
