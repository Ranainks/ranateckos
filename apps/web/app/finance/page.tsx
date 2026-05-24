'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import { StatCard } from '@/components/ui/StatCard'
import { formatGHS } from '@/lib/utils'
import type { Invoice } from '@printos/shared-types'
import { DollarSign, TrendingUp, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'

export default function FinancePage() {
  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ['invoices'],
    queryFn: () => apiFetch('/finance/invoices'),
  })

  const { data: summary } = useQuery<{ revenue_today: number; revenue_month: number; outstanding: number }>({
    queryKey: ['finance-summary'],
    queryFn: () => apiFetch('/finance/summary'),
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Finance</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <StatCard title="Revenue Today" value={formatGHS(summary?.revenue_today ?? 0)} icon={<DollarSign className="w-5 h-5" />} color="bg-green-50 text-green-600" />
        <StatCard title="Revenue This Month" value={formatGHS(summary?.revenue_month ?? 0)} icon={<TrendingUp className="w-5 h-5" />} color="bg-indigo-50 text-indigo-600" />
        <StatCard title="Outstanding" value={formatGHS(summary?.outstanding ?? 0)} icon={<AlertCircle className="w-5 h-5" />} color="bg-red-50 text-red-600" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200">
            <h2 className="text-sm font-semibold text-gray-700">Invoices</h2>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Reference', 'Customer', 'Total', 'Paid', 'Status', 'Due Date'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{inv.reference}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{inv.customer?.full_name ?? '—'}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatGHS(inv.total)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatGHS(inv.amount_paid)}</td>
                  <td className="px-4 py-3"><Badge label={inv.status} variant="status" /></td>
                  <td className="px-4 py-3 text-sm text-gray-400">{format(new Date(inv.due_date), 'MMM d, yyyy')}</td>
                </tr>
              ))}
              {invoices.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No invoices yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
