'use client'
import { cn, STAGE_COLORS, PRIORITY_COLORS } from '@/lib/utils'

interface BadgeProps {
  label: string
  variant?: 'stage' | 'priority' | 'status'
  className?: string
}

export function Badge({ label, variant, className }: BadgeProps) {
  let color = 'bg-gray-100 text-gray-700'
  if (variant === 'stage') color = STAGE_COLORS[label] ?? color
  if (variant === 'priority') color = PRIORITY_COLORS[label] ?? color
  if (variant === 'status') {
    const statusMap: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-700',
      sent: 'bg-blue-100 text-blue-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      paid: 'bg-green-100 text-green-700',
      unpaid: 'bg-red-100 text-red-700',
      partial: 'bg-yellow-100 text-yellow-700',
      overdue: 'bg-red-100 text-red-700',
    }
    color = statusMap[label] ?? color
  }
  return (
    <span className={cn('badge', color, className)}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  )
}
