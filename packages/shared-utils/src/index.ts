import type { QuoteItem } from '@printos/shared-types'

export function generateReference(prefix: string): string {
  const date = new Date()
  const y = date.getFullYear().toString().slice(2)
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rand = Math.floor(Math.random() * 9000) + 1000
  return `${prefix}-${y}${m}${d}-${rand}`
}

export function formatCurrency(amount: number, currency = 'GHS'): string {
  return new Intl.NumberFormat('en-GH', { style: 'currency', currency }).format(amount)
}

export function calcQuoteTotals(items: QuoteItem[], taxRate = 0.15) {
  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0)
  const tax = parseFloat((subtotal * taxRate).toFixed(2))
  const total = parseFloat((subtotal + tax).toFixed(2))
  return { subtotal, tax, total }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function daysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function isOverdue(deadline: string | undefined): boolean {
  if (!deadline) return false
  return new Date(deadline).getTime() < Date.now()
}

export function paginate<T>(items: T[], page: number, perPage = 20): { data: T[]; total: number; pages: number } {
  const total = items.length
  const pages = Math.ceil(total / perPage)
  const data = items.slice((page - 1) * perPage, page * perPage)
  return { data, total, pages }
}

export function bytesToMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

export const JOB_STAGE_ORDER = [
  'inquiry',
  'design',
  'approval',
  'printing',
  'finishing',
  'packaging',
  'delivery',
  'completed',
] as const

export function nextStage(current: string): string | null {
  const idx = JOB_STAGE_ORDER.indexOf(current as typeof JOB_STAGE_ORDER[number])
  if (idx === -1 || idx >= JOB_STAGE_ORDER.length - 1) return null
  return JOB_STAGE_ORDER[idx + 1]
}
