import OpenAI from 'openai'
import { CHATBOT_SYSTEM_PROMPT } from './prompts/chatbot-system-prompt'
import type { ChatMessage } from '@printos/shared-types'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function chatWithAssistant(
  messages: ChatMessage[],
  context?: string
): Promise<string> {
  const systemContent = context
    ? `${CHATBOT_SYSTEM_PROMPT}\n\nContext:\n${context}`
    : CHATBOT_SYSTEM_PROMPT

  const formatted = messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }))

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.6,
    max_tokens: 300,
    messages: [{ role: 'system', content: systemContent }, ...formatted],
  })

  return completion.choices[0].message.content ?? "I'm sorry, I couldn't process that. Please try again."
}

export async function classifyIntent(message: string): Promise<'quote' | 'status' | 'info' | 'other'> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    messages: [
      {
        role: 'system',
        content: 'Classify the user message intent. Reply with ONLY one word: quote, status, info, or other.',
      },
      { role: 'user', content: message },
    ],
  })

  const intent = (completion.choices[0].message.content ?? 'other').trim().toLowerCase()
  if (['quote', 'status', 'info'].includes(intent)) return intent as 'quote' | 'status' | 'info'
  return 'other'
}
