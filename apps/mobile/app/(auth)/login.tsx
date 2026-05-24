import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { useRouter } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'

export default function LoginScreen() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const login = useMutation({
    mutationFn: () => apiFetch<{ token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    onSuccess: (data) => {
      setAuth(data.token)
      router.replace('/(tabs)/dashboard')
    },
  })

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1 bg-gray-50">
      <View className="flex-1 justify-center px-6">
        <View className="items-center mb-10">
          <View className="w-16 h-16 bg-indigo-600 rounded-2xl items-center justify-center mb-4">
            <Text className="text-white text-2xl font-bold">P</Text>
          </View>
          <Text className="text-2xl font-bold text-gray-900">RanaTeckOS</Text>
          <Text className="text-gray-500 mt-1 text-sm">Sign in to your print shop</Text>
        </View>

        <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 space-y-4">
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-1.5">Email</Text>
            <TextInput
              className="border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900"
              placeholder="you@printshop.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-1.5">Password</Text>
            <TextInput
              className="border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
          <TouchableOpacity
            onPress={() => login.mutate()}
            disabled={login.isPending || !email || !password}
            className="bg-indigo-600 rounded-xl py-3.5 items-center mt-2"
            style={{ opacity: login.isPending || !email || !password ? 0.6 : 1 }}
          >
            {login.isPending
              ? <ActivityIndicator color="white" />
              : <Text className="text-white font-semibold text-sm">Sign In</Text>
            }
          </TouchableOpacity>
          {login.isError && (
            <Text className="text-red-500 text-xs text-center">{(login.error as Error).message}</Text>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
