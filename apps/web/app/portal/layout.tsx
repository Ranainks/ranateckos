import { Sidebar } from '@/components/Sidebar'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-indigo-700 text-white px-6 py-4 flex items-center gap-3">
        <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
          <span className="text-sm font-bold">P</span>
        </div>
        <span className="font-semibold">PrintOS Customer Portal</span>
      </div>
      <div className="max-w-4xl mx-auto p-8">{children}</div>
    </div>
  )
}
