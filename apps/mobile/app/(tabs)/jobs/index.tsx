import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, TextInput } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { Job } from '@printos/shared-types'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Search } from 'lucide-react-native'
import { useState } from 'react'
import { format } from 'date-fns'

const STAGE_COLORS: Record<string, string> = {
  inquiry: 'bg-gray-100',
  design: 'bg-blue-100',
  approval: 'bg-purple-100',
  printing: 'bg-yellow-100',
  finishing: 'bg-orange-100',
  packaging: 'bg-teal-100',
  delivery: 'bg-indigo-100',
  completed: 'bg-green-100',
  cancelled: 'bg-red-100',
}

const STAGE_TEXT: Record<string, string> = {
  inquiry: 'text-gray-700',
  design: 'text-blue-700',
  approval: 'text-purple-700',
  printing: 'text-yellow-700',
  finishing: 'text-orange-700',
  packaging: 'text-teal-700',
  delivery: 'text-indigo-700',
  completed: 'text-green-700',
  cancelled: 'text-red-700',
}

export default function JobsScreen() {
  const [search, setSearch] = useState('')

  const { data: jobs = [], isLoading, refetch, isRefetching } = useQuery<Job[]>({
    queryKey: ['jobs'],
    queryFn: () => apiFetch('/jobs'),
  })

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.reference.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-3">
        <Text className="text-xl font-bold text-gray-900 mb-4">Jobs</Text>
        <View className="flex-row items-center bg-white border border-gray-200 rounded-xl px-3 py-2.5 gap-2">
          <Search size={16} color="#9ca3af" />
          <TextInput
            className="flex-1 text-sm text-gray-900"
            placeholder="Search jobs..."
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center"><ActivityIndicator color="#4f46e5" /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 0 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4f46e5" />}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListEmptyComponent={<View className="items-center py-16"><Text className="text-gray-400 text-sm">No jobs found</Text></View>}
          renderItem={({ item: job }) => (
            <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1 mr-3">
                  <Text className="font-semibold text-gray-900 text-sm">{job.title}</Text>
                  <Text className="text-xs text-gray-400 mt-0.5 font-mono">{job.reference}</Text>
                </View>
                <View className={`px-2.5 py-1 rounded-full ${STAGE_COLORS[job.stage] ?? 'bg-gray-100'}`}>
                  <Text className={`text-xs font-semibold capitalize ${STAGE_TEXT[job.stage] ?? 'text-gray-700'}`}>{job.stage}</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-gray-500">{job.customer?.full_name ?? '—'}</Text>
                <Text className="text-xs text-gray-400">{job.deadline ? format(new Date(job.deadline), 'MMM d') : 'No deadline'}</Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  )
}
