'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import type { Job } from '@printos/shared-types'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { useParams } from 'next/navigation'
import { ChevronRight, Upload } from 'lucide-react'
import { useRef } from 'react'

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const { data: job, isLoading } = useQuery<Job>({
    queryKey: ['job', id],
    queryFn: () => apiFetch(`/jobs/${id}`),
  })

  const advance = useMutation({
    mutationFn: () => apiFetch(`/jobs/${id}/advance`, { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: (data: { new_stage: string }) => {
      toast.success(`Job advanced to ${data.new_stage}`)
      qc.invalidateQueries({ queryKey: ['job', id] })
    },
    onError: (e: Error) => toast.error(e.message),
  })

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    const token = localStorage.getItem('printos_token')
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/files/upload/${id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    })
    if (res.ok) {
      toast.success('File uploaded. Validation running...')
      qc.invalidateQueries({ queryKey: ['job', id] })
    } else {
      toast.error('Upload failed')
    }
  }

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>
  if (!job) return <div className="text-center py-20 text-gray-400">Job not found</div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="text-sm text-gray-400 mb-1 font-mono">{job.reference}</div>
          <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <Badge label={job.stage} variant="stage" />
            <Badge label={job.priority} variant="priority" />
          </div>
        </div>
        <button
          onClick={() => advance.mutate()}
          disabled={advance.isPending || job.stage === 'completed'}
          className="btn-primary flex items-center gap-2"
        >
          <ChevronRight className="w-4 h-4" />
          Advance Stage
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">Customer</dt><dd className="font-medium">{job.customer?.full_name ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Phone</dt><dd>{job.customer?.phone ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Deadline</dt><dd>{job.deadline ? format(new Date(job.deadline), 'MMM d, yyyy') : '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Created</dt><dd>{format(new Date(job.created_at), 'MMM d, yyyy')}</dd></div>
          </dl>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Stage History</h2>
          <div className="space-y-2">
            {(job.stages ?? []).map((s) => (
              <div key={s.id} className="flex items-center gap-2 text-sm">
                <div className={`w-2 h-2 rounded-full ${s.completed_at ? 'bg-green-500' : 'bg-indigo-500'}`} />
                <span className="capitalize text-gray-700">{s.stage}</span>
                <span className="text-gray-400 ml-auto">{format(new Date(s.started_at), 'MMM d HH:mm')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">Files</h2>
          <button onClick={() => fileRef.current?.click()} className="btn-secondary flex items-center gap-2 text-xs">
            <Upload className="w-3 h-3" /> Upload File
          </button>
          <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
        </div>
        <div className="space-y-2">
          {(job.files ?? []).map((f) => (
            <div key={f.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm font-medium text-gray-900">{f.name}</div>
                <div className="text-xs text-gray-400">v{f.version} · {format(new Date(f.created_at), 'MMM d HH:mm')}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge label={f.check_status} variant="status" />
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-xs">Download</a>
              </div>
            </div>
          ))}
          {(job.files ?? []).length === 0 && <p className="text-sm text-gray-400 text-center py-4">No files uploaded yet</p>}
        </div>
      </div>
    </div>
  )
}
