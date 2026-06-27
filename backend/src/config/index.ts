export const config = {
  port: process.env.PORT ? parseInt(process.env.PORT) : 5000,
  jwtSecret: process.env.JWT_SECRET ?? 'spoku-dev-secret-2024',
  jwtExpiresIn: '7d' as const,
  bcryptRounds: 10,
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL ?? 'http://localhost:5000',
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    name: process.env.DB_NAME ?? 'spoku',
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    logging: process.env.DB_LOGGING === 'true',
  },
  email: {
    host: process.env.EMAIL_HOST ?? 'smtp.gmail.com',
    port: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 587,
    user: process.env.EMAIL_USER ?? '',
    pass: process.env.EMAIL_PASS ?? '',
    from: process.env.EMAIL_FROM ?? 'SPOKU <noreply@spoku.my>',
  },
  toyyibpay: {
    secretKey: process.env.TOYYIBPAY_SECRET_KEY ?? '',
    categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE ?? '',
    baseUrl: process.env.TOYYIBPAY_BASE_URL ?? 'https://dev.toyyibpay.com',
  },
  opencode: {
    apiKey: process.env.OPENCODE_API_KEY ?? '',
    model:  process.env.OPENCODE_MODEL  ?? 'qwen3.6-plus',
  },
}
