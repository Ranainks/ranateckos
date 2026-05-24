import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { optimizeProduction } from '@printos/ai-engine'
import type { Job } from '@printos/shared-types'

const prisma = new PrismaClient()

export async function productionRoutes(app: FastifyInstance) {
  app.post('/optimize', async (request) => {
    const { jobs } = request.body as { jobs: Job[] }
    return optimizeProduction(jobs)
  })

  app.get('/machines', async (request) => {
    const { org_id } = request.user as { org_id: string }
    return prisma.machine.findMany({ where: { org_id }, orderBy: { name: 'asc' } })
  })

  app.post('/machines', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const body = request.body as { name: string; type: string; model?: string; hourly_rate?: number }
    return prisma.machine.create({ data: { org_id, status: 'available', ...body } })
  })

  app.patch('/machines/:id', async (request) => {
    const { id } = request.params as { id: string }
    const body = request.body as Partial<{ status: string; hourly_rate: number }>
    return prisma.machine.update({ where: { id }, data: body })
  })
}
