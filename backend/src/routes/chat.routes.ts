import { Router } from 'express'
import { postMessage } from '../controllers/chat.controller.js'
import { optionalAuth } from '../middleware/auth.js'

const router = Router()

// optionalAuth attaches req.user if a valid JWT is present; guests are still allowed
router.post('/message', optionalAuth, postMessage)

export default router
