import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function customersRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const { search } = request.query as { search?: string }
    return prisma.customer.findMany({
      where: {
        org_id,
        ...(search
          ? { OR: [{ full_name: { contains: search, mode: 'insensitive' } }, { phone: { contains: search } }, { email: { contains: search } }] }
          : {}),
      },
      orderBy: { created_at: 'desc' },
    })
  })

  app.get('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const c = await prisma.customer.findFirst({ where: { id, org_id } })
    if (!c) return reply.code(404).send({ error: 'Not found' })
    return c
  })

  app.post('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const body = request.body as { full_name: string; phone: string; email?: string; company?: string; address?: string }
    return prisma.customer.create({ data: { org_id, ...body } })
  })

  app.patch('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const body = request.body as Partial<{ full_name: string; phone: string; email: string; company: string; address: string }>
    const r = await prisma.customer.updateMany({ where: { id, org_id }, data: body })
    if (!r.count) return reply.code(404).send({ error: 'Not found' })
    return { success: true }
  })
}
