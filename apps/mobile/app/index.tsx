import { Redirect } from 'expo-router'
import { useAuthStore } from '@/stores/auth'

export default function Index() {
  const { token } = useAuthStore()
  return token ? <Redirect href="/(tabs)/dashboard" /> : <Redirect href="/(auth)/login" />
}
