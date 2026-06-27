import app from './app.js'
import { config } from './config/index.js'
import { sequelize } from './model/index.js'

async function start() {
  await sequelize.authenticate()
  console.log('Database connection established')

  await sequelize.sync({ alter: true })
  console.log('All models synchronised')

  app.listen(config.port, () => {
    console.log(`SPOKU API running on port ${config.port}`)
  })
}

start().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
