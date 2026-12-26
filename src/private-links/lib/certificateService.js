import { supabase } from './supabaseClient'
import { requireVerifiedAdmin } from './supabaseService'
import { defaultCertificates } from '../../data/certificates'
import {
  emitPortfolioDataChange,
  hasLocalOverride,
  isUuid,
  markLocalOverride,
  clearLocalOverride,
} from '../../utils/portfolioEvents'
import { sanitizeSafeUrl } from '../../utils/urlUtils'

const STORAGE_KEY = 'roshzen_certificates'

function getLocalCertificates() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed
          .filter((c) => c && typeof c === 'object' && !Array.isArray(c) && typeof c.title === 'string')
          .map(normalizeCert)
      }
    }
  } catch {
    // ignore parse error
  }
  return defaultCertificates
}

function saveLocalCertificates(certs) {
  try {
    const sanitized = Array.isArray(certs) ? certs.map(normalizeCert) : []
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized))
  } catch {
    // ignore storage quota error
  }
}

function normalizeCert(item) {
  const safeImage = sanitizeSafeUrl(
    item.certificateImage || item.certificate_image || item.image_url,
    { allowRelative: true }
  )
  const safeView = sanitizeSafeUrl(item.viewUrl || item.view_url, { allowRelative: true }) || safeImage
  const safeVerify = sanitizeSafeUrl(item.verifyUrl || item.verify_url || item.credential_url, {
    allowRelative: true,
  })
  return {
    id: item.id || `cert-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title: typeof item.title === 'string' ? item.title : '',
    issuer: typeof item.issuer === 'string' ? item.issuer : '',
    date: item.date || item.issue_date || '',
    credentialId: item.credentialId || item.credential_id || '',
    about: item.about || item.description || '',
    skills: Array.isArray(item.skills)
      ? item.skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof item.skills === 'string'
      ? item.skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    certificateImage: safeImage,
    viewUrl: safeView,
    verifyUrl: safeVerify,
    is_active: item.is_active ?? true,
    featured: item.featured ?? false,
    position: Number(item.position) || 0,
  }
}

export async function fetchCertificates() {
  if (!hasLocalOverride('certificates') && supabase) {
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('position', { ascending: true })

      if (!error && Array.isArray(data)) {
        const normalized = data.map(normalizeCert)
        saveLocalCertificates(normalized)
        return normalized
      }
    } catch {
      // Network or table missing fallback
    }
  }

  const local = getLocalCertificates()
  return local.map(normalizeCert).sort((a, b) => (a.position || 0) - (b.position || 0))
}

export async function createCertificate(certPayload) {
  const adminUser = await requireVerifiedAdmin()

  const newCert = normalizeCert({
    ...certPayload,
    id: `cert-${Date.now()}`,
  })

  const { data, error } = await supabase
    .from('certificates')
    .insert([
      {
        user_id: adminUser.id,
        title: newCert.title,
        issuer: newCert.issuer,
        issue_date: newCert.date,
        credential_id: newCert.credentialId,
        about: newCert.about,
        skills: newCert.skills,
        certificate_image: newCert.certificateImage,
        view_url: newCert.viewUrl,
        verify_url: newCert.verifyUrl,
        is_active: newCert.is_active,
        featured: newCert.featured,
        position: newCert.position,
      },
    ])
    .select()

  if (error || !data?.[0]) {
    throw new Error(error?.message || 'Failed to create certificate in database.')
  }

  const saved = normalizeCert(data[0])
  const local = getLocalCertificates()
  saveLocalCertificates([...local, saved])
  clearLocalOverride('certificates')
  emitPortfolioDataChange('certificates')
  return saved
}

export async function updateCertificate(id, updates) {
  const adminUser = await requireVerifiedAdmin()
  const currentList = getLocalCertificates()

  const dbPayload = {
    updated_at: new Date().toISOString(),
  }
  if (updates.title !== undefined) dbPayload.title = String(updates.title)
  if (updates.issuer !== undefined) dbPayload.issuer = String(updates.issuer)
  if (updates.date !== undefined) dbPayload.issue_date = String(updates.date)
  if (updates.credentialId !== undefined) dbPayload.credential_id = String(updates.credentialId)
  if (updates.about !== undefined) dbPayload.about = String(updates.about)
  if (updates.skills !== undefined) {
    dbPayload.skills = Array.isArray(updates.skills)
      ? updates.skills.map((s) => String(s).trim()).filter(Boolean)
      : String(updates.skills).split(',').map((s) => s.trim()).filter(Boolean)
  }
  if (updates.certificateImage !== undefined) {
    dbPayload.certificate_image = sanitizeSafeUrl(updates.certificateImage, { allowRelative: true })
  }
  if (updates.viewUrl !== undefined) {
    dbPayload.view_url = sanitizeSafeUrl(updates.viewUrl, { allowRelative: true })
  }
  if (updates.verifyUrl !== undefined) {
    dbPayload.verify_url = sanitizeSafeUrl(updates.verifyUrl, { allowRelative: true })
  }
  if (updates.is_active !== undefined) dbPayload.is_active = Boolean(updates.is_active)
  if (updates.featured !== undefined) dbPayload.featured = Boolean(updates.featured)
  if (updates.position !== undefined) dbPayload.position = Number(updates.position) || 0

  let res
  if (isUuid(id)) {
    res = await supabase.from('certificates').update(dbPayload).eq('id', id).select()
  } else {
    const trustedBase = defaultCertificates.find((c) => c.id === id) || {}
    const merged = normalizeCert({ ...trustedBase, ...updates, id })
    res = await supabase
      .from('certificates')
      .insert([
        {
          user_id: adminUser.id,
          title: merged.title,
          issuer: merged.issuer,
          issue_date: merged.date,
          credential_id: merged.credentialId,
          about: merged.about,
          skills: merged.skills,
          certificate_image: merged.certificateImage,
          view_url: merged.viewUrl,
          verify_url: merged.verifyUrl,
          is_active: merged.is_active,
          featured: merged.featured,
          position: merged.position,
        },
      ])
      .select()
  }

  if (res.error || !res.data?.[0]) {
    throw new Error(res.error?.message || 'Failed to update certificate in database.')
  }

  const saved = normalizeCert(res.data[0])
  const updatedList = currentList.some((c) => c.id === id)
    ? currentList.map((c) => (c.id === id ? saved : c))
    : [...currentList, saved]
  saveLocalCertificates(updatedList)
  emitPortfolioDataChange('certificates')
  return saved
}

export async function deleteCertificate(id) {
  await requireVerifiedAdmin()

  if (isUuid(id)) {
    const { error } = await supabase.from('certificates').delete().eq('id', id)
    if (error) {
      throw new Error(error.message || 'Failed to delete certificate from database.')
    }
  } else {
    markLocalOverride('certificates')
  }

  const currentList = getLocalCertificates()
  const updatedList = currentList.filter((c) => c.id !== id)
  saveLocalCertificates(updatedList)
  emitPortfolioDataChange('certificates')
  return true
}

export async function reorderCertificates(orderedCerts) {
  await requireVerifiedAdmin()

  const normalized = orderedCerts.map((cert, index) => ({
    ...normalizeCert(cert),
    position: index + 1,
  }))

  const remoteCerts = normalized.filter((c) => isUuid(c.id))
  if (remoteCerts.length > 0) {
    const results = await Promise.all(
      remoteCerts.map((c) =>
        supabase
          .from('certificates')
          .update({ position: c.position, updated_at: new Date().toISOString() })
          .eq('id', c.id)
      )
    )
    const failed = results.find((r) => r.error)
    if (failed?.error) {
      throw new Error(failed.error.message || 'Failed to reorder certificates in database.')
    }
  }

  if (remoteCerts.length !== normalized.length) {
    markLocalOverride('certificates')
  }
  saveLocalCertificates(normalized)
  emitPortfolioDataChange('certificates')
  return normalized
}
