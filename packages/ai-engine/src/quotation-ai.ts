import OpenAI from 'openai'
import { QUOTATION_SYSTEM_PROMPT } from './prompts/quotation-system-prompt'
import type { QuotationRequest, QuotationResult, QuoteItem } from '@printos/shared-types'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function generateQuotation(req: QuotationRequest): Promise<QuotationResult> {
  const userMessage = `
Customer: ${req.customer_name ?? 'Unknown'}
Request: ${req.description}
`.trim()

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.3,
    messages: [
      { role: 'system', content: QUOTATION_SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ],
  })

  const raw = completion.choices[0].message.content ?? '{}'
  const parsed = JSON.parse(raw)

  const items: QuoteItem[] = (parsed.items ?? []).map((item: Partial<QuoteItem>, i: number) => ({
    id: `temp-${i}`,
    quote_id: '',
    description: item.description ?? '',
    quantity: item.quantity ?? 1,
    unit_price: item.unit_price ?? 0,
    subtotal: item.subtotal ?? 0,
    material: item.material,
    dimensions: item.dimensions,
    finishing: item.finishing,
  }))

  const subtotal = items.reduce((s, i) => s + i.subtotal, 0)
  const tax = parseFloat((subtotal * 0.15).toFixed(2))
  const total = parseFloat((subtotal + tax).toFixed(2))

  return {
    items,
    subtotal,
    tax,
    total,
    turnaround_days: parsed.turnaround_days ?? 3,
    notes: parsed.notes ?? '',
    raw_ai_response: raw,
  }
}
