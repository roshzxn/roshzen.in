import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

export default function ProtectedRoute({ children, onRedirectToLogin }) {
  const { user, isAdmin, loading } = useAuth()

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      onRedirectToLogin?.()
    }
  }, [loading, user, isAdmin, onRedirectToLogin])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#050508] text-white">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin mb-3" />
        <span className="font-mono text-xs text-slate-400">Verifying Admin Session...</span>
      </div>
    )
  }

  if (!user || !isAdmin) {
    return null
  }

  return children
}
