import { Router } from 'express'
import { login, register, me, logout, forgotPassword, resetPassword } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.post('/login', login)
router.post('/register', register)
router.get('/me', authenticate, me)
router.post('/logout', authenticate, logout)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)

export default router
