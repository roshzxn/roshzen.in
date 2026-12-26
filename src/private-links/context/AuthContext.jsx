import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { verifyAdminSession } from '../lib/supabaseService'

const AuthContext = createContext({
  user: null,
  session: null,
  isAdmin: false,
  loading: false,
  login: async () => {
    throw new Error('AuthProvider not initialized.')
  },
  logout: async () => {},
})

function clearLegacyAdminSession() {
  try {
    localStorage.removeItem('roshzen_admin_session')
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(() => Boolean(isSupabaseConfigured && supabase))
  const isLoggingInRef = useRef(false)
  const activeUserIdRef = useRef(null)
  const authSeqRef = useRef(0)

  useEffect(() => {
    clearLegacyAdminSession()

    if (!isSupabaseConfigured || !supabase) {
      setUser(null)
      setSession(null)
      setIsAdmin(false)
      setLoading(false)
      return
    }

    let isMounted = true

    const syncVerifiedSession = async (candidateSession) => {
      const seq = ++authSeqRef.current
      clearLegacyAdminSession()

      if (!candidateSession?.user?.id) {
        if (!isMounted || seq !== authSeqRef.current) return
        activeUserIdRef.current = null
        setSession(null)
        setUser(null)
        setIsAdmin(false)
        setLoading(false)
        return
      }

      const verification = await verifyAdminSession(candidateSession.user.id)
      if (!isMounted || seq !== authSeqRef.current) return

      if (verification.isAdmin && verification.user) {
        activeUserIdRef.current = verification.user.id
        setSession(candidateSession)
        setUser(verification.user)
        setIsAdmin(true)
        setLoading(false)
        return
      }

      // Fail closed and sign out non-admin or revoked authenticated sessions
      activeUserIdRef.current = null
      setSession(null)
      setUser(null)
      setIsAdmin(false)
      setLoading(false)
      try {
        await supabase.auth.signOut()
      } catch {
        // Ignore signOut errors
      }
    }

    const initSeq = authSeqRef.current
    supabase.auth
      .getSession()
      .then(({ data: { session: activeSession } }) => {
        if (!isMounted || initSeq !== authSeqRef.current) return undefined
        return syncVerifiedSession(activeSession)
      })
      .catch(() => {
        if (!isMounted || initSeq !== authSeqRef.current) return
        activeUserIdRef.current = null
        setSession(null)
        setUser(null)
        setIsAdmin(false)
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      clearLegacyAdminSession()
      if (!isMounted) return

      if (isLoggingInRef.current && event === 'SIGNED_IN') {
        return
      }

      if (event === 'SIGNED_OUT' || !nextSession?.user?.id) {
        ++authSeqRef.current
        activeUserIdRef.current = null
        setSession(null)
        setUser(null)
        setIsAdmin(false)
        setLoading(false)
        return
      }

      const isBackgroundRefresh =
        event === 'TOKEN_REFRESHED' && activeUserIdRef.current === nextSession.user.id
      if (!isBackgroundRefresh) {
        setLoading(true)
      }

      void syncVerifiedSession(nextSession)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const login = async (email, password) => {
    clearLegacyAdminSession()

    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.'
      )
    }

    const trimmedEmail = (email || '').trim()
    if (!trimmedEmail || !password) {
      throw new Error('Email and password are required.')
    }

    const loginSeq = ++authSeqRef.current
    isLoggingInRef.current = true
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })

      if (error) {
        throw error
      }

      if (!data?.session || !data?.user) {
        throw new Error('Authentication failed. No active session returned.')
      }

      if (loginSeq !== authSeqRef.current) {
        throw new Error('Authentication cancelled.')
      }

      const verification = await verifyAdminSession(data.user.id)
      if (loginSeq !== authSeqRef.current) {
        try {
          await supabase.auth.signOut()
        } catch {
          // Ignore signOut errors
        }
        throw new Error('Authentication cancelled.')
      }

      if (!verification.isAdmin || !verification.user) {
        activeUserIdRef.current = null
        setSession(null)
        setUser(null)
        setIsAdmin(false)
        setLoading(false)
        try {
          await supabase.auth.signOut()
        } catch {
          // Ignore signOut errors
        }
        throw new Error('Access denied: this account does not have administrator privileges.')
      }

      activeUserIdRef.current = verification.user.id
      setSession(data.session)
      setUser(verification.user)
      setIsAdmin(true)
      setLoading(false)

      try {
        if (verification.user.email) {
          localStorage.setItem('roshzen_admin_email', verification.user.email)
        }
      } catch {
        // Ignore storage errors
      }

      return { ...data, user: verification.user }
    } finally {
      isLoggingInRef.current = false
    }
  }

  const logout = async () => {
    ++authSeqRef.current
    clearLegacyAdminSession()
    activeUserIdRef.current = null
    setUser(null)
    setSession(null)
    setIsAdmin(false)
    if (supabase) {
      try {
        await supabase.auth.signOut()
      } catch {
        // Ignore signOut network errors
      }
    }
  }

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
