import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { Notification } from '@printos/shared-types'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Bell, CheckCheck } from 'lucide-react-native'
import { format } from 'date-fns'

const TYPE_BG: Record<string, string> = {
  job: 'bg-blue-50',
  quote: 'bg-purple-50',
  inventory: 'bg-orange-50',
  payment: 'bg-green-50',
  system: 'bg-gray-50',
}

export default function NotificationsScreen() {
  const qc = useQueryClient()

  const { data: notifications = [], isLoading, refetch, isRefetching } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: () => apiFetch('/notifications'),
  })

  const markRead = useMutation({
    mutationFn: (id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const unread = notifications.filter((n) => !n.read).length

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-xl font-bold text-gray-900">Notifications</Text>
          {unread > 0 && <Text className="text-sm text-indigo-600 mt-0.5">{unread} unread</Text>}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center"><ActivityIndicator color="#4f46e5" /></View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 0 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4f46e5" />}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListEmptyComponent={
            <View className="items-center py-16">
              <Bell size={40} color="#d1d5db" />
              <Text className="text-gray-400 text-sm mt-3">No notifications yet</Text>
            </View>
          }
          renderItem={({ item: notif }) => (
            <TouchableOpacity
              onPress={() => !notif.read && markRead.mutate(notif.id)}
              className={`rounded-2xl p-4 border border-gray-100 shadow-sm ${TYPE_BG[notif.type] ?? 'bg-white'} ${!notif.read ? 'border-l-4 border-l-indigo-500' : ''}`}
            >
              <View className="flex-row items-start justify-between">
                <Text className="font-semibold text-gray-900 text-sm flex-1 mr-2">{notif.title}</Text>
                {!notif.read && <View className="w-2 h-2 rounded-full bg-indigo-500 mt-1" />}
              </View>
              <Text className="text-sm text-gray-600 mt-1">{notif.body}</Text>
              <Text className="text-xs text-gray-400 mt-2">{format(new Date(notif.created_at), 'MMM d, HH:mm')}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  )
}
