import { supabase } from './supabaseClient'
import { projects as defaultProjects } from '../../data/portfolio'
import {
  clearLocalOverride,
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
} from '../../utils/portfolioEvents'

const STORAGE_KEY = 'roshzen_projects'
const STORAGE_SEED_KEY = 'roshzen_projects_seed_v2'
const STORAGE_CUSTOM_ENABLED_KEY = 'roshzen_custom_projects_enabled'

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
  const boolVal = Boolean(enabled)
  setStoredCustomProjectsEnabled(boolVal, true)

  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { data: currentProfile } = await supabase
          .from('profiles')
          .select('id')
          .limit(1)
          .maybeSingle()
        if (currentProfile?.id) {
          await supabase
            .from('profiles')
            .update({
              custom_projects_enabled: boolVal,
              updated_at: new Date().toISOString(),
            })
            .eq('id', currentProfile.id)
        }
      }
    }
  } catch {
    // fallback
  }

  return boolVal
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

    // If seed migration v2 hasn't run yet or local storage is empty, initialize defaults
    if (!seed || !Array.isArray(parsed) || parsed.length === 0) {
      const existingCustom = Array.isArray(parsed)
        ? parsed.filter((p) => p.is_custom === true)
        : []

      const defaults = defaultProjects.map((p, i) => ({
        id: p.id || `proj-${i + 1}`,
        ...p,
        is_custom: p.is_custom ?? false,
        is_active: p.is_active ?? true,
        position: p.position || i + 1,
      }))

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

    return parsed
  } catch {
    // ignore error
  }

  return defaultProjects.map((p, i) => ({
    id: p.id || `proj-${i + 1}`,
    ...p,
    is_custom: p.is_custom ?? false,
    is_active: p.is_active ?? true,
    position: p.position || i + 1,
  }))
}

function saveLocalProjects(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore
  }
}

function normalizeProject(item, index = 0) {
  return {
    id: item.id || `proj-${Date.now()}-${index}`,
    title: item.title || '',
    idea: item.idea || item.description || '',
    stack: Array.isArray(item.stack)
      ? item.stack
      : typeof item.stack === 'string'
      ? item.stack.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    features: Array.isArray(item.features)
      ? item.features
      : typeof item.features === 'string'
      ? item.features.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    github: item.github || '',
    live: item.live || '',
    is_active: item.is_active ?? true,
    is_custom: item.is_custom ?? false,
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
  const newProj = normalizeProject({
    ...payload,
    is_custom: payload.is_custom !== undefined ? payload.is_custom : true,
    id: `proj-${Date.now()}`,
  })

  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { data, error } = await supabase
          .from('projects')
          .insert([
            {
              user_id: userData.user.id,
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

        if (!error && data?.[0]) {
          const saved = normalizeProject(data[0])
          const local = getLocalProjects()
          saveLocalProjects([...local, saved])
          clearLocalOverride('projects')
          emitPortfolioDataChange('projects')
          return saved
        }
      }
    }
  } catch {
    // fallback
  }

  const local = getLocalProjects()
  const updated = [...local, newProj]
  saveLocalProjects(updated)
  markLocalOverride('projects')
  emitPortfolioDataChange('projects')
  return newProj
}

export async function updateProject(id, updates) {
  const local = getLocalProjects()
  const existing = local.find((p) => p.id === id) || {}
  const merged = normalizeProject({ ...existing, ...updates, id })

  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const dbPayload = { updated_at: new Date().toISOString() }
        if (updates.title !== undefined) dbPayload.title = updates.title
        if (updates.idea !== undefined) dbPayload.idea = updates.idea
        if (updates.stack !== undefined) {
          dbPayload.stack = Array.isArray(updates.stack)
            ? updates.stack
            : updates.stack.split(',').map((s) => s.trim()).filter(Boolean)
        }
        if (updates.features !== undefined) {
          dbPayload.features = Array.isArray(updates.features)
            ? updates.features
            : updates.features.split(',').map((s) => s.trim()).filter(Boolean)
        }
        if (updates.github !== undefined) dbPayload.github = updates.github
        if (updates.live !== undefined) dbPayload.live = updates.live
        if (updates.is_active !== undefined) dbPayload.is_active = updates.is_active
        if (updates.is_custom !== undefined) dbPayload.is_custom = Boolean(updates.is_custom)
        if (updates.position !== undefined) dbPayload.position = updates.position

        const { data, error } = isUuid(id)
          ? await supabase
              .from('projects')
              .update(dbPayload)
              .eq('id', id)
              .select()
          : await supabase
              .from('projects')
              .insert([
                {
                  user_id: userData.user.id,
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

        if (!error && data?.[0]) {
          const saved = normalizeProject(data[0])
          const updatedList = local.map((p) => (p.id === id ? saved : p))
          saveLocalProjects(updatedList)
          emitPortfolioDataChange('projects')
          return saved
        }
      }
    }
  } catch {
    // fallback
  }

  const updatedList = local.map((p) => (p.id === id ? merged : p))
  saveLocalProjects(updatedList)
  markLocalOverride('projects')
  emitPortfolioDataChange('projects')
  return merged
}

export async function deleteProject(id) {
  let remoteDeleted = false
  try {
    if (supabase && isUuid(id)) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { error } = await supabase.from('projects').delete().eq('id', id)
        if (!error) remoteDeleted = true
      }
    }
  } catch {
    // fallback
  }

  if (!remoteDeleted) markLocalOverride('projects')
  const local = getLocalProjects()
  const updated = local.filter((p) => p.id !== id)
  saveLocalProjects(updated)
  emitPortfolioDataChange('projects')
  return true
}

export async function reorderProjects(orderedProjects) {
  const normalized = orderedProjects.map((p, idx) => ({
    ...normalizeProject(p),
    position: idx + 1,
  }))

  saveLocalProjects(normalized)

  let remoteSynced = false
  try {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser()
      const remoteProjects = normalized.filter((p) => isUuid(p.id))
      if (userData?.user?.id && remoteProjects.length === normalized.length && remoteProjects.length > 0) {
        const results = await Promise.all(
          remoteProjects.map((p) =>
            supabase
              .from('projects')
              .update({ position: p.position, updated_at: new Date().toISOString() })
              .eq('id', p.id)
          )
        )
        remoteSynced = results.every((r) => !r.error)
      }
    }
  } catch {
    // fallback
  }

  if (!remoteSynced) markLocalOverride('projects')
  emitPortfolioDataChange('projects')
  return normalized
}
