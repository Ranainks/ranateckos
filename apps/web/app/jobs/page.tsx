'use client'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import type { Job } from '@printos/shared-types'
import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'

const STAGES = ['all', 'inquiry', 'design', 'approval', 'printing', 'finishing', 'packaging', 'delivery', 'completed']

export default function JobsPage() {
  const [stage, setStage] = useState('all')
  const [search, setSearch] = useState('')

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ['jobs', stage],
    queryFn: () => apiFetch(`/jobs${stage !== 'all' ? `?stage=${stage}` : ''}`),
  })

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.reference.toLowerCase().includes(search.toLowerCase()) ||
    j.customer?.full_name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-gray-500 mt-1">{filtered.length} jobs</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Job
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-9" placeholder="Search jobs..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1 flex-wrap">
          {STAGES.map((s) => (
            <button key={s} onClick={() => setStage(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${stage === s ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Reference', 'Title', 'Customer', 'Stage', 'Priority', 'Deadline', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{job.reference}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{job.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{job.customer?.full_name ?? '—'}</td>
                  <td className="px-4 py-3"><Badge label={job.stage} variant="stage" /></td>
                  <td className="px-4 py-3"><Badge label={job.priority} variant="priority" /></td>
                  <td className="px-4 py-3 text-sm text-gray-500">{job.deadline ? format(new Date(job.deadline), 'MMM d') : '—'}</td>
                  <td className="px-4 py-3">
                    <Link href={`/jobs/${job.id}`} className="text-indigo-600 hover:underline text-sm">View</Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">No jobs found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
