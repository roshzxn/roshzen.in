import { isSupabaseConfigured, supabase } from './supabaseClient'
import { hasLocalOverride, isUuid } from '../../utils/portfolioEvents'
import { sanitizeSafeUrl } from '../../utils/urlUtils'

export const PROFILE_STORAGE_KEY = 'roshzen_profile'
export const LINKS_STORAGE_KEY = 'roshzen_links'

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

/**
 * Verifies the current Supabase user against the auth server and checks
 * administrator membership via public.is_admin() (falling back to admin_users
 * only if the RPC is not deployed yet). Fails closed on any error.
 */
export async function verifyAdminSession(expectedUserId = null) {
  if (!isSupabaseConfigured || !supabase) {
    return { isAdmin: false, user: null, error: 'Supabase authentication is not configured.' }
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser()
    const user = userData?.user ?? null
    if (userError || !user?.id) {
      return {
        isAdmin: false,
        user: null,
        error: userError?.message || 'No active authenticated session.',
      }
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

    return {
      isAdmin: false,
      user: null,
      error: rpcError.message || 'Administrator verification failed.',
    }
  } catch (err) {
    return {
      isAdmin: false,
      user: null,
      error: err?.message || 'Administrator verification failed.',
    }
  }
}

export async function requireVerifiedAdmin() {
  const result = await verifyAdminSession()
  if (!result.isAdmin || !result.user) {
    throw new Error(result.error || 'Administrator privileges required.')
  }
  return result.user
}

export function sanitizeStoredProfile(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...defaultProfile }
  }
  const safeAvatar = sanitizeSafeUrl(raw.avatarUrl, { allowRelative: true })
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : defaultProfile.name,
    username:
      typeof raw.username === 'string' && raw.username.trim()
        ? raw.username
        : defaultProfile.username,
    bio: typeof raw.bio === 'string' ? raw.bio : defaultProfile.bio,
    avatarUrl: safeAvatar || defaultProfile.avatarUrl,
    verified: typeof raw.verified === 'boolean' ? raw.verified : defaultProfile.verified,
    theme: typeof raw.theme === 'string' && raw.theme.trim() ? raw.theme : defaultProfile.theme,
    primaryColor:
      typeof raw.primaryColor === 'string' && raw.primaryColor.trim()
        ? raw.primaryColor
        : defaultProfile.primaryColor,
  }
}

export function sanitizeStoredLinkItem(item, index = 0) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null
  const title = typeof item.title === 'string' ? item.title.trim() : ''
  const url = sanitizeSafeUrl(item.url, { allowRelative: true })
  if (!title || !url) return null
  return {
    id: typeof item.id === 'string' && item.id ? item.id : `link-${index + 1}`,
    title,
    description: typeof item.description === 'string' ? item.description : '',
    url,
    iconName: typeof item.iconName === 'string' && item.iconName ? item.iconName : 'Globe',
    platform: typeof item.platform === 'string' && item.platform ? item.platform : 'web',
    position: Number.isFinite(Number(item.position)) ? Number(item.position) : index + 1,
    is_active: typeof item.is_active === 'boolean' ? item.is_active : true,
    color: typeof item.color === 'string' && item.color ? item.color : '#ef4444',
  }
}

export const defaultProfile = {
  name: 'Arun Roshan',
  username: 'RoshZen ⚡',
  bio: 'Developer • CSE Student • Builder • Tech Enthusiast',
  avatarUrl: 'https://github.com/roshzxn.png',
  verified: true,
  theme: 'cyber-dark',
  primaryColor: '#ef4444',
}

export const defaultLinks = [
  {
    id: 'link-1',
    title: 'Portfolio Website',
    description: 'Explore my main personal portfolio & interactive projects',
    url: 'https://www.roshzen.in',
    iconName: 'Globe',
    platform: 'web',
    position: 1,
    is_active: true,
    color: '#ef4444',
  },
  {
    id: 'link-2',
    title: 'GitHub Repositories',
    description: 'Open source code, tools, and developer experiments',
    url: 'https://github.com/roshzxn',
    iconName: 'Github',
    platform: 'github',
    position: 2,
    is_active: true,
    color: '#f8fafc',
  },
  {
    id: 'link-3',
    title: 'LinkedIn Network',
    description: 'Connect with me professionally & read my updates',
    url: 'https://www.linkedin.com/in/arun-roshan-gj/',
    iconName: 'Linkedin',
    platform: 'linkedin',
    position: 3,
    is_active: true,
    color: '#38bdf8',
  },
  {
    id: 'link-4',
    title: 'YouTube Channel',
    description: 'Coding tutorials, tech walkthroughs & project demos',
    url: 'https://www.youtube.com/@roshzxn',
    iconName: 'Youtube',
    platform: 'youtube',
    position: 4,
    is_active: true,
    color: '#f43f5e',
  },
  {
    id: 'link-5',
    title: 'Instagram',
    description: 'Behind the scenes, dev setup, and daily tech life',
    url: 'https://instagram.com/rosh.zxn',
    iconName: 'Instagram',
    platform: 'instagram',
    position: 5,
    is_active: true,
    color: '#ec4899',
  },
  {
    id: 'link-6',
    title: 'Download Resume (PDF)',
    description: 'View my full academic background & technical experience',
    url: 'https://www.roshzen.in/AR-resume.pdf',
    iconName: 'FileText',
    platform: 'document',
    position: 6,
    is_active: true,
    color: '#a855f7',
  },
  {
    id: 'link-7',
    title: 'Direct Email',
    description: 'Get in touch for collaborations, projects & inquiries',
    url: 'mailto:arunroshan1003@gmail.com',
    iconName: 'Mail',
    platform: 'email',
    position: 7,
    is_active: true,
    color: '#10b981',
  },
]

export function getLocalProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return sanitizeStoredProfile(parsed)
    }
  } catch {
    // ignore parse error
  }
  return { ...defaultProfile }
}

export function saveLocalProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(sanitizeStoredProfile(profile)))
  } catch {
    // ignore quota error
  }
}

export function getLocalLinks() {
  try {
    const raw = localStorage.getItem(LINKS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sanitized = parsed
          .map((item, idx) => sanitizeStoredLinkItem(item, idx))
          .filter(Boolean)
        if (sanitized.length > 0) return sanitized
      }
    }
  } catch {
    // ignore parse error
  }
  return defaultLinks
}

export function saveLocalLinks(links) {
  try {
    const sanitized = Array.isArray(links)
      ? links.map((item, idx) => sanitizeStoredLinkItem(item, idx)).filter(Boolean)
      : defaultLinks
    localStorage.setItem(LINKS_STORAGE_KEY, JSON.stringify(sanitized))
  } catch {
    // ignore quota error
  }
}

export async function fetchProfile() {
  if (!hasLocalOverride('profile') && supabase) {
    try {
      const { data, error } = await supabase.from('profiles').select('*').limit(1).maybeSingle()
      if (!error && data) {
        const mapped = {
          name: data.name || defaultProfile.name,
          username: data.username || defaultProfile.username,
          bio: data.bio || defaultProfile.bio,
          avatarUrl: data.avatar_url || defaultProfile.avatarUrl,
          verified: data.verified ?? true,
          theme: data.theme || 'cyber-dark',
          primaryColor: data.primary_color || '#ef4444',
        }
        saveLocalProfile(mapped)
        return mapped
      }
    } catch {
      // Fallback to local
    }
  }
  return getLocalProfile()
}

export async function fetchLinks() {
  if (!hasLocalOverride('links') && supabase) {
    try {
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .order('position', { ascending: true })
      if (!error && data && data.length > 0) {
        const mapped = data.map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          url: item.url,
          iconName: item.icon || 'Globe',
          platform: item.platform || 'web',
          position: item.position || 0,
          is_active: item.is_active ?? true,
          color: item.color || '#ef4444',
        }))
        saveLocalLinks(mapped)
        return mapped
      }
    } catch {
      // Fallback to local
    }
  }
  return getLocalLinks()
}

export async function recordAnalyticsEvent(linkId, eventType = 'click') {
  try {
    if (isSupabaseConfigured && supabase && isUuid(linkId)) {
      const safeEventType =
        typeof eventType === 'string' && eventType.trim()
          ? eventType.trim().slice(0, 32)
          : 'click'
      await supabase.from('analytics').insert([
        {
          link_id: linkId,
          event_type: safeEventType,
          created_at: new Date().toISOString(),
        },
      ])
    }
  } catch {
    // Ignore analytics error
  }
}
