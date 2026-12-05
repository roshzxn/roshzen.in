/**
 * Shared live synchronization bus and Admin tab helpers across Terminal CLI, Admin CMS, and Portfolio views.
 */

export type PortfolioDataScope =
  | 'projects'
  | 'certificates'
  | 'links'
  | 'profile'
  | 'inquiries'
  | 'all'

export const ADMIN_TAB_STORAGE_KEY = 'roshzen_admin_tab'
export const PORTFOLIO_DATA_EVENT = 'portfolio-data-change'
const LOCAL_OVERRIDE_PREFIX = 'roshzen_local_override_'
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value)
}

export function markLocalOverride(scope: PortfolioDataScope): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(`${LOCAL_OVERRIDE_PREFIX}${scope}`, 'true')
  } catch {
    // Ignore
  }
}

export function clearLocalOverride(scope: PortfolioDataScope): void {
  if (typeof window === 'undefined') return
  try {
    if (scope === 'all') {
      ;['projects', 'certificates', 'links', 'profile', 'inquiries'].forEach((s) =>
        localStorage.removeItem(`${LOCAL_OVERRIDE_PREFIX}${s}`)
      )
    } else {
      localStorage.removeItem(`${LOCAL_OVERRIDE_PREFIX}${scope}`)
    }
  } catch {
    // Ignore
  }
}

export function hasLocalOverride(scope: PortfolioDataScope): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(`${LOCAL_OVERRIDE_PREFIX}${scope}`) === 'true'
  } catch {
    return false
  }
}

export function emitPortfolioDataChange(scope: PortfolioDataScope = 'all'): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(
      new CustomEvent(PORTFOLIO_DATA_EVENT, {
        detail: { scope, timestamp: Date.now() },
      })
    )
  } catch {
    // Ignore event dispatch errors in restricted environments
  }
}

export function setPendingAdminTab(tab?: string): void {
  if (typeof window === 'undefined') return
  try {
    if (tab) {
      sessionStorage.setItem(ADMIN_TAB_STORAGE_KEY, tab)
    } else {
      sessionStorage.removeItem(ADMIN_TAB_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function consumePendingAdminTab(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const tab = sessionStorage.getItem(ADMIN_TAB_STORAGE_KEY)
    if (tab) sessionStorage.removeItem(ADMIN_TAB_STORAGE_KEY)
    return tab
  } catch {
    return null
  }
}
