import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { Customer, Quote } from '@printos/shared-types'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Sparkles } from 'lucide-react-native'

export default function QuotesScreen() {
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
        body: JSON.stringify({
          description,
          customer_id: customerId,
          customer_name: customers.find((c) => c.id === customerId)?.full_name,
        }),
      }),
    onSuccess: (data) => setResult(data),
  })

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <Text className="text-xl font-bold text-gray-900 mb-1">AI Quote</Text>
          <Text className="text-sm text-gray-500 mb-6">Describe the job, get a quote instantly.</Text>

          {!result ? (
            <View className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Customer</Text>
                <View className="border border-gray-300 rounded-xl overflow-hidden">
                  {customers.length === 0 ? (
                    <Text className="px-4 py-3 text-sm text-gray-400">No customers found</Text>
                  ) : (
                    customers.map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => setCustomerId(c.id)}
                        className={`px-4 py-3 border-b border-gray-100 ${customerId === c.id ? 'bg-indigo-50' : ''}`}
                      >
                        <Text className={`text-sm ${customerId === c.id ? 'text-indigo-700 font-semibold' : 'text-gray-700'}`}>
                          {c.full_name}
                        </Text>
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Job Description</Text>
                <TextInput
                  className="border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 min-h-[100px]"
                  multiline
                  textAlignVertical="top"
                  placeholder="e.g. 500 flyers, A5, full colour, gloss lamination..."
                  value={description}
                  onChangeText={setDescription}
                />
              </View>

              <TouchableOpacity
                onPress={() => generate.mutate()}
                disabled={generate.isPending || !description.trim() || !customerId}
                className="bg-indigo-600 rounded-xl py-4 flex-row items-center justify-center gap-2"
                style={{ opacity: generate.isPending || !description.trim() || !customerId ? 0.6 : 1 }}
              >
                {generate.isPending
                  ? <ActivityIndicator color="white" />
                  : <Sparkles size={18} color="white" />
                }
                <Text className="text-white font-semibold ml-2">
                  {generate.isPending ? 'Generating...' : 'Generate with AI'}
                </Text>
              </TouchableOpacity>

              {generate.isError && (
                <Text className="text-red-500 text-xs text-center">{(generate.error as Error).message}</Text>
              )}
            </View>
          ) : (
            <View className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <View className="flex-row items-start justify-between mb-4">
                <View>
                  <Text className="font-bold text-gray-900">{result.reference}</Text>
                  <Text className="text-xs text-indigo-600 mt-0.5">✦ AI Generated</Text>
                </View>
                <View className="items-end">
                  <Text className="text-xl font-bold text-gray-900">GHS {result.total.toFixed(2)}</Text>
                  <Text className="text-xs text-gray-400">incl. VAT</Text>
                </View>
              </View>

              {result.items.map((item, i) => (
                <View key={i} className="py-3 border-b border-gray-100">
                  <Text className="text-sm font-medium text-gray-800">{item.description}</Text>
                  {item.material && <Text className="text-xs text-gray-400 mt-0.5">{item.material}{item.dimensions ? ` · ${item.dimensions}` : ''}</Text>}
                  <View className="flex-row justify-between mt-1.5">
                    <Text className="text-xs text-gray-500">x{item.quantity} @ GHS {item.unit_price.toFixed(2)}</Text>
                    <Text className="text-sm font-semibold text-gray-900">GHS {item.subtotal.toFixed(2)}</Text>
                  </View>
                </View>
              ))}

              <View className="pt-3 space-y-1">
                <View className="flex-row justify-between"><Text className="text-sm text-gray-500">Subtotal</Text><Text className="text-sm text-gray-700">GHS {result.subtotal.toFixed(2)}</Text></View>
                <View className="flex-row justify-between"><Text className="text-sm text-gray-500">VAT 15%</Text><Text className="text-sm text-gray-700">GHS {result.tax.toFixed(2)}</Text></View>
                <View className="flex-row justify-between mt-2"><Text className="text-base font-bold text-gray-900">Total</Text><Text className="text-base font-bold text-gray-900">GHS {result.total.toFixed(2)}</Text></View>
              </View>

              {result.notes && (
                <View className="bg-gray-50 rounded-xl p-3 mt-4">
                  <Text className="text-xs text-gray-500">{result.notes}</Text>
                </View>
              )}

              <TouchableOpacity
                onPress={() => { setResult(null); setDescription('') }}
                className="bg-gray-100 rounded-xl py-3.5 items-center mt-5"
              >
                <Text className="text-gray-700 font-semibold text-sm">New Quote</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
