import { create } from 'zustand'
import { setToken as storeToken, clearToken } from '@/lib/api'

interface AuthState {
  token: string | null
  user: { id: string; org_id: string; role: string; full_name: string; email: string } | null
  setAuth: (token: string) => void
  logout: () => void
}

function decodeToken(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  setAuth: (token) => {
    storeToken(token)
    set({ token, user: decodeToken(token) })
  },
  logout: () => {
    clearToken()
    set({ token: null, user: null })
  },
}))
