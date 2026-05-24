'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { StatCard } from '@/components/ui/StatCard'
import { formatGHS } from '@/lib/utils'
import type { DashboardStats } from '@ranateckos/shared-types'
import { Briefcase, FileText, AlertTriangle, TrendingUp, CheckCircle, Clock, Package, DollarSign } from 'lucide-react'

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: () => apiFetch('/dashboard/stats'),
    refetchInterval: 30000,
  })

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back. Here is your print shop overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard title="Active Jobs" value={stats?.active_jobs ?? 0} icon={<Briefcase className="w-5 h-5" />} color="bg-blue-50 text-blue-600" />
        <StatCard title="Pending Quotes" value={stats?.pending_quotes ?? 0} icon={<FileText className="w-5 h-5" />} color="bg-purple-50 text-purple-600" />
        <StatCard title="Overdue Jobs" value={stats?.overdue_jobs ?? 0} icon={<AlertTriangle className="w-5 h-5" />} color="bg-red-50 text-red-600" />
        <StatCard title="Completed Today" value={stats?.completed_today ?? 0} icon={<CheckCircle className="w-5 h-5" />} color="bg-green-50 text-green-600" />
        <StatCard title="Revenue Today" value={formatGHS(stats?.revenue_today ?? 0)} icon={<DollarSign className="w-5 h-5" />} color="bg-yellow-50 text-yellow-600" />
        <StatCard title="Revenue This Month" value={formatGHS(stats?.revenue_month ?? 0)} icon={<TrendingUp className="w-5 h-5" />} color="bg-indigo-50 text-indigo-600" />
        <StatCard title="Total Jobs" value={stats?.total_jobs ?? 0} icon={<Clock className="w-5 h-5" />} color="bg-gray-100 text-gray-600" />
        <StatCard title="Low Stock Items" value={stats?.low_stock_count ?? 0} icon={<Package className="w-5 h-5" />} color="bg-orange-50 text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'New Quote (AI)', href: '/quotes/new', color: 'bg-indigo-600 text-white hover:bg-indigo-700' },
              { label: 'Create Job', href: '/jobs?new=1', color: 'bg-green-600 text-white hover:bg-green-700' },
              { label: 'Add Customer', href: '/customers?new=1', color: 'bg-blue-600 text-white hover:bg-blue-700' },
              { label: 'View Production', href: '/production', color: 'bg-orange-500 text-white hover:bg-orange-600' },
            ].map((a) => (
              <a key={a.href} href={a.href} className={`${a.color} rounded-lg px-4 py-3 text-sm font-medium text-center transition-colors`}>
                {a.label}
              </a>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Job Pipeline</h2>
          <div className="space-y-3">
            {['inquiry', 'design', 'approval', 'printing', 'finishing', 'delivery'].map((stage) => (
              <div key={stage} className="flex items-center justify-between">
                <span className="text-sm capitalize text-gray-600">{stage}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${Math.random() * 80 + 10}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
