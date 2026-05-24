'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import { formatGHS } from '@/lib/utils'
import type { Quote } from '@printos/shared-types'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { format } from 'date-fns'

export default function QuotesPage() {
  const { data: quotes = [], isLoading } = useQuery<Quote[]>({
    queryKey: ['quotes'],
    queryFn: () => apiFetch('/quotes'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotes</h1>
          <p className="text-gray-500 mt-1">{quotes.length} total</p>
        </div>
        <Link href="/quotes/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> AI Quote
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Reference', 'Customer', 'Total', 'Status', 'AI', 'Created', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{q.reference}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{q.customer?.full_name ?? '—'}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatGHS(q.total)}</td>
                  <td className="px-4 py-3"><Badge label={q.status} variant="status" /></td>
                  <td className="px-4 py-3 text-sm text-gray-500">{q.ai_generated ? '✦ AI' : 'Manual'}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{format(new Date(q.created_at), 'MMM d')}</td>
                  <td className="px-4 py-3 text-sm text-indigo-600 hover:underline cursor-pointer">View</td>
                </tr>
              ))}
              {quotes.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">No quotes yet. Create your first AI quote.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
