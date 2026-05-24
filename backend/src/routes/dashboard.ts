import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function dashboardRoutes(app: FastifyInstance) {
  app.get('/stats', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
      total_jobs, active_jobs, completed_today, pending_quotes,
      revenue_today, revenue_month, low_stock_items, overdue_jobs,
    ] = await Promise.all([
      prisma.job.count({ where: { org_id } }),
      prisma.job.count({ where: { org_id, stage: { notIn: ['completed', 'cancelled'] } } }),
      prisma.job.count({ where: { org_id, stage: 'completed', updated_at: { gte: startOfDay } } }),
      prisma.quote.count({ where: { org_id, status: 'draft' } }),
      prisma.payment.aggregate({ where: { org_id, created_at: { gte: startOfDay } }, _sum: { amount: true } }),
      prisma.payment.aggregate({ where: { org_id, created_at: { gte: startOfMonth } }, _sum: { amount: true } }),
      prisma.inventoryItem.count({ where: { org_id } }),
      prisma.job.count({ where: { org_id, deadline: { lt: now }, stage: { notIn: ['completed', 'cancelled'] } } }),
    ])

    return {
      total_jobs,
      active_jobs,
      completed_today,
      pending_quotes,
      revenue_today: revenue_today._sum.amount ?? 0,
      revenue_month: revenue_month._sum.amount ?? 0,
      low_stock_count: low_stock_items,
      overdue_jobs,
    }
  })
}
