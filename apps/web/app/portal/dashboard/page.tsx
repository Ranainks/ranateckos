'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import type { Job, Quote, Invoice } from '@printos/shared-types'
import { formatGHS } from '@/lib/utils'
import { format } from 'date-fns'
import { Package, FileText, DollarSign } from 'lucide-react'

export default function PortalDashboardPage() {
  const { data: jobs = [] } = useQuery<Job[]>({ queryKey: ['portal-jobs'], queryFn: () => apiFetch('/jobs') })
  const { data: quotes = [] } = useQuery<Quote[]>({ queryKey: ['portal-quotes'], queryFn: () => apiFetch('/quotes') })
  const { data: invoices = [] } = useQuery<Invoice[]>({ queryKey: ['portal-invoices'], queryFn: () => apiFetch('/finance/invoices') })

  const activeJobs = jobs.filter((j) => !['completed', 'cancelled'].includes(j.stage))

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center"><Package className="w-5 h-5 text-indigo-600" /></div>
          <div><div className="text-2xl font-bold text-gray-900">{activeJobs.length}</div><div className="text-sm text-gray-500">Active Jobs</div></div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center"><FileText className="w-5 h-5 text-purple-600" /></div>
          <div><div className="text-2xl font-bold text-gray-900">{quotes.length}</div><div className="text-sm text-gray-500">Quotes</div></div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center"><DollarSign className="w-5 h-5 text-red-500" /></div>
          <div><div className="text-2xl font-bold text-gray-900">{invoices.filter((i) => i.status !== 'paid').length}</div><div className="text-sm text-gray-500">Unpaid Invoices</div></div>
        </div>
      </div>

      <div className="card overflow-hidden mb-6">
        <div className="px-4 py-3 border-b border-gray-200 font-semibold text-sm text-gray-700">Active Jobs</div>
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{['Job', 'Stage', 'Deadline'].map((h) => <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {activeJobs.map((j) => (
              <tr key={j.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{j.title}</td>
                <td className="px-4 py-3"><Badge label={j.stage} variant="stage" /></td>
                <td className="px-4 py-3 text-sm text-gray-400">{j.deadline ? format(new Date(j.deadline), 'MMM d') : '—'}</td>
              </tr>
            ))}
            {activeJobs.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-400 text-sm">No active jobs</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 font-semibold text-sm text-gray-700">Recent Invoices</div>
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{['Reference', 'Total', 'Status', 'Due'].map((h) => <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invoices.slice(0, 5).map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-500">{inv.reference}</td>
                <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatGHS(inv.total)}</td>
                <td className="px-4 py-3"><Badge label={inv.status} variant="status" /></td>
                <td className="px-4 py-3 text-sm text-gray-400">{format(new Date(inv.due_date), 'MMM d')}</td>
              </tr>
            ))}
            {invoices.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">No invoices</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
