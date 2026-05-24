'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { InventoryItem } from '@printos/shared-types'
import { Plus, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function InventoryPage() {
  const { data: items = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ['inventory'],
    queryFn: () => apiFetch('/inventory'),
  })

  const lowStock = items.filter((i) => i.quantity <= i.reorder_level)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 mt-1">{items.length} items · <span className="text-orange-600 font-medium">{lowStock.length} low stock</span></p>
        </div>
        <button className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Item</button>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-orange-800">Low Stock Alert</p>
            <p className="text-sm text-orange-700 mt-0.5">{lowStock.map((i) => i.name).join(', ')} are running low.</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Name', 'Category', 'Quantity', 'Reorder At', 'Unit Cost', 'Supplier', 'Status'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => {
                const isLow = item.quantity <= item.reorder_level
                return (
                  <tr key={item.id} className={cn('hover:bg-gray-50 transition-colors', isLow ? 'bg-orange-50/30' : '')}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 capitalize">{item.category}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{item.quantity} {item.unit}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{item.reorder_level} {item.unit}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">GHS {item.unit_cost.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{item.supplier ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={cn('badge', isLow ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700')}>
                        {isLow ? 'Low Stock' : 'OK'}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {items.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">No inventory items yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
