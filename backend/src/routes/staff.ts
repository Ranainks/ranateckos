import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function staffRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    return prisma.user.findMany({ where: { org_id }, select: { id: true, full_name: true, email: true, role: true, phone: true, is_active: true, created_at: true } })
  })

  app.post('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const body = request.body as { full_name: string; email: string; role: string; phone?: string }
    return prisma.user.create({ data: { org_id, ...body } })
  })

  app.patch('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const body = request.body as Partial<{ full_name: string; role: string; phone: string; is_active: boolean }>
    const r = await prisma.user.updateMany({ where: { id, org_id }, data: body })
    if (!r.count) return reply.code(404).send({ error: 'Not found' })
    return { success: true }
  })

  app.get('/:id/jobs', async (request) => {
    const { id } = request.params as { id: string }
    return prisma.job.findMany({ where: { assigned_to: id }, include: { customer: true }, orderBy: { updated_at: 'desc' } })
  })
}
