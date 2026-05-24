import OpenAI from 'openai'
import { FILE_VALIDATION_PROMPT } from './prompts/file-validation-prompt'
import type { FileCheckResult } from '@printos/shared-types'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function validateFileWithAI(imageUrl: string): Promise<FileCheckResult> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0,
    messages: [
      { role: 'system', content: FILE_VALIDATION_PROMPT },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Please validate this print file:' },
          { type: 'image_url', image_url: { url: imageUrl, detail: 'high' } },
        ],
      },
    ],
  })

  const raw = completion.choices[0].message.content ?? '{}'
  const parsed = JSON.parse(raw)

  return {
    resolution_ok: parsed.resolution_ok ?? true,
    color_profile_ok: parsed.color_profile_ok ?? true,
    bleed_ok: parsed.bleed_ok ?? true,
    dimensions_ok: parsed.dimensions_ok ?? true,
    fonts_ok: parsed.fonts_ok ?? true,
    warnings: parsed.warnings ?? [],
    errors: parsed.errors ?? [],
  }
}
