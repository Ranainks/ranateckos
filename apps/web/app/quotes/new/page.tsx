'use client'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { formatGHS } from '@/lib/utils'
import type { Customer, Quote } from '@printos/shared-types'
import { toast } from 'sonner'
import { Sparkles, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function NewQuotePage() {
  const router = useRouter()
  const qc = useQueryClient()
  const [description, setDescription] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [result, setResult] = useState<Quote | null>(null)

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ['customers'],
    queryFn: () => apiFetch('/customers'),
  })

  const generate = useMutation({
    mutationFn: () =>
      apiFetch<Quote>('/quotes/ai-generate', {
        method: 'POST',
        body: JSON.stringify({ description, customer_id: customerId, customer_name: customers.find((c) => c.id === customerId)?.full_name }),
      }),
    onSuccess: (data) => {
      setResult(data)
      qc.invalidateQueries({ queryKey: ['quotes'] })
      toast.success('Quote generated successfully')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-600" /> AI Quote Generator
        </h1>
        <p className="text-gray-500 mt-1">Describe the print job and AI will generate a full quote instantly.</p>
      </div>

      {!result ? (
        <div className="card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Customer</label>
            <select className="input" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select customer...</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name} — {c.phone}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Job Description</label>
            <textarea
              className="input resize-none"
              rows={5}
              placeholder="e.g. 200 branded paper bags with gold foil finish, size 30x20cm..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-1">Be specific: quantity, size, material, finish, deadline</p>
          </div>
          <button
            onClick={() => generate.mutate()}
            disabled={generate.isPending || !description.trim() || !customerId}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
          >
            {generate.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generate.isPending ? 'Generating quote...' : 'Generate with AI'}
          </button>
        </div>
      ) : (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900">Quote {result.reference}</h2>
              <p className="text-xs text-indigo-600 mt-0.5">✦ AI Generated</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{formatGHS(result.total)}</div>
              <div className="text-xs text-gray-400">incl. 15% VAT</div>
            </div>
          </div>
          <table className="w-full text-sm mb-5">
            <thead>
              <tr className="border-b border-gray-200">
                {['Item', 'Qty', 'Unit', 'Total'].map((h) => <th key={h} className="text-left py-2 text-xs text-gray-500 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {result.items.map((item, i) => (
                <tr key={i}>
                  <td className="py-2.5 text-gray-800">
                    <div>{item.description}</div>
                    {item.material && <div className="text-xs text-gray-400">{item.material}{item.dimensions ? ` · ${item.dimensions}` : ''}{item.finishing ? ` · ${item.finishing}` : ''}</div>}
                  </td>
                  <td className="py-2.5 text-gray-600">{item.quantity}</td>
                  <td className="py-2.5 text-gray-600">{formatGHS(item.unit_price)}</td>
                  <td className="py-2.5 font-medium text-gray-900">{formatGHS(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-gray-200 pt-3 space-y-1 text-sm mb-5">
            <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatGHS(result.subtotal)}</span></div>
            <div className="flex justify-between text-gray-500"><span>VAT (15%)</span><span>{formatGHS(result.tax)}</span></div>
            <div className="flex justify-between font-bold text-gray-900 text-base"><span>Total</span><span>{formatGHS(result.total)}</span></div>
          </div>
          {result.notes && <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 mb-5">{result.notes}</p>}
          <div className="flex gap-3">
            <button onClick={() => router.push('/quotes')} className="btn-primary flex-1">View All Quotes</button>
            <button onClick={() => { setResult(null); setDescription('') }} className="btn-secondary flex-1">New Quote</button>
          </div>
        </div>
      )}
    </div>
  )
}
