import { createClient } from '@supabase/supabase-js'

const PLACEHOLDER_PATTERNS = [
  'your-supabase-project',
  'placeholder-project',
  'your-supabase-anon-key',
  'placeholder-anon-key',
]

function normalizeEnvValue(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function isValidSupabaseUrl(url) {
  if (!url || PLACEHOLDER_PATTERNS.some((p) => url.includes(p))) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function isValidAnonKey(key) {
  return Boolean(key) && !PLACEHOLDER_PATTERNS.some((p) => key.includes(p))
}

const supabaseUrl = normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL)
const supabaseAnonKey = normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY)

export const isSupabaseConfigured = isValidSupabaseUrl(supabaseUrl) && isValidAnonKey(supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
