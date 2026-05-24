import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function inventoryRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    return prisma.inventoryItem.findMany({ where: { org_id }, orderBy: { name: 'asc' } })
  })

  app.get('/low-stock', async (request) => {
    const { org_id } = request.user as { org_id: string }
    return prisma.inventoryItem.findMany({
      where: { org_id, quantity: { lte: prisma.inventoryItem.fields.reorder_level } },
    })
  })

  app.post('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const body = request.body as {
      name: string; category: string; unit: string
      reorder_level: number; unit_cost: number; supplier?: string; supplier_phone?: string
    }
    return prisma.inventoryItem.create({ data: { org_id, ...body } })
  })

  app.post('/:id/movement', async (request, reply) => {
    const { org_id, id: created_by } = request.user as { org_id: string; id: string }
    const { id } = request.params as { id: string }
    const { type, quantity, note, reference } = request.body as { type: 'in' | 'out'; quantity: number; note?: string; reference?: string }

    const item = await prisma.inventoryItem.findFirst({ where: { id, org_id } })
    if (!item) return reply.code(404).send({ error: 'Not found' })
    if (type === 'out' && item.quantity < quantity) return reply.code(400).send({ error: 'Insufficient stock' })

    const delta = type === 'in' ? quantity : -quantity
    await prisma.$transaction([
      prisma.inventoryItem.update({ where: { id }, data: { quantity: { increment: delta } } }),
      prisma.inventoryMovement.create({ data: { item_id: id, org_id, type, quantity, note, reference, created_by } }),
    ])
    return { success: true }
  })

  app.patch('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const body = request.body as Partial<{ name: string; category: string; unit: string; reorder_level: number; unit_cost: number; supplier: string }>
    const r = await prisma.inventoryItem.updateMany({ where: { id, org_id }, data: body })
    if (!r.count) return reply.code(404).send({ error: 'Not found' })
    return { success: true }
  })
}
