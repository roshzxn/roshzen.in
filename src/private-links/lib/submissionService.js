import { isSupabaseConfigured, supabase } from './supabaseClient'
import {
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
} from '../../utils/portfolioEvents'

const STORAGE_KEY = 'roshzen_inquiries'
const RATE_LIMIT_KEY = 'roshzen_contact_rate_limit'
const LEGACY_SEED_IDS = new Set(['sub-seed-1', 'sub-seed-2'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const CONTACT_LIMITS = {
  NAME_MAX: 120,
  EMAIL_MAX: 254,
  PROJECT_TYPE_MAX: 80,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 4000,
  MIN_DWELL_MS: 1500,
  COOLDOWN_MS: 60_000,
  HOURLY_WINDOW_MS: 3_600_000,
  HOURLY_MAX: 5,
}

/**
 * Strips C0/C1 control characters using char codes (preserving \n and \t for multiline messages).
 * @param {unknown} value
 * @param {{ allowNewlines?: boolean }} [options]
 * @returns {string}
 */
export function stripControlChars(value, { allowNewlines = false } = {}) {
  const raw = typeof value === 'string' ? value : value == null ? '' : String(value)
  const normalized = allowNewlines ? raw.replace(/\r\n?/g, '\n') : raw
  let out = ''
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i)
    if (allowNewlines && (code === 10 || code === 9)) {
      out += normalized[i]
      continue
    }
    if ((code >= 0 && code <= 31) || code === 127 || (code >= 128 && code <= 159)) {
      if (!allowNewlines && (code === 10 || code === 13 || code === 9)) {
        out += ' '
      }
      continue
    }
    out += normalized[i]
  }
  return out
}

/**
 * Sanitizes and validates contact form fields with strict length caps.
 * @param {{ name?: unknown, email?: unknown, projectType?: unknown, message?: unknown }} entry
 * @returns {{ ok: true, data: { name: string, email: string, projectType: string, message: string } } | { ok: false, error: string }}
 */
export function sanitizeAndValidateContactInput(entry) {
  if (!entry || typeof entry !== 'object') {
    return { ok: false, error: 'Invalid submission payload.' }
  }

  const rawName = typeof entry.name === 'string' ? entry.name : String(entry.name ?? '')
  const rawEmail = typeof entry.email === 'string' ? entry.email : String(entry.email ?? '')
  const rawProjectType =
    entry.projectType == null
      ? ''
      : typeof entry.projectType === 'string'
        ? entry.projectType
        : String(entry.projectType)
  const rawMessage = typeof entry.message === 'string' ? entry.message : String(entry.message ?? '')

  if (
    rawName.length > 500 ||
    rawEmail.length > 500 ||
    rawProjectType.length > 300 ||
    rawMessage.length > 10000
  ) {
    return { ok: false, error: 'One or more fields exceed the maximum allowed size.' }
  }

  const name = stripControlChars(rawName, { allowNewlines: false }).replace(/\s+/g, ' ').trim()
  const email = stripControlChars(rawEmail, { allowNewlines: false }).trim().toLowerCase()
  const projectTypeClean = stripControlChars(rawProjectType, { allowNewlines: false })
    .replace(/\s+/g, ' ')
    .trim()
  const projectType = projectTypeClean || 'General Inquiry'
  const message = stripControlChars(rawMessage, { allowNewlines: true }).trim()

  if (!name || !email || !message) {
    return { ok: false, error: 'Please complete all required fields.' }
  }
  if (name.length > CONTACT_LIMITS.NAME_MAX) {
    return {
      ok: false,
      error: `Name must be ${CONTACT_LIMITS.NAME_MAX} characters or fewer.`,
    }
  }
  if (email.length > CONTACT_LIMITS.EMAIL_MAX || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }
  if (projectType.length > CONTACT_LIMITS.PROJECT_TYPE_MAX) {
    return {
      ok: false,
      error: `Project type must be ${CONTACT_LIMITS.PROJECT_TYPE_MAX} characters or fewer.`,
    }
  }
  if (message.length < CONTACT_LIMITS.MESSAGE_MIN || message.length > CONTACT_LIMITS.MESSAGE_MAX) {
    return {
      ok: false,
      error: `Message must be between ${CONTACT_LIMITS.MESSAGE_MIN} and ${CONTACT_LIMITS.MESSAGE_MAX} characters.`,
    }
  }

  return {
    ok: true,
    data: { name, email, projectType, message },
  }
}

function readRecentSubmissionTimestamps(now = Date.now()) {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (ts) =>
          typeof ts === 'number' &&
          Number.isFinite(ts) &&
          ts <= now + 5000 &&
          now - ts < CONTACT_LIMITS.HOURLY_WINDOW_MS
      )
      .sort((a, b) => a - b)
  } catch {
    return []
  }
}

/**
 * Checks whether the browser has exceeded the contact submission cooldown or hourly rate cap.
 * @returns {{ allowed: boolean, waitSeconds: number, error: string }}
 */
export function checkClientSubmissionRateLimit() {
  const now = Date.now()
  const recent = readRecentSubmissionTimestamps(now)
  if (recent.length === 0) {
    return { allowed: true, waitSeconds: 0, error: '' }
  }

  const latest = recent[recent.length - 1]
  const elapsedSinceLatest = now - latest
  if (elapsedSinceLatest >= 0 && elapsedSinceLatest < CONTACT_LIMITS.COOLDOWN_MS) {
    const waitSeconds = Math.max(
      1,
      Math.ceil((CONTACT_LIMITS.COOLDOWN_MS - elapsedSinceLatest) / 1000)
    )
    return {
      allowed: false,
      waitSeconds,
      error: `Please wait ${waitSeconds}s before sending another message.`,
    }
  }

  if (recent.length >= CONTACT_LIMITS.HOURLY_MAX) {
    const oldest = recent[0]
    const remainingMs = Math.max(1000, CONTACT_LIMITS.HOURLY_WINDOW_MS - (now - oldest))
    const waitSeconds = Math.ceil(remainingMs / 1000)
    const waitMinutes = Math.max(1, Math.ceil(remainingMs / 60_000))
    return {
      allowed: false,
      waitSeconds,
      error: `Too many messages sent recently. Please try again in about ${waitMinutes} minute${waitMinutes === 1 ? '' : 's'}.`,
    }
  }

  return { allowed: true, waitSeconds: 0, error: '' }
}

/**
 * Records a successful contact submission timestamp in localStorage for client rate limiting.
 */
export function recordClientSubmissionRateLimit() {
  if (typeof localStorage === 'undefined') return
  try {
    const now = Date.now()
    const recent = readRecentSubmissionTimestamps(now)
    recent.push(now)
    localStorage.setItem(
      RATE_LIMIT_KEY,
      JSON.stringify(recent.slice(-CONTACT_LIMITS.HOURLY_MAX))
    )
  } catch {
    // ignore storage quota errors
  }
}

function getLocalSubmissions() {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item && !LEGACY_SEED_IDS.has(item.id))
      }
    }
  } catch {
    // ignore
  }
  return []
}

function saveLocalSubmissions(items) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore
  }
}

export async function fetchSubmissions() {
  // Try Supabase if table exists and no local override is active
  if (!hasLocalOverride('inquiries') && supabase) {
    try {
      const { data, error } = await supabase
        .from('contact_submissions')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        const mapped = data.map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          projectType: item.project_type || 'General',
          message: item.message,
          receivedAt: item.created_at || new Date().toISOString(),
          isRead: item.is_read ?? false,
          starred: item.starred ?? false,
        }))
        saveLocalSubmissions(mapped)
        return mapped
      }
    } catch {
      // ignore
    }
  }

  // Express server /api/submissions requires private server secret and is omitted from client polling.
  return getLocalSubmissions()
}

/**
 * Validates, sanitizes, rate-limits, and persists a contact inquiry.
 * @param {{ name?: unknown, email?: unknown, projectType?: unknown, message?: unknown }} entry
 * @param {{ deferCooldown?: boolean }} [options]
 */
export async function saveSubmission(entry, { deferCooldown = false } = {}) {
  const validated = sanitizeAndValidateContactInput(entry)
  if (!validated.ok) {
    throw new Error(validated.error)
  }

  const rateLimit = checkClientSubmissionRateLimit()
  if (!rateLimit.allowed) {
    throw new Error(rateLimit.error)
  }

  const clean = validated.data
  const submissionId = `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
  const receivedAt = new Date().toISOString()
  let persistedRemotely = false

  // Save to Supabase when configured (omit .select() because anon lacks SELECT permission on contact_submissions)
  try {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('contact_submissions').insert([
        {
          name: clean.name,
          email: clean.email,
          project_type: clean.projectType,
          message: clean.message,
          is_read: false,
          starred: false,
        },
      ])

      if (!error) {
        persistedRemotely = true
      }
    }
  } catch {
    // fallback to local inbox storage
  }

  const newSubmission = {
    id: submissionId,
    name: clean.name,
    email: clean.email,
    projectType: clean.projectType,
    message: clean.message,
    receivedAt,
    isRead: false,
    starred: false,
  }

  const local = getLocalSubmissions()
  const updated = [newSubmission, ...local]
  saveLocalSubmissions(updated)
  if (!deferCooldown) {
    recordClientSubmissionRateLimit()
  }
  emitPortfolioDataChange('inquiries')
  return { ...newSubmission, persistedRemotely }
}

export async function markSubmissionRead(id, isRead = true) {
  let remoteUpdated = false
  try {
    if (supabase && isUuid(id)) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { error } = await supabase
          .from('contact_submissions')
          .update({ is_read: isRead })
          .eq('id', id)
        if (!error) remoteUpdated = true
      }
    }
  } catch {
    // ignore
  }

  if (!remoteUpdated) markLocalOverride('inquiries')
  const local = getLocalSubmissions()
  const updated = local.map((s) => (s.id === id ? { ...s, isRead } : s))
  saveLocalSubmissions(updated)
  emitPortfolioDataChange('inquiries')
  return updated
}

export async function toggleSubmissionStar(id) {
  const local = getLocalSubmissions()
  const item = local.find((s) => s.id === id)
  const newStarred = item ? !item.starred : true

  let remoteUpdated = false
  try {
    if (supabase && isUuid(id)) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { error } = await supabase
          .from('contact_submissions')
          .update({ starred: newStarred })
          .eq('id', id)
        if (!error) remoteUpdated = true
      }
    }
  } catch {
    // ignore
  }

  if (!remoteUpdated) markLocalOverride('inquiries')
  const updated = local.map((s) => (s.id === id ? { ...s, starred: newStarred } : s))
  saveLocalSubmissions(updated)
  emitPortfolioDataChange('inquiries')
  return updated
}

export async function deleteSubmission(id) {
  let remoteDeleted = false
  try {
    if (supabase && isUuid(id)) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        const { error } = await supabase.from('contact_submissions').delete().eq('id', id)
        if (!error) remoteDeleted = true
      }
    }
  } catch {
    // ignore
  }

  if (!remoteDeleted) markLocalOverride('inquiries')
  const local = getLocalSubmissions()
  const updated = local.filter((s) => s.id !== id)
  saveLocalSubmissions(updated)
  emitPortfolioDataChange('inquiries')
  return true
}

export async function clearAllSubmissions() {
  markLocalOverride('inquiries')
  saveLocalSubmissions([])
  emitPortfolioDataChange('inquiries')
  return true
}
