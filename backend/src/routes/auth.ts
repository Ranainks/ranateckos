import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', async (request, reply) => {
    const { email, password } = request.body as { email: string; password: string }
    const user = await prisma.user.findFirst({ where: { email } })
    if (!user) return reply.code(401).send({ error: 'Invalid credentials' })
    const token = app.jwt.sign({ id: user.id, org_id: user.org_id, role: user.role }, { expiresIn: '7d' })
    return { token, user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role, org_id: user.org_id } }
  })

  app.get('/me', async (request) => {
    const payload = request.user as { id: string }
    const user = await prisma.user.findUnique({ where: { id: payload.id } })
    return user
  })
}
