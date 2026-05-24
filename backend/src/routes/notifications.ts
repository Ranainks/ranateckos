import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function notificationsRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { org_id, id: user_id } = request.user as { org_id: string; id: string }
    return prisma.notification.findMany({
      where: { org_id, OR: [{ user_id }, { user_id: null }] },
      orderBy: { created_at: 'desc' },
      take: 50,
    })
  })

  app.patch('/:id/read', async (request) => {
    const { id } = request.params as { id: string }
    await prisma.notification.update({ where: { id }, data: { read: true } })
    return { success: true }
  })

  app.post('/broadcast', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const { title, body, type, link } = request.body as { title: string; body: string; type?: string; link?: string }
    return prisma.notification.create({ data: { org_id, title, body, type: type ?? 'system', link } })
  })
}
