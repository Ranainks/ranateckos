import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { generateQuotation } from '@printos/ai-engine'
import { generateReference, calcQuoteTotals } from '@printos/shared-utils'

const prisma = new PrismaClient()

export async function quotesRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    return prisma.quote.findMany({
      where: { org_id },
      include: { customer: true, items: true },
      orderBy: { created_at: 'desc' },
    })
  })

  app.get('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const quote = await prisma.quote.findFirst({ where: { id, org_id }, include: { customer: true, items: true } })
    if (!quote) return reply.code(404).send({ error: 'Not found' })
    return quote
  })

  app.post('/ai-generate', async (request) => {
    const { org_id, id: created_by } = request.user as { org_id: string; id: string }
    const { description, customer_id, customer_name } = request.body as {
      description: string
      customer_id: string
      customer_name?: string
    }

    const result = await generateQuotation({ description, customer_name, org_id })
    const reference = generateReference('QT')
    const valid_until = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const quote = await prisma.quote.create({
      data: {
        org_id,
        customer_id,
        reference,
        status: 'draft',
        subtotal: result.subtotal,
        tax: result.tax,
        total: result.total,
        notes: result.notes,
        valid_until,
        ai_generated: true,
        created_by,
        items: {
          create: result.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            subtotal: item.subtotal,
            material: item.material,
            dimensions: item.dimensions,
            finishing: item.finishing,
          })),
        },
      },
      include: { items: true, customer: true },
    })
    return quote
  })

  app.post('/', async (request) => {
    const { org_id, id: created_by } = request.user as { org_id: string; id: string }
    const body = request.body as {
      customer_id: string
      items: { description: string; quantity: number; unit_price: number; material?: string; dimensions?: string; finishing?: string }[]
      notes?: string
      valid_days?: number
    }

    const items = body.items.map((i) => ({ ...i, subtotal: i.quantity * i.unit_price }))
    const { subtotal, tax, total } = calcQuoteTotals(items.map((i) => ({ ...i, id: '', quote_id: '' })))
    const reference = generateReference('QT')
    const valid_until = new Date(Date.now() + (body.valid_days ?? 7) * 24 * 60 * 60 * 1000)

    return prisma.quote.create({
      data: {
        org_id, customer_id: body.customer_id, reference, status: 'draft',
        subtotal, tax, total, notes: body.notes, valid_until, created_by,
        items: { create: items },
      },
      include: { items: true, customer: true },
    })
  })

  app.patch('/:id/status', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const { status } = request.body as { status: string }
    const quote = await prisma.quote.updateMany({ where: { id, org_id }, data: { status } })
    if (!quote.count) return reply.code(404).send({ error: 'Not found' })
    return { success: true }
  })

  app.delete('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    await prisma.quote.deleteMany({ where: { id, org_id } })
    return { success: true }
  })
}
