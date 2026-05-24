'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { User } from '@printos/shared-types'
import { Plus } from 'lucide-react'

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  designer: 'bg-blue-100 text-blue-700',
  operator: 'bg-yellow-100 text-yellow-700',
  cashier: 'bg-green-100 text-green-700',
  delivery: 'bg-teal-100 text-teal-700',
}

export default function StaffPage() {
  const { data: staff = [], isLoading } = useQuery<User[]>({
    queryKey: ['staff'],
    queryFn: () => apiFetch('/staff'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-gray-500 mt-1">{staff.length} members</p>
        </div>
        <button className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Staff</button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((s) => (
            <div key={s.id} className="card p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm shrink-0">
                {s.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">{s.full_name}</div>
                <div className="text-xs text-gray-400 truncate mt-0.5">{s.email}</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`badge ${ROLE_COLORS[s.role] ?? 'bg-gray-100 text-gray-600'}`}>{s.role}</span>
                  <span className={`badge ${s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{s.is_active ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
            </div>
          ))}
          {staff.length === 0 && <div className="col-span-3 py-20 text-center text-gray-400 text-sm">No staff members yet</div>}
        </div>
      )}
    </div>
  )
}
