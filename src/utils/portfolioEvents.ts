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

export type PortfolioUiEdition = 'classic' | 'spiderverse'
export type SwitchEditionTarget = PortfolioUiEdition | 'toggle'

export const ADMIN_TAB_STORAGE_KEY = 'roshzen_admin_tab'
export const PORTFOLIO_DATA_EVENT = 'portfolio-data-change'
export const OPEN_TERMINAL_EVENT = 'roshzen-open-terminal'
export const NAVIGATE_SECTION_EVENT = 'roshzen-navigate-section'
export const SWITCH_EDITION_EVENT = 'roshzen-switch-edition'

export function openHoloTerminal(): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(new CustomEvent(OPEN_TERMINAL_EVENT))
  } catch {
    // Ignore
  }
}

export function navigatePortfolioSection(sectionId: string): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(new CustomEvent(NAVIGATE_SECTION_EVENT, { detail: { sectionId } }))
  } catch {
    // Ignore
  }
}

export function switchPortfolioEdition(target: SwitchEditionTarget = 'toggle'): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(new CustomEvent(SWITCH_EDITION_EVENT, { detail: { target } }))
  } catch {
    // Ignore
  }
}
const LOCAL_OVERRIDE_PREFIX = 'roshzen_local_override_'
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ALL_SCOPES: PortfolioDataScope[] = ['projects', 'certificates', 'links', 'profile', 'inquiries']
const activeLocalOverrides = new Set<PortfolioDataScope>()

function purgeLegacyLocalOverrideStorage(scope?: PortfolioDataScope): void {
  if (typeof window === 'undefined') return
  try {
    const scopesToClear = !scope || scope === 'all' ? ALL_SCOPES : [scope]
    scopesToClear.forEach((s) => localStorage.removeItem(`${LOCAL_OVERRIDE_PREFIX}${s}`))
  } catch {
    // Ignore
  }
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value)
}

export function markLocalOverride(scope: PortfolioDataScope): void {
  if (scope === 'all') {
    ALL_SCOPES.forEach((s) => activeLocalOverrides.add(s))
  } else {
    activeLocalOverrides.add(scope)
  }
  purgeLegacyLocalOverrideStorage(scope)
}

export function clearLocalOverride(scope: PortfolioDataScope): void {
  if (scope === 'all') {
    activeLocalOverrides.clear()
  } else {
    activeLocalOverrides.delete(scope)
  }
  purgeLegacyLocalOverrideStorage(scope)
}

export function hasLocalOverride(scope: PortfolioDataScope): boolean {
  purgeLegacyLocalOverrideStorage(scope)
  if (scope === 'all') {
    return activeLocalOverrides.size > 0
  }
  return activeLocalOverrides.has(scope)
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
