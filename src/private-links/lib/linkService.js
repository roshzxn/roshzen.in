import { supabase } from './supabaseClient'
import {
  defaultLinks,
  defaultProfile,
  getLocalLinks,
  requireVerifiedAdmin,
  saveLocalLinks,
  saveLocalProfile,
} from './supabaseService'
import {
  clearLocalOverride,
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
} from '../../utils/portfolioEvents'
import { sanitizeSafeUrl } from '../../utils/urlUtils'

function normalizeLink(item, index = 0) {
  return {
    id: item.id || `link-${Date.now()}-${index}`,
    title: typeof item.title === 'string' ? item.title : '',
    description: typeof item.description === 'string' ? item.description : '',
    url: sanitizeSafeUrl(item.url, { allowRelative: true }),
    iconName: item.iconName || item.icon || 'Globe',
    platform: item.platform || 'web',
    position: Number(item.position) || index + 1,
    is_active: item.is_active ?? true,
    color: item.color || '#ef4444',
  }
}

export async function getAllLinksAdmin() {
  await requireVerifiedAdmin()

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
  const adminUser = await requireVerifiedAdmin()
  const local = getLocalLinks()
  const newLink = normalizeLink(
    {
      ...linkPayload,
      id: linkPayload.id || `link-${Date.now()}`,
      position: linkPayload.position || local.length + 1,
    },
    local.length
  )

  if (!newLink.url) {
    throw new Error('A valid http, https, mailto, or relative URL is required.')
  }

  const { data, error } = await supabase
    .from('links')
    .insert([
      {
        user_id: adminUser.id,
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

  if (error || !data?.[0]) {
    throw new Error(error?.message || 'Failed to create link in database.')
  }

  const saved = normalizeLink(data[0])
  saveLocalLinks([...local, saved])
  clearLocalOverride('links')
  emitPortfolioDataChange('links')
  return saved
}

export async function updateLink(id, updates) {
  const adminUser = await requireVerifiedAdmin()
  const local = getLocalLinks()

  const payload = { updated_at: new Date().toISOString() }
  if (updates.title !== undefined) payload.title = String(updates.title)
  if (updates.description !== undefined) payload.description = String(updates.description)
  if (updates.url !== undefined) {
    const safeUrl = sanitizeSafeUrl(updates.url, { allowRelative: true })
    if (!safeUrl) {
      throw new Error('A valid http, https, mailto, or relative URL is required.')
    }
    payload.url = safeUrl
  }
  if (updates.iconName !== undefined) payload.icon = String(updates.iconName)
  if (updates.platform !== undefined) payload.platform = String(updates.platform)
  if (updates.position !== undefined) payload.position = Number(updates.position) || 0
  if (updates.is_active !== undefined) payload.is_active = Boolean(updates.is_active)
  if (updates.color !== undefined) payload.color = String(updates.color)

  let res
  if (isUuid(id)) {
    res = await supabase.from('links').update(payload).eq('id', id).select()
  } else {
    const trustedBase = defaultLinks.find((l) => l.id === id) || {}
    const merged = normalizeLink({ ...trustedBase, ...updates, id })
    if (!merged.url) {
      throw new Error('A valid http, https, mailto, or relative URL is required.')
    }
    res = await supabase
      .from('links')
      .insert([
        {
          user_id: adminUser.id,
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
  }

  if (res.error || !res.data?.[0]) {
    throw new Error(res.error?.message || 'Failed to update link in database.')
  }

  const saved = normalizeLink(res.data[0])
  const updatedList = local.some((l) => l.id === id)
    ? local.map((l) => (l.id === id ? saved : l))
    : [...local, saved]
  saveLocalLinks(updatedList)
  emitPortfolioDataChange('links')
  return saved
}

export async function deleteLink(id) {
  await requireVerifiedAdmin()

  if (isUuid(id)) {
    const { error } = await supabase.from('links').delete().eq('id', id)
    if (error) {
      throw new Error(error.message || 'Failed to delete link from database.')
    }
  } else {
    markLocalOverride('links')
  }

  const local = getLocalLinks()
  saveLocalLinks(local.filter((l) => l.id !== id))
  emitPortfolioDataChange('links')
  return true
}

export async function reorderLinks(orderedLinks) {
  await requireVerifiedAdmin()

  const normalized = orderedLinks.map((l, i) => ({
    ...normalizeLink(l, i),
    position: i + 1,
  }))

  const remoteLinks = normalized.filter((l) => isUuid(l.id))
  if (remoteLinks.length > 0) {
    const results = await Promise.all(
      remoteLinks.map((l) =>
        supabase
          .from('links')
          .update({ position: l.position, updated_at: new Date().toISOString() })
          .eq('id', l.id)
      )
    )
    const failed = results.find((r) => r.error)
    if (failed?.error) {
      throw new Error(failed.error.message || 'Failed to reorder links in database.')
    }
  }

  if (remoteLinks.length !== normalized.length) {
    markLocalOverride('links')
  }
  saveLocalLinks(normalized)
  emitPortfolioDataChange('links')
  return normalized
}

export async function updateProfile(profileUpdates) {
  const adminUser = await requireVerifiedAdmin()

  const { data: currentProfile, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .limit(1)
    .maybeSingle()

  if (fetchError) {
    throw new Error(fetchError.message || 'Failed to load current profile.')
  }

  const baseProfile = currentProfile
    ? {
        name: currentProfile.name || defaultProfile.name,
        username: currentProfile.username || defaultProfile.username,
        bio: currentProfile.bio || defaultProfile.bio,
        avatarUrl: currentProfile.avatar_url || defaultProfile.avatarUrl,
        verified: currentProfile.verified ?? defaultProfile.verified,
        theme: currentProfile.theme || defaultProfile.theme,
        primaryColor: currentProfile.primary_color || defaultProfile.primaryColor,
      }
    : { ...defaultProfile }

  const merged = {
    ...baseProfile,
    ...profileUpdates,
  }
  merged.avatarUrl =
    sanitizeSafeUrl(merged.avatarUrl, { allowRelative: true }) || defaultProfile.avatarUrl

  const payload = {
    name: merged.name,
    username: merged.username,
    bio: merged.bio,
    avatar_url: merged.avatarUrl,
    verified: Boolean(merged.verified),
    theme: merged.theme,
    primary_color: merged.primaryColor,
    updated_at: new Date().toISOString(),
  }

  const res = currentProfile?.id
    ? await supabase.from('profiles').update(payload).eq('id', currentProfile.id)
    : await supabase.from('profiles').insert([{ user_id: adminUser.id, ...payload }])

  if (res.error) {
    throw new Error(res.error.message || 'Failed to update profile in database.')
  }

  saveLocalProfile(merged)
  clearLocalOverride('profile')
  emitPortfolioDataChange('profile')
  return merged
}

export async function getAnalyticsSummary() {
  await requireVerifiedAdmin()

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
  return { totalClicks: 0, recentClicks: [], linkCounts: {} }
}
