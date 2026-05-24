'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { formatGHS } from '@/lib/utils'
import type { Customer } from '@printos/shared-types'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'

export default function CustomersPage() {
  const [search, setSearch] = useState('')

  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ['customers', search],
    queryFn: () => apiFetch(`/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 mt-1">{customers.length} customers</p>
        </div>
        <button className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Customer</button>
      </div>
      <div className="relative max-w-xs mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input className="input pl-9" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Name', 'Phone', 'Company', 'Orders', 'Total Spent', 'Since'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">{c.full_name}</div><div className="text-xs text-gray-400">{c.email ?? ''}</div></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{c.company ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.total_orders}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatGHS(c.total_spent)}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{format(new Date(c.created_at), 'MMM d, yyyy')}</td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No customers found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
