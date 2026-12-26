import { supabase } from './supabaseClient'
import { requireVerifiedAdmin } from './supabaseService'
import { projects as defaultProjects } from '../../data/portfolio'
import {
  clearLocalOverride,
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
} from '../../utils/portfolioEvents'
import { sanitizeSafeUrl } from '../../utils/urlUtils'

const STORAGE_KEY = 'roshzen_projects'
const STORAGE_SEED_KEY = 'roshzen_projects_seed_v3'
const STORAGE_CUSTOM_ENABLED_KEY = 'roshzen_custom_projects_enabled'
const FEATURED_DEFAULT_IDS = new Set(['default-love-vault', 'default-zenith', 'default-agm'])
const FEATURED_DEFAULT_TITLES = new Set([
  'love vault',
  'zenith — finance app',
  'zenith',
  'agm — antigravity multi-account',
  'agm',
])

function resolveDefaultFeatured(item) {
  if (typeof item?.featured === 'boolean') return item.featured
  const id = typeof item?.id === 'string' ? item.id.toLowerCase() : ''
  const title = typeof item?.title === 'string' ? item.title.trim().toLowerCase() : ''
  return FEATURED_DEFAULT_IDS.has(id) || FEATURED_DEFAULT_TITLES.has(title)
}

export function getStoredCustomProjectsEnabled() {
  try {
    const val = localStorage.getItem(STORAGE_CUSTOM_ENABLED_KEY)
    if (val === null) return true
    return val !== 'false'
  } catch {
    return true
  }
}

function setStoredCustomProjectsEnabled(enabled, dispatch = true) {
  try {
    localStorage.setItem(STORAGE_CUSTOM_ENABLED_KEY, String(enabled))
  } catch {
    // ignore
  }
  if (dispatch && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('portfolio-projects-settings-change', {
        detail: { customProjectsEnabled: enabled },
      })
    )
  }
}

export async function fetchCustomProjectsEnabled() {
  if (!hasLocalOverride('projects') && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('custom_projects_enabled')
        .limit(1)
        .maybeSingle()
      if (!error && data && typeof data.custom_projects_enabled === 'boolean') {
        setStoredCustomProjectsEnabled(data.custom_projects_enabled, false)
        return data.custom_projects_enabled
      }
    } catch {
      // fallback
    }
  }
  return getStoredCustomProjectsEnabled()
}

export async function setCustomProjectsEnabled(enabled) {
  const adminUser = await requireVerifiedAdmin()
  const boolVal = Boolean(enabled)

  const { data: currentProfile, error: fetchError } = await supabase
    .from('profiles')
    .select('id')
    .limit(1)
    .maybeSingle()

  if (fetchError) {
    throw new Error(fetchError.message || 'Failed to load profile settings.')
  }

  if (currentProfile?.id) {
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        custom_projects_enabled: boolVal,
        updated_at: new Date().toISOString(),
      })
      .eq('id', currentProfile.id)
    if (updateError) {
      throw new Error(updateError.message || 'Failed to update custom projects display setting.')
    }
  } else {
    const { error: insertError } = await supabase.from('profiles').insert([
      {
        user_id: adminUser.id,
        custom_projects_enabled: boolVal,
        updated_at: new Date().toISOString(),
      },
    ])
    if (insertError) {
      throw new Error(insertError.message || 'Failed to save custom projects display setting.')
    }
  }

  setStoredCustomProjectsEnabled(boolVal, true)
  return boolVal
}

function getDefaultProjectsNormalized() {
  return defaultProjects.map((p, i) =>
    normalizeProject(
      {
        id: p.id || `proj-${i + 1}`,
        ...p,
        is_custom: p.is_custom ?? false,
        is_active: p.is_active ?? true,
        position: p.position || i + 1,
      },
      i
    )
  )
}

function getLocalProjects() {
  try {
    const seed = localStorage.getItem(STORAGE_SEED_KEY)
    const raw = localStorage.getItem(STORAGE_KEY)
    let parsed = null

    if (raw) {
      try {
        parsed = JSON.parse(raw)
      } catch {
        parsed = null
      }
    }

    const sanitizedParsed = Array.isArray(parsed)
      ? parsed
          .filter((p) => p && typeof p === 'object' && !Array.isArray(p) && typeof p.title === 'string' && p.title.trim())
          .map((p, i) => normalizeProject(p, i))
      : null

    // If seed migration v2 hasn't run yet or local storage is empty/invalid, initialize defaults
    if (!seed || !sanitizedParsed || sanitizedParsed.length === 0) {
      const existingCustom = sanitizedParsed
        ? sanitizedParsed.filter((p) => p.is_custom === true)
        : []

      const defaults = getDefaultProjectsNormalized()

      const combined = [...defaults, ...existingCustom].map((p, i) => ({
        ...p,
        position: p.position || i + 1,
      }))

      saveLocalProjects(combined)
      try {
        localStorage.setItem(STORAGE_SEED_KEY, 'true')
      } catch {
        // ignore
      }
      return combined
    }

    return sanitizedParsed
  } catch {
    // ignore error
  }

  return getDefaultProjectsNormalized()
}

function saveLocalProjects(items) {
  try {
    const sanitized = Array.isArray(items)
      ? items.map((p, i) => normalizeProject(p, i))
      : getDefaultProjectsNormalized()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized))
  } catch {
    // ignore
  }
}

function normalizeProject(item, index = 0) {
  return {
    id: item.id || `proj-${Date.now()}-${index}`,
    title: typeof item.title === 'string' ? item.title : '',
    idea: typeof item.idea === 'string' ? item.idea : typeof item.description === 'string' ? item.description : '',
    stack: Array.isArray(item.stack)
      ? item.stack.map((s) => String(s).trim()).filter(Boolean)
      : typeof item.stack === 'string'
      ? item.stack.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    features: Array.isArray(item.features)
      ? item.features.map((s) => String(s).trim()).filter(Boolean)
      : typeof item.features === 'string'
      ? item.features.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    github: sanitizeSafeUrl(item.github, { allowRelative: true }),
    live: sanitizeSafeUrl(item.live, { allowRelative: true }),
    is_active: item.is_active ?? true,
    is_custom: item.is_custom ?? false,
    featured: resolveDefaultFeatured(item),
    position: Number(item.position) || index + 1,
  }
}

export async function fetchProjects() {
  if (!hasLocalOverride('projects') && supabase) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('position', { ascending: true })

      if (!error && data && data.length > 0) {
        const normalized = data.map((d, i) => normalizeProject(d, i))
        saveLocalProjects(normalized)
        return normalized
      }
    } catch {
      // fallback
    }
  }

  const local = getLocalProjects()
  return local.map((d, i) => normalizeProject(d, i)).sort((a, b) => (a.position || 0) - (b.position || 0))
}

export async function createProject(payload) {
  const adminUser = await requireVerifiedAdmin()

  const newProj = normalizeProject({
    ...payload,
    is_custom: payload.is_custom !== undefined ? payload.is_custom : true,
    id: `proj-${Date.now()}`,
  })

  const { data, error } = await supabase
    .from('projects')
    .insert([
      {
        user_id: adminUser.id,
        title: newProj.title,
        idea: newProj.idea,
        stack: newProj.stack,
        features: newProj.features,
        github: newProj.github,
        live: newProj.live,
        is_active: newProj.is_active,
        is_custom: newProj.is_custom,
        position: newProj.position,
      },
    ])
    .select()

  if (error || !data?.[0]) {
    throw new Error(error?.message || 'Failed to create project in database.')
  }

  const saved = normalizeProject(data[0])
  const local = getLocalProjects()
  saveLocalProjects([...local, saved])
  clearLocalOverride('projects')
  emitPortfolioDataChange('projects')
  return saved
}

export async function updateProject(id, updates) {
  const adminUser = await requireVerifiedAdmin()
  const local = getLocalProjects()

  const dbPayload = { updated_at: new Date().toISOString() }
  if (updates.title !== undefined) dbPayload.title = String(updates.title)
  if (updates.idea !== undefined) dbPayload.idea = String(updates.idea)
  if (updates.stack !== undefined) {
    dbPayload.stack = Array.isArray(updates.stack)
      ? updates.stack.map((s) => String(s).trim()).filter(Boolean)
      : String(updates.stack).split(',').map((s) => s.trim()).filter(Boolean)
  }
  if (updates.features !== undefined) {
    dbPayload.features = Array.isArray(updates.features)
      ? updates.features.map((s) => String(s).trim()).filter(Boolean)
      : String(updates.features).split(',').map((s) => s.trim()).filter(Boolean)
  }
  if (updates.github !== undefined) {
    dbPayload.github = sanitizeSafeUrl(updates.github, { allowRelative: true })
  }
  if (updates.live !== undefined) {
    dbPayload.live = sanitizeSafeUrl(updates.live, { allowRelative: true })
  }
  if (updates.is_active !== undefined) dbPayload.is_active = Boolean(updates.is_active)
  if (updates.is_custom !== undefined) dbPayload.is_custom = Boolean(updates.is_custom)
  if (updates.position !== undefined) dbPayload.position = Number(updates.position) || 0

  let res
  if (isUuid(id)) {
    res = await supabase.from('projects').update(dbPayload).eq('id', id).select()
  } else {
    // Only merge against trusted static defaults when promoting a non-UUID default project into Supabase
    const trustedBase = getDefaultProjectsNormalized().find((p) => p.id === id) || {}
    const merged = normalizeProject({ ...trustedBase, ...updates, id })
    res = await supabase
      .from('projects')
      .insert([
        {
          user_id: adminUser.id,
          title: merged.title,
          idea: merged.idea,
          stack: merged.stack,
          features: merged.features,
          github: merged.github,
          live: merged.live,
          is_active: merged.is_active,
          is_custom: merged.is_custom,
          position: merged.position,
        },
      ])
      .select()
  }

  if (res.error || !res.data?.[0]) {
    throw new Error(res.error?.message || 'Failed to update project in database.')
  }

  const saved = normalizeProject(res.data[0])
  const updatedList = local.some((p) => p.id === id)
    ? local.map((p) => (p.id === id ? saved : p))
    : [...local, saved]
  saveLocalProjects(updatedList)
  emitPortfolioDataChange('projects')
  return saved
}

export async function deleteProject(id) {
  await requireVerifiedAdmin()

  if (isUuid(id)) {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) {
      throw new Error(error.message || 'Failed to delete project from database.')
    }
  } else {
    markLocalOverride('projects')
  }

  const local = getLocalProjects()
  const updated = local.filter((p) => p.id !== id)
  saveLocalProjects(updated)
  emitPortfolioDataChange('projects')
  return true
}

export async function reorderProjects(orderedProjects) {
  await requireVerifiedAdmin()

  const normalized = orderedProjects.map((p, idx) => ({
    ...normalizeProject(p, idx),
    position: idx + 1,
  }))

  const remoteProjects = normalized.filter((p) => isUuid(p.id))
  if (remoteProjects.length > 0) {
    const results = await Promise.all(
      remoteProjects.map((p) =>
        supabase
          .from('projects')
          .update({ position: p.position, updated_at: new Date().toISOString() })
          .eq('id', p.id)
      )
    )
    const failed = results.find((r) => r.error)
    if (failed?.error) {
      throw new Error(failed.error.message || 'Failed to reorder projects in database.')
    }
  }

  if (remoteProjects.length !== normalized.length) {
    markLocalOverride('projects')
  }
  saveLocalProjects(normalized)
  emitPortfolioDataChange('projects')
  return normalized
}
