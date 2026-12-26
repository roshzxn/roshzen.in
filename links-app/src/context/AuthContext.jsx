import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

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

function isMissingRpcError(error) {
  if (!error) return false
  const code = String(error.code || '').toUpperCase()
  const msg = String(error.message || '').toLowerCase()
  return (
    code === 'PGRST202' ||
    code === '42883' ||
    msg.includes('could not find the function') ||
    msg.includes('does not exist')
  )
}

async function verifyAdminSession(expectedUserId = null) {
  if (!isSupabaseConfigured || !supabase) {
    return { isAdmin: false, user: null, error: 'Supabase is not configured. Check your environment variables.' }
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser()
    const user = userData?.user ?? null
    if (userError || !user?.id) {
      return { isAdmin: false, user: null, error: userError?.message || 'No active session.' }
    }
    if (expectedUserId && user.id !== expectedUserId) {
      return { isAdmin: false, user: null, error: 'Authenticated user mismatch.' }
    }

    const { data: rpcIsAdmin, error: rpcError } = await supabase.rpc('is_admin')
    if (!rpcError) {
      const authorized = rpcIsAdmin === true
      return {
        isAdmin: authorized,
        user: authorized ? user : null,
        error: authorized ? null : 'Access denied: administrator privileges required.',
      }
    }

    if (isMissingRpcError(rpcError)) {
      const { data: adminRow, error: adminErr } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (!adminErr && adminRow?.user_id === user.id) {
        return { isAdmin: true, user, error: null }
      }
    }

    return { isAdmin: false, user: null, error: rpcError.message || 'Administrator verification failed.' }
  } catch (err) {
    return { isAdmin: false, user: null, error: err?.message || 'Administrator verification failed.' }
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
      setSession(null)
      setUser(null)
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
      throw new Error('Supabase is not configured. Check your environment variables.')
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
      if (error) throw error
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
      return { ...data, user: verification.user }
    } finally {
      isLoggingInRef.current = false
    }
  }

  const logout = async () => {
    ++authSeqRef.current
    clearLegacyAdminSession()
    activeUserIdRef.current = null
    setSession(null)
    setUser(null)
    setIsAdmin(false)
    if (!isSupabaseConfigured || !supabase) {
      return
    }
    try {
      await supabase.auth.signOut()
    } catch {
      // Ignore signOut errors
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
