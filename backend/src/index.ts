import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import { authRoutes } from './routes/auth.js'
import { quotesRoutes } from './routes/quotes.js'
import { jobsRoutes } from './routes/jobs.js'
import { customersRoutes } from './routes/customers.js'
import { inventoryRoutes } from './routes/inventory.js'
import { filesRoutes } from './routes/files.js'
import { staffRoutes } from './routes/staff.js'
import { financeRoutes } from './routes/finance.js'
import { whatsappRoutes } from './routes/whatsapp.js'
import { dashboardRoutes } from './routes/dashboard.js'
import { productionRoutes } from './routes/production.js'
import { notificationsRoutes } from './routes/notifications.js'

const app = Fastify({ logger: true })

await app.register(cors, { origin: process.env.NEXT_PUBLIC_APP_URL ?? '*' })
await app.register(jwt, { secret: process.env.JWT_SECRET! })
await app.register(multipart, { limits: { fileSize: 50 * 1024 * 1024 } })
await app.register(rateLimit, { max: 100, timeWindow: '1 minute' })

app.addHook('onRequest', async (request, reply) => {
  const open = ['/health', '/auth/login', '/auth/register', '/whatsapp/webhook']
  if (open.some((p) => request.url.startsWith(p))) return
  try {
    await request.jwtVerify()
  } catch {
    reply.code(401).send({ error: 'Unauthorized' })
  }
})

app.get('/health', async () => ({ status: 'ok', time: new Date().toISOString() }))

await app.register(authRoutes, { prefix: '/auth' })
await app.register(quotesRoutes, { prefix: '/quotes' })
await app.register(jobsRoutes, { prefix: '/jobs' })
await app.register(customersRoutes, { prefix: '/customers' })
await app.register(inventoryRoutes, { prefix: '/inventory' })
await app.register(filesRoutes, { prefix: '/files' })
await app.register(staffRoutes, { prefix: '/staff' })
await app.register(financeRoutes, { prefix: '/finance' })
await app.register(whatsappRoutes, { prefix: '/whatsapp' })
await app.register(dashboardRoutes, { prefix: '/dashboard' })
await app.register(productionRoutes, { prefix: '/production' })
await app.register(notificationsRoutes, { prefix: '/notifications' })

const port = parseInt(process.env.PORT ?? '4000')
await app.listen({ port, host: '0.0.0.0' })
console.log(`RanaTeckOS API running on port ${port}`)
