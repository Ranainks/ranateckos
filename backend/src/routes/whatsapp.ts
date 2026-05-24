import type { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { classifyIntent, chatWithAssistant, generateQuotation } from '@printos/ai-engine'
import type { ChatMessage } from '@printos/shared-types'

const prisma = new PrismaClient()

const VERIFY_TOKEN = process.env.META_VERIFY_TOKEN ?? 'printos_verify'

export async function whatsappRoutes(app: FastifyInstance) {
  app.get('/webhook', async (request, reply) => {
    const q = request.query as Record<string, string>
    if (q['hub.verify_token'] === VERIFY_TOKEN) {
      return reply.send(q['hub.challenge'])
    }
    return reply.code(403).send('Forbidden')
  })

  app.post('/webhook', async (request, reply) => {
    const body = request.body as Record<string, unknown>
    reply.send({ status: 'ok' })

    try {
      const entry = (body.entry as { changes: { value: { messages?: { from: string; text?: { body: string }; type: string }[] } }[] }[])?.[0]
      const change = entry?.changes?.[0]?.value
      const msg = change?.messages?.[0]
      if (!msg || msg.type !== 'text' || !msg.text) return

      const from = msg.from
      const text = msg.text.body

      const org = await prisma.organization.findFirst()
      if (!org) return

      let session = await prisma.aIChatSession.findFirst({ where: { org_id: org.id, phone: from } })
      const messages: ChatMessage[] = session ? (session.messages as ChatMessage[]) : []

      const intent = await classifyIntent(text)
      let responseText = ''

      if (intent === 'quote') {
        const customer = await prisma.customer.findFirst({ where: { org_id: org.id, phone: from } })
        const result = await generateQuotation({ description: text, org_id: org.id, customer_name: customer?.full_name })
        responseText = `Here is your estimate:\n\n${result.items.map((i) => `• ${i.description} (x${i.quantity}): ${org.currency} ${i.subtotal.toFixed(2)}`).join('\n')}\n\nTotal: ${org.currency} ${result.total.toFixed(2)}\nTurnaround: ${result.turnaround_days} days\n\nReply YES to confirm and we will create your order.`
      } else if (intent === 'status') {
        const customer = await prisma.customer.findFirst({ where: { org_id: org.id, phone: from } })
        if (customer) {
          const activeJobs = await prisma.job.findMany({ where: { org_id: org.id, customer_id: customer.id, stage: { notIn: ['completed', 'cancelled'] } }, take: 3 })
          if (activeJobs.length > 0) {
            responseText = `Your active orders:\n\n${activeJobs.map((j) => `• ${j.title} — Stage: ${j.stage.toUpperCase()}`).join('\n')}`
          } else {
            responseText = "You don't have any active orders at the moment."
          }
        } else {
          responseText = "I couldn't find your orders. Please call us or visit our shop."
        }
      } else {
        messages.push({ role: 'user', content: text, timestamp: new Date().toISOString() })
        responseText = await chatWithAssistant(messages)
      }

      messages.push({ role: 'user', content: text, timestamp: new Date().toISOString() })
      messages.push({ role: 'assistant', content: responseText, timestamp: new Date().toISOString() })

      if (session) {
        await prisma.aIChatSession.update({ where: { id: session.id }, data: { messages: messages as object[] } })
      } else {
        await prisma.aIChatSession.create({ data: { org_id: org.id, phone: from, channel: 'whatsapp', messages: messages as object[] } })
      }

      await sendWhatsAppReply(from, responseText)
    } catch (err) {
      console.error('WhatsApp webhook error:', err)
    }
  })
}

async function sendWhatsAppReply(to: string, text: string) {
  const token = process.env.META_WHATSAPP_TOKEN
  const phoneId = process.env.META_PHONE_NUMBER_ID
  if (!token || !phoneId) return

  await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }),
  })
}
