import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { v2 as cloudinary } from 'cloudinary'
import { validateFileWithAI } from '@printos/ai-engine'

const prisma = new PrismaClient()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function filesRoutes(app: FastifyInstance) {
  app.post('/upload/:job_id', async (request, reply) => {
    const { id: uploaded_by } = request.user as { id: string }
    const { job_id } = request.params as { job_id: string }

    const data = await request.file()
    if (!data) return reply.code(400).send({ error: 'No file provided' })

    const chunks: Buffer[] = []
    for await (const chunk of data.file) chunks.push(chunk)
    const buffer = Buffer.concat(chunks)

    const existing = await prisma.jobFile.findMany({ where: { job_id } })
    const version = existing.length + 1

    const uploadResult = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `printos/jobs/${job_id}`, resource_type: 'auto' },
        (err, result) => (err ? reject(err) : resolve(result as { secure_url: string; public_id: string }))
      )
      stream.end(buffer)
    })

    const jobFile = await prisma.jobFile.create({
      data: {
        job_id,
        name: data.filename,
        url: uploadResult.secure_url,
        size: buffer.length,
        mime_type: data.mimetype,
        version,
        check_status: 'pending',
        uploaded_by,
      },
    })

    validateFileWithAI(uploadResult.secure_url)
      .then((results) =>
        prisma.jobFile.update({
          where: { id: jobFile.id },
          data: {
            check_status: results.errors.length > 0 ? 'failed' : results.warnings.length > 0 ? 'warning' : 'passed',
            check_results: results as object,
          },
        })
      )
      .catch(console.error)

    return jobFile
  })

  app.get('/job/:job_id', async (request) => {
    const { job_id } = request.params as { job_id: string }
    return prisma.jobFile.findMany({ where: { job_id }, orderBy: { created_at: 'desc' } })
  })

  app.delete('/:id', async (request) => {
    const { id } = request.params as { id: string }
    await prisma.jobFile.delete({ where: { id } })
    return { success: true }
  })
}
