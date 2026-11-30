import { ShieldCheck } from 'lucide-react'
import { useSuperadmin } from '@/context/SuperadminContext'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'

function Loader() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50">
      <div className="flex items-center gap-3 text-sm font-medium text-ink-500">
        <ShieldCheck className="animate-pulse text-brand-600" size={22} />
        Starting superadmin console...
      </div>
    </div>
  )
}

export default function App() {
  const { ready, isAuthenticated } = useSuperadmin()
  if (!ready) return <Loader />
  return isAuthenticated ? <DashboardPage /> : <LoginPage />
}
