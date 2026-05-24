import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { generateReference, nextStage } from '@printos/shared-utils'

const prisma = new PrismaClient()

export async function jobsRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const { stage, priority } = request.query as { stage?: string; priority?: string }
    return prisma.job.findMany({
      where: { org_id, ...(stage ? { stage } : {}), ...(priority ? { priority } : {}) },
      include: { customer: true, files: true, stages: true },
      orderBy: { updated_at: 'desc' },
    })
  })

  app.get('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const job = await prisma.job.findFirst({
      where: { id, org_id },
      include: { customer: true, files: true, stages: true, assignee: true, machine: true },
    })
    if (!job) return reply.code(404).send({ error: 'Not found' })
    return job
  })

  app.post('/', async (request) => {
    const { org_id } = request.user as { org_id: string }
    const body = request.body as {
      customer_id: string
      title: string
      quote_id?: string
      assigned_to?: string
      machine_id?: string
      deadline?: string
      priority?: string
      notes?: string
    }

    const reference = generateReference('JB')
    const job = await prisma.job.create({
      data: {
        org_id,
        customer_id: body.customer_id,
        title: body.title,
        reference,
        stage: 'inquiry',
        quote_id: body.quote_id,
        assigned_to: body.assigned_to,
        machine_id: body.machine_id,
        deadline: body.deadline ? new Date(body.deadline) : undefined,
        priority: body.priority ?? 'normal',
        notes: body.notes,
        stages: { create: { stage: 'inquiry' } },
      },
      include: { customer: true },
    })
    return job
  })

  app.post('/:id/advance', async (request, reply) => {
    const { org_id, id: userId } = request.user as { org_id: string; id: string }
    const { id } = request.params as { id: string }
    const { notes } = request.body as { notes?: string }

    const job = await prisma.job.findFirst({ where: { id, org_id } })
    if (!job) return reply.code(404).send({ error: 'Not found' })

    const next = nextStage(job.stage)
    if (!next) return reply.code(400).send({ error: 'Job is already at final stage' })

    await prisma.$transaction([
      prisma.jobStageRecord.updateMany({
        where: { job_id: id, stage: job.stage, completed_at: null },
        data: { completed_at: new Date(), completed_by: userId, notes },
      }),
      prisma.job.update({ where: { id }, data: { stage: next } }),
      prisma.jobStageRecord.create({ data: { job_id: id, stage: next } }),
    ])

    return { success: true, new_stage: next }
  })

  app.patch('/:id', async (request, reply) => {
    const { org_id } = request.user as { org_id: string }
    const { id } = request.params as { id: string }
    const body = request.body as Partial<{ assigned_to: string; machine_id: string; priority: string; deadline: string; notes: string }>
    const updated = await prisma.job.updateMany({
      where: { id, org_id },
      data: { ...body, ...(body.deadline ? { deadline: new Date(body.deadline) } : {}) },
    })
    if (!updated.count) return reply.code(404).send({ error: 'Not found' })
    return { success: true }
  })
}
