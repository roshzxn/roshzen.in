import { supabase } from './supabaseClient'
import {
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
} from '../../utils/portfolioEvents'

const STORAGE_KEY = 'roshzen_inquiries'

const defaultSeedSubmissions = [
  {
    id: 'sub-seed-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@techbuilds.io',
    projectType: 'Portfolio website',
    message: 'Hey Arun, really loved your cyber-terminal portfolio. We have a frontend contract opening and would love to chat about your availability for next month.',
    receivedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    isRead: false,
    starred: true,
  },
  {
    id: 'sub-seed-2',
    name: 'Sarah Chen',
    email: 'sarah.c@creativestudios.dev',
    projectType: 'React app idea',
    message: 'Looking for someone to design a high-converting dark-mode landing page for our SaaS startup. Can you send over your typical timeline and rates?',
    receivedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    isRead: true,
    starred: false,
  },
]

function getLocalSubmissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore
  }
  return defaultSeedSubmissions
}

function saveLocalSubmissions(items) {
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

export async function saveSubmission(entry) {
  let submissionId = `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
  const receivedAt = new Date().toISOString()

  // Save to Supabase when configured
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert([
          {
            name: entry.name || 'Anonymous',
            email: entry.email || '',
            project_type: entry.projectType || 'General Inquiry',
            message: entry.message || '',
            is_read: false,
            starred: false,
          },
        ])
        .select('id, created_at')
        .maybeSingle()

      if (!error && data?.id) {
        submissionId = data.id
      }
    }
  } catch {
    // fallback to local inbox storage
  }

  const newSubmission = {
    id: submissionId,
    name: entry.name || 'Anonymous',
    email: entry.email || '',
    projectType: entry.projectType || 'General Inquiry',
    message: entry.message || '',
    receivedAt,
    isRead: false,
    starred: false,
  }

  const local = getLocalSubmissions()
  const updated = [newSubmission, ...local]
  saveLocalSubmissions(updated)
  emitPortfolioDataChange('inquiries')
  return newSubmission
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
