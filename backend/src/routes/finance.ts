import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { generateReference } from '@printos/shared-utils'

const prisma = new PrismaClient()

export async function financeRoutes(app: FastifyInstance) {
  app.get('/invoices', async (request) => {
    const { org_id } = request.user as { org_id: string }
    return prisma.invoice.findMany({ where: { org_id }, include: { customer: true, payments: true }, orderBy: { created_at: 'desc' } })
  })

  app.post('/invoices', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const body = request.body as { customer_id: string; job_id?: string; quote_id?: string; subtotal: number; tax: number; total: number; due_days?: number }
    const reference = generateReference('INV')
    const due_date = new Date(Date.now() + (body.due_days ?? 14) * 24 * 60 * 60 * 1000)
    return prisma.invoice.create({ data: { org_id, reference, due_date, status: 'unpaid', amount_paid: 0, ...body } })
  })

  app.post('/invoices/:id/payment', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const { amount, method, reference } = request.body as { amount: number; method: string; reference?: string }

    const invoice = await prisma.invoice.findFirst({ where: { id, org_id } })
    if (!invoice) return reply.code(404).send({ error: 'Not found' })

    const newPaid = invoice.amount_paid + amount
    const status = newPaid >= invoice.total ? 'paid' : newPaid > 0 ? 'partial' : 'unpaid'

    await prisma.$transaction([
      prisma.invoice.update({ where: { id }, data: { amount_paid: newPaid, status } }),
      prisma.payment.create({ data: { invoice_id: id, org_id, amount, method, reference } }),
    ])
    return { success: true, new_status: status }
  })

  app.get('/summary', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [todayPayments, monthPayments, unpaid] = await Promise.all([
      prisma.payment.aggregate({ where: { org_id, created_at: { gte: startOfDay } }, _sum: { amount: true } }),
      prisma.payment.aggregate({ where: { org_id, created_at: { gte: startOfMonth } }, _sum: { amount: true } }),
      prisma.invoice.aggregate({ where: { org_id, status: { in: ['unpaid', 'partial'] } }, _sum: { total: true } }),
    ])

    return {
      revenue_today: todayPayments._sum.amount ?? 0,
      revenue_month: monthPayments._sum.amount ?? 0,
      outstanding: unpaid._sum.total ?? 0,
    }
  })
}
