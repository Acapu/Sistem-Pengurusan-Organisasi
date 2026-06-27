import { Router } from 'express'
import { getDashboardStats, getDashboardActivity, getRecommendedCampaigns, getMonthlyTrend } from '../controllers/dashboard.controller.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/stats', authenticate, getDashboardStats)
router.get('/activity', authenticate, getDashboardActivity)
router.get('/monthly-trend', authenticate, getMonthlyTrend)
router.get('/recommended-campaigns', getRecommendedCampaigns)

export default router
