import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(isSupabaseConfigured && supabase))

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setUser(null)
      setSession(null)
      setLoading(false)
      return
    }

    let isMounted = true

    supabase.auth
      .getSession()
      .then(({ data: { session: activeSession } }) => {
        if (!isMounted) return
        setSession(activeSession ?? null)
        setUser(activeSession?.user ?? null)
        setLoading(false)
      })
      .catch(() => {
        if (!isMounted) return
        setSession(null)
        setUser(null)
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return
      setSession(nextSession ?? null)
      setUser(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const login = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.'
      )
    }

    const trimmedEmail = (email || '').trim()
    if (!trimmedEmail || !password) {
      throw new Error('Email and password are required.')
    }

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

    setSession(data.session)
    setUser(data.user)

    try {
      if (data.user.email) {
        localStorage.setItem('roshzen_admin_email', data.user.email)
      }
    } catch {
      // Ignore storage errors
    }

    return data
  }

  const logout = async () => {
    try {
      localStorage.removeItem('roshzen_admin_session')
    } catch {
      // Ignore
    }
    setUser(null)
    setSession(null)
    if (supabase) {
      try {
        await supabase.auth.signOut()
      } catch {
        // Ignore signOut network errors
      }
    }
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
