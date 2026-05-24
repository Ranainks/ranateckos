import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import type { DashboardStats } from '@ranateckos/shared-types'
import { Briefcase, FileText, AlertTriangle, CheckCircle, DollarSign, TrendingUp, Package, Clock } from 'lucide-react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

function StatCard({ title, value, icon, bg }: { title: string; value: string | number; icon: React.ReactNode; bg: string }) {
  return (
    <View className="flex-1 bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
      <View className={`w-9 h-9 rounded-xl items-center justify-center mb-3 ${bg}`}>{icon}</View>
      <Text className="text-2xl font-bold text-gray-900">{value}</Text>
      <Text className="text-xs text-gray-500 mt-0.5">{title}</Text>
    </View>
  )
}

export default function DashboardScreen() {
  const { user, logout } = useAuthStore()
  const router = useRouter()

  const { data: stats, isLoading, refetch, isRefetching } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: () => apiFetch('/dashboard/stats'),
    refetchInterval: 60000,
  })

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4f46e5" />}
      >
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-xl font-bold text-gray-900">RanaTeckOS</Text>
            <Text className="text-sm text-gray-500">Hi, {user?.full_name?.split(' ')[0] ?? 'there'}</Text>
          </View>
          <TouchableOpacity onPress={logout} className="bg-gray-100 rounded-xl px-3 py-2">
            <Text className="text-sm text-gray-600">Logout</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View className="items-center py-16"><ActivityIndicator color="#4f46e5" /></View>
        ) : (
          <>
            <View className="flex-row gap-3 mb-3">
              <StatCard title="Active Jobs" value={stats?.active_jobs ?? 0} icon={<Briefcase size={18} color="#4f46e5" />} bg="bg-indigo-50" />
              <StatCard title="Pending Quotes" value={stats?.pending_quotes ?? 0} icon={<FileText size={18} color="#7c3aed" />} bg="bg-purple-50" />
            </View>
            <View className="flex-row gap-3 mb-3">
              <StatCard title="Overdue" value={stats?.overdue_jobs ?? 0} icon={<AlertTriangle size={18} color="#dc2626" />} bg="bg-red-50" />
              <StatCard title="Done Today" value={stats?.completed_today ?? 0} icon={<CheckCircle size={18} color="#16a34a" />} bg="bg-green-50" />
            </View>
            <View className="flex-row gap-3 mb-6">
              <StatCard title="Rev Today" value={`GHS ${(stats?.revenue_today ?? 0).toFixed(0)}`} icon={<DollarSign size={18} color="#d97706" />} bg="bg-yellow-50" />
              <StatCard title="Low Stock" value={stats?.low_stock_count ?? 0} icon={<Package size={18} color="#ea580c" />} bg="bg-orange-50" />
            </View>

            <Text className="text-sm font-semibold text-gray-700 mb-3">Quick Actions</Text>
            <View className="gap-3">
              {[
                { label: 'Generate AI Quote', color: 'bg-indigo-600', route: '/(tabs)/quotes' },
                { label: 'View All Jobs', color: 'bg-gray-800', route: '/(tabs)/jobs' },
              ].map((a) => (
                <TouchableOpacity key={a.label} onPress={() => router.push(a.route as never)} className={`${a.color} rounded-2xl py-4 items-center`}>
                  <Text className="text-white font-semibold text-sm">{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
