import * as SecureStore from 'expo-secure-store'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = await SecureStore.getItemAsync('ranateckos_token')
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error ?? `HTTP ${res.status}`)
  }
  return res.json()
}

export async function setToken(token: string) {
  await SecureStore.setItemAsync('ranateckos_token', token)
}

export async function clearToken() {
  await SecureStore.deleteItemAsync('ranateckos_token')
}

export async function getStoredToken(): Promise<string | null> {
  return SecureStore.getItemAsync('ranateckos_token')
}
