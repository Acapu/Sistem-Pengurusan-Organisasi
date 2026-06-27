import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { config } from './config/index.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.routes.js'
import campaignRoutes from './routes/campaigns.routes.js'
import organizationRoutes from './routes/organizations.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import userRoutes from './routes/users.routes.js'
import adminRoutes from './routes/admin.routes.js'
import webhookRoutes from './routes/webhooks.routes.js'
import chatRoutes from './routes/chat.routes.js'

const __filename = fileURLToPath(import.meta.url)
const __dir = dirname(__filename)

const app = express()

app.use('/uploads', express.static(join(__dir, '../uploads')))
app.use(morgan('dev'));
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}))

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'SPOKU API berjalan dengan baik', timestamp: new Date() })
})

app.use('/api/auth', authRoutes)
app.use('/api/campaigns', campaignRoutes)
app.use('/api/organizations', organizationRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/users', userRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/webhooks', webhookRoutes)
app.use('/api/payments', webhookRoutes)
app.use('/api/chat', chatRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
