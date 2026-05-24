import OpenAI from 'openai'
import { PRODUCTION_OPTIMIZER_PROMPT } from './prompts/production-optimizer-prompt'
import type { Job } from '@printos/shared-types'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

interface Batch {
  machine_id: string
  machine_name: string
  jobs: string[]
  reason: string
  estimated_hours: number
  material_saved: string
}

interface OptimizationResult {
  batches: Batch[]
  insights: string[]
  warnings: string[]
}

export async function optimizeProduction(jobs: Job[]): Promise<OptimizationResult> {
  const jobSummary = jobs.map((j) => ({
    id: j.id,
    title: j.title,
    stage: j.stage,
    machine_id: j.machine_id,
    deadline: j.deadline,
    priority: j.priority,
  }))

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.2,
    messages: [
      { role: 'system', content: PRODUCTION_OPTIMIZER_PROMPT },
      { role: 'user', content: JSON.stringify(jobSummary) },
    ],
  })

  const raw = completion.choices[0].message.content ?? '{}'
  const parsed = JSON.parse(raw)

  return {
    batches: parsed.batches ?? [],
    insights: parsed.insights ?? [],
    warnings: parsed.warnings ?? [],
  }
}
