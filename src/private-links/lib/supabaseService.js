import { supabase } from './supabaseClient'
import { hasLocalOverride, isUuid } from '../../utils/portfolioEvents'

export const PROFILE_STORAGE_KEY = 'roshzen_profile'
export const LINKS_STORAGE_KEY = 'roshzen_links'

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
      if (parsed && typeof parsed === 'object') return { ...defaultProfile, ...parsed }
    }
  } catch {
    // ignore parse error
  }
  return defaultProfile
}

export function saveLocalProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  } catch {
    // ignore quota error
  }
}

export function getLocalLinks() {
  try {
    const raw = localStorage.getItem(LINKS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // ignore parse error
  }
  return defaultLinks
}

export function saveLocalLinks(links) {
  try {
    localStorage.setItem(LINKS_STORAGE_KEY, JSON.stringify(links))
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
    if (supabase) {
      await supabase.from('analytics').insert([
        {
          link_id: isUuid(linkId) ? linkId : null,
          event_type: eventType,
          created_at: new Date().toISOString(),
        },
      ])
    }
  } catch {
    // Ignore analytics error
  }
}
