'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { apiFetch, setToken } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Printer, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const login = useMutation({
    mutationFn: () => apiFetch<{ token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    onSuccess: (data) => {
      setToken(data.token)
      router.push('/dashboard')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Printer className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">RanaTeckOS</h1>
          <p className="text-gray-500 mt-1 text-sm">Sign in to your print shop</p>
        </div>
        <div className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@printshop.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={(e) => e.key === 'Enter' && login.mutate()} />
          </div>
          <button onClick={() => login.mutate()} disabled={login.isPending || !email || !password} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
            {login.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {login.isPending ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-6">RanaTeckOS — AI Print Operations System</p>
      </div>
    </div>
  )
}
