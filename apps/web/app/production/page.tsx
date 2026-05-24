'use client'
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { Job } from '@ranateckos/shared-types'
import { Cpu, Loader2, Lightbulb, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'

interface OptResult {
  batches: { machine_id: string; machine_name: string; jobs: string[]; reason: string; estimated_hours: number; material_saved: string }[]
  insights: string[]
  warnings: string[]
}

export default function ProductionPage() {
  const [result, setResult] = useState<OptResult | null>(null)

  const { data: jobs = [] } = useQuery<Job[]>({
    queryKey: ['jobs-active'],
    queryFn: () => apiFetch('/jobs?stage=printing'),
  })

  const optimize = useMutation({
    mutationFn: () => apiFetch<OptResult>('/production/optimize', { method: 'POST', body: JSON.stringify({ jobs }) }),
    onSuccess: (data) => { setResult(data); toast.success('Optimization complete') },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Cpu className="w-6 h-6 text-indigo-600" /> Production AI</h1>
          <p className="text-gray-500 mt-1">Optimize your print queue with AI batching and scheduling.</p>
        </div>
        <button onClick={() => optimize.mutate()} disabled={optimize.isPending || jobs.length === 0} className="btn-primary flex items-center gap-2">
          {optimize.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
          {optimize.isPending ? 'Optimizing...' : 'Run AI Optimizer'}
        </button>
      </div>

      <div className="card p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Active Jobs in Queue ({jobs.length})</h2>
        {jobs.length === 0 ? (
          <p className="text-sm text-gray-400">No jobs currently in printing stage.</p>
        ) : (
          <div className="space-y-2">
            {jobs.map((j) => (
              <div key={j.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                <span className="font-medium text-gray-800">{j.title}</span>
                <span className="text-gray-400 capitalize">{j.priority} priority</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-5">
          {result.insights.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Lightbulb className="w-4 h-4 text-yellow-500" /> AI Insights</h2>
              <ul className="space-y-2">
                {result.insights.map((ins, i) => <li key={i} className="text-sm text-gray-700 flex gap-2"><span className="text-yellow-500">•</span>{ins}</li>)}
              </ul>
            </div>
          )}
          {result.warnings.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <ul className="space-y-1">{result.warnings.map((w, i) => <li key={i} className="text-sm text-orange-700">{w}</li>)}</ul>
            </div>
          )}
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Optimized Batches</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.batches.map((b, i) => (
                <div key={i} className="card p-5">
                  <div className="font-semibold text-gray-900 mb-1">{b.machine_name}</div>
                  <p className="text-xs text-gray-500 mb-3">{b.reason}</p>
                  <div className="space-y-1 mb-3">{b.jobs.map((jid) => <div key={jid} className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">{jid}</div>)}</div>
                  <div className="flex gap-4 text-xs text-gray-500">
                    <span>~{b.estimated_hours}h</span>
                    {b.material_saved && <span className="text-green-600">Saves: {b.material_saved}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
