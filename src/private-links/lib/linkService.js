import { supabase } from './supabaseClient'
import {
  defaultLinks,
  getLocalLinks,
  saveLocalLinks,
  getLocalProfile,
  saveLocalProfile,
} from './supabaseService'
import {
  clearLocalOverride,
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
} from '../../utils/portfolioEvents'

function normalizeLink(item, index = 0) {
  return {
    id: item.id || `link-${Date.now()}-${index}`,
    title: item.title || '',
    description: item.description || '',
    url: item.url || '',
    iconName: item.iconName || item.icon || 'Globe',
    platform: item.platform || 'web',
    position: Number(item.position) || index + 1,
    is_active: item.is_active ?? true,
    color: item.color || '#ef4444',
  }
}

export async function getAllLinksAdmin() {
  if (!hasLocalOverride('links') && supabase) {
    try {
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .order('position', { ascending: true })
      if (!error && data && data.length > 0) {
        const mapped = data.map((item, idx) => normalizeLink(item, idx))
        saveLocalLinks(mapped)
        return mapped
      }
    } catch {
      // fallback to local
    }
  }
  const local = getLocalLinks()
  return (local.length > 0 ? local : defaultLinks)
    .map((item, idx) => normalizeLink(item, idx))
    .sort((a, b) => (a.position || 0) - (b.position || 0))
}

export async function createLink(linkPayload) {
  const local = getLocalLinks()
  const newLink = normalizeLink(
    {
      ...linkPayload,
      id: linkPayload.id || `link-${Date.now()}`,
      position: linkPayload.position || local.length + 1,
    },
    local.length
  )

  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { data, error } = await supabase
          .from('links')
          .insert([
            {
              user_id: userData.user.id,
              title: newLink.title,
              description: newLink.description,
              url: newLink.url,
              icon: newLink.iconName,
              platform: newLink.platform,
              position: newLink.position,
              is_active: newLink.is_active,
              color: newLink.color,
            },
          ])
          .select()

        if (!error && data?.[0]) {
          const saved = normalizeLink(data[0])
          saveLocalLinks([...local, saved])
          clearLocalOverride('links')
          emitPortfolioDataChange('links')
          return saved
        }
      }
    }
  } catch {
    // fallback to local
  }

  saveLocalLinks([...local, newLink])
  markLocalOverride('links')
  emitPortfolioDataChange('links')
  return newLink
}

export async function updateLink(id, updates) {
  const local = getLocalLinks()
  const existing = local.find((l) => l.id === id) || {}
  const merged = normalizeLink({ ...existing, ...updates, id })

  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const payload = { updated_at: new Date().toISOString() }
        if (updates.title !== undefined) payload.title = updates.title
        if (updates.description !== undefined) payload.description = updates.description
        if (updates.url !== undefined) payload.url = updates.url
        if (updates.iconName !== undefined) payload.icon = updates.iconName
        if (updates.platform !== undefined) payload.platform = updates.platform
        if (updates.position !== undefined) payload.position = updates.position
        if (updates.is_active !== undefined) payload.is_active = updates.is_active
        if (updates.color !== undefined) payload.color = updates.color

        const { data, error } = isUuid(id)
          ? await supabase
              .from('links')
              .update(payload)
              .eq('id', id)
              .select()
          : await supabase
              .from('links')
              .insert([
                {
                  user_id: userData.user.id,
                  title: merged.title,
                  description: merged.description,
                  url: merged.url,
                  icon: merged.iconName,
                  platform: merged.platform,
                  position: merged.position,
                  is_active: merged.is_active,
                  color: merged.color,
                },
              ])
              .select()

        if (!error && data?.[0]) {
          const saved = normalizeLink(data[0])
          saveLocalLinks(local.map((l) => (l.id === id ? saved : l)))
          emitPortfolioDataChange('links')
          return saved
        }
      }
    }
  } catch {
    // fallback to local
  }

  saveLocalLinks(local.map((l) => (l.id === id ? merged : l)))
  markLocalOverride('links')
  emitPortfolioDataChange('links')
  return merged
}

export async function deleteLink(id) {
  let remoteDeleted = false
  try {
    if (supabase && isUuid(id)) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { error } = await supabase.from('links').delete().eq('id', id)
        if (!error) remoteDeleted = true
      }
    }
  } catch {
    // fallback to local
  }

  if (!remoteDeleted) markLocalOverride('links')
  const local = getLocalLinks()
  saveLocalLinks(local.filter((l) => l.id !== id))
  emitPortfolioDataChange('links')
  return true
}

export async function reorderLinks(orderedLinks) {
  const normalized = orderedLinks.map((l, i) => ({
    ...normalizeLink(l, i),
    position: i + 1,
  }))
  saveLocalLinks(normalized)

  let remoteSynced = false
  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      const remoteLinks = normalized.filter((l) => isUuid(l.id))
      if (userData?.user?.id && remoteLinks.length === normalized.length && remoteLinks.length > 0) {
        const results = await Promise.all(
          remoteLinks.map((l) =>
            supabase
              .from('links')
              .update({ position: l.position, updated_at: new Date().toISOString() })
              .eq('id', l.id)
          )
        )
        remoteSynced = results.every((r) => !r.error)
      }
    }
  } catch {
    // fallback
  }

  if (!remoteSynced) markLocalOverride('links')
  emitPortfolioDataChange('links')
  return normalized
}

export async function updateProfile(profileUpdates) {
  const current = getLocalProfile()
  const merged = { ...current, ...profileUpdates }
  saveLocalProfile(merged)

  let remoteSynced = false
  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { data: currentProfile } = await supabase
          .from('profiles')
          .select('id')
          .limit(1)
          .maybeSingle()

        const payload = {
          name: merged.name,
          username: merged.username,
          bio: merged.bio,
          avatar_url: merged.avatarUrl,
          verified: merged.verified,
          theme: merged.theme,
          primary_color: merged.primaryColor,
          updated_at: new Date().toISOString(),
        }

        const res = currentProfile?.id
          ? await supabase.from('profiles').update(payload).eq('id', currentProfile.id)
          : await supabase.from('profiles').insert([payload])
        if (!res.error) remoteSynced = true
      }
    }
  } catch {
    // fallback to local profile
  }

  if (!remoteSynced) markLocalOverride('profile')
  else clearLocalOverride('profile')
  emitPortfolioDataChange('profile')
  return merged
}

export async function getAnalyticsSummary() {
  try {
    if (supabase) {
      const { data: analyticsData, error } = await supabase
        .from('analytics')
        .select('id, link_id, created_at')
        .order('created_at', { ascending: false })

      if (!error && analyticsData) {
        const linkCounts = {}
        analyticsData.forEach((row) => {
          if (row.link_id) {
            linkCounts[row.link_id] = (linkCounts[row.link_id] || 0) + 1
          }
        })

        return {
          totalClicks: analyticsData.length,
          recentClicks: analyticsData.slice(0, 10),
          linkCounts,
        }
      }
    }
  } catch {
    // fallback
  }
  return { totalClicks: 0, recentClicks: [], linkCounts: {} }
}
