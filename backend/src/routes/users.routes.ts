import { Router } from 'express'
import { getUser, updateUser, getNotifications, markNotificationRead, markAllNotificationsRead } from '../controllers/users.controller.js'
import { myDonations, myItemDonations } from '../controllers/donations.controller.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/my-donations', authenticate, myDonations)
router.get('/my-item-donations', authenticate, myItemDonations)
router.get('/notifications', authenticate, getNotifications)
router.put('/notifications/read-all', authenticate, markAllNotificationsRead)
router.put('/notifications/:id/read', authenticate, markNotificationRead)

router.get('/:id', getUser)
router.put('/:id', authenticate, updateUser)

export default router
