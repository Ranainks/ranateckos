import { Tabs } from 'expo-router'
import { LayoutDashboard, Briefcase, FileText, Bell } from 'lucide-react-native'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#4f46e5',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e5e7eb',
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="dashboard/index" options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size - 2} /> }} />
      <Tabs.Screen name="jobs/index" options={{ title: 'Jobs', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size - 2} /> }} />
      <Tabs.Screen name="quotes/index" options={{ title: 'Quotes', tabBarIcon: ({ color, size }) => <FileText color={color} size={size - 2} /> }} />
      <Tabs.Screen name="notifications/index" options={{ title: 'Alerts', tabBarIcon: ({ color, size }) => <Bell color={color} size={size - 2} /> }} />
    </Tabs>
  )
}
