import { useState, useEffect, useCallback, useMemo, lazy, Suspense, useRef } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import ClassicPortfolio from './editions/classic/ClassicPortfolio'
import ClassicPreloader from './editions/classic/ClassicPreloader'

import { AuthProvider } from './private-links/context/AuthContext'
import {
  applyPortfolioTheme,
  getStoredTheme,
  isSpiderverseTheme,
} from './utils/portfolioTheme'
import {
  PORTFOLIO_DATA_EVENT,
  SWITCH_EDITION_EVENT,
  setPendingAdminTab,
  type PortfolioUiEdition,
  type SwitchEditionTarget,
} from './utils/portfolioEvents'
import { fetchCertificates } from './private-links/lib/certificateService'
import {
  fetchProjects,
  getStoredCustomProjectsEnabled,
  fetchCustomProjectsEnabled,
} from './private-links/lib/projectService'

import { useGitHubReleases } from './hooks/useGitHubReleases'
import { enrichProjectsWithReleases } from './utils/githubReleases'
import { projects as initialProjects } from './data/portfolio'
import { defaultCertificates } from './data/certificates'
import type { Project } from './types/portfolio'
import type { CertificateItem } from './editions/classic/ClassicCertificates'

const SpiderversePortfolio = lazy(() => import('./editions/spiderverse/SpiderversePortfolio'))
const LinkTreePublic = lazy(() => import('./private-links/components/LinkTreePublic'))
const AdminDashboard = lazy(() => import('./private-links/components/AdminDashboard'))
const Login = lazy(() => import('./private-links/components/Login'))
const ProtectedRoute = lazy(() => import('./private-links/components/ProtectedRoute'))

type RouteMode = 'portfolio' | 'links' | 'admin' | 'login'

function resolveRouteFromLocation(): { mode: RouteMode; pendingTab: string } {
  if (typeof window === 'undefined') return { mode: 'portfolio', pendingTab: '' }
  const hash = window.location.hash
  const path = window.location.pathname

  if (hash === '#links' || path === '/links' || path === '/private-links') {
    return { mode: 'links', pendingTab: '' }
  }
  if (
    hash === '#admin' ||
    hash.startsWith('#admin/') ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/private-links/admin'
  ) {
    const subTab = hash.startsWith('#admin/')
      ? hash.slice('#admin/'.length)
      : path.startsWith('/admin/')
      ? path.slice('/admin/'.length)
      : ''
    return { mode: 'admin', pendingTab: subTab }
  }
  if (hash === '#login' || path === '/login' || path === '/private-links/login') {
    return { mode: 'login', pendingTab: '' }
  }
  return { mode: 'portfolio', pendingTab: '' }
}

function App() {
  const [routeMode, setRouteMode] = useState<RouteMode>(() => {
    const resolved = resolveRouteFromLocation()
    if (resolved.pendingTab) setPendingAdminTab(resolved.pendingTab)
    return resolved.mode
  })
  const [uiEdition, setUiEdition] = useState<PortfolioUiEdition>('classic')
  const [breachState, setBreachState] = useState<'to-spiderverse' | 'to-classic' | null>(null)
  const [dynamicProjects, setDynamicProjects] = useState<Project[]>(initialProjects as Project[])
  const [dynamicCertificates, setDynamicCertificates] = useState<CertificateItem[]>(
    defaultCertificates as CertificateItem[]
  )
  const [customProjectsEnabled, setCustomProjectsEnabled] = useState<boolean>(() =>
    getStoredCustomProjectsEnabled()
  )

  const uiEditionRef = useRef<PortfolioUiEdition>('classic')
  const classicThemeRef = useRef<string>('default')
  const breachTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadPortfolioData = useCallback(async () => {
    try {
      const [certs, projs, customFlag] = await Promise.all([
        fetchCertificates(),
        fetchProjects(),
        fetchCustomProjectsEnabled(),
      ])
      if (Array.isArray(certs)) setDynamicCertificates(certs)
      if (Array.isArray(projs) && projs.length > 0) setDynamicProjects(projs)
      if (typeof customFlag === 'boolean') setCustomProjectsEnabled(customFlag)
    } catch {
      // fallback to initial
    }
  }, [])

  useEffect(() => {
    loadPortfolioData()
  }, [loadPortfolioData])

  useEffect(() => {
    function handleSettingsChange(e: Event) {
      const customEvent = e as CustomEvent<{ customProjectsEnabled?: boolean }>
      if (typeof customEvent.detail?.customProjectsEnabled === 'boolean') {
        setCustomProjectsEnabled(customEvent.detail.customProjectsEnabled)
      }
    }

    function handleDataChange() {
      loadPortfolioData()
    }

    window.addEventListener('portfolio-projects-settings-change', handleSettingsChange)
    window.addEventListener(PORTFOLIO_DATA_EVENT, handleDataChange)
    return () => {
      window.removeEventListener('portfolio-projects-settings-change', handleSettingsChange)
      window.removeEventListener(PORTFOLIO_DATA_EVENT, handleDataChange)
    }
  }, [loadPortfolioData])

  // Track user's classic theme choice whenever in classic mode
  useEffect(() => {
    const handleThemeSync = (e: Event) => {
      const theme = (e as CustomEvent<{ theme?: string }>).detail?.theme
      if (theme && uiEditionRef.current === 'classic' && !isSpiderverseTheme(theme)) {
        classicThemeRef.current = theme
      }
    }
    window.addEventListener('portfolio-theme-change', handleThemeSync)
    return () => window.removeEventListener('portfolio-theme-change', handleThemeSync)
  }, [])

  // Handle terminal `switch` command (session-only; fresh reload starts in Classic Main)
  useEffect(() => {
    const handleSwitchEdition = (e: Event) => {
      const target =
        (e as CustomEvent<{ target?: SwitchEditionTarget }>).detail?.target || 'toggle'
      const current = uiEditionRef.current
      const next: PortfolioUiEdition =
        target === 'toggle'
          ? current === 'classic'
            ? 'spiderverse'
            : 'classic'
          : target

      if (next === current) return

      if (next === 'spiderverse') {
        const currentTheme = getStoredTheme()
        if (!isSpiderverseTheme(currentTheme)) {
          classicThemeRef.current = currentTheme
        }
        uiEditionRef.current = 'spiderverse'
        document.documentElement.dataset.uiEdition = 'spiderverse'
        applyPortfolioTheme('spiderverse')
        setUiEdition('spiderverse')
        setBreachState('to-spiderverse')
      } else {
        uiEditionRef.current = 'classic'
        document.documentElement.dataset.uiEdition = 'classic'
        applyPortfolioTheme(classicThemeRef.current || 'default')
        setUiEdition('classic')
        setBreachState('to-classic')
      }

      window.scrollTo({ top: 0, behavior: 'auto' })
      if (breachTimerRef.current) clearTimeout(breachTimerRef.current)
      breachTimerRef.current = setTimeout(() => setBreachState(null), 550)
    }

    window.addEventListener(SWITCH_EDITION_EVENT, handleSwitchEdition)
    return () => {
      window.removeEventListener(SWITCH_EDITION_EVENT, handleSwitchEdition)
      if (breachTimerRef.current) clearTimeout(breachTimerRef.current)
    }
  }, [])

  const updateRoute = useCallback((nextMode: RouteMode, urlPath: string) => {
    setRouteMode(nextMode)
    if (typeof window !== 'undefined' && (window.location.pathname !== urlPath || window.location.hash)) {
      window.history.replaceState({}, '', urlPath)
    }
  }, [])

  const handleLoginSuccess = useCallback(() => {
    updateRoute('admin', '/admin')
  }, [updateRoute])

  const handleRedirectToLogin = useCallback(() => {
    updateRoute('login', '/login')
  }, [updateRoute])

  const handleLogout = useCallback(() => {
    updateRoute('links', '/links')
  }, [updateRoute])

  useEffect(() => {
    function handleRouteCheck() {
      const resolved = resolveRouteFromLocation()
      if (resolved.pendingTab) setPendingAdminTab(resolved.pendingTab)
      setRouteMode(resolved.mode)
    }

    const stored = getStoredTheme()
    const initialClassicTheme = isSpiderverseTheme(stored) ? 'default' : stored
    classicThemeRef.current = initialClassicTheme
    uiEditionRef.current = 'classic'
    document.documentElement.dataset.uiEdition = 'classic'
    applyPortfolioTheme(initialClassicTheme)

    window.addEventListener('hashchange', handleRouteCheck)
    window.addEventListener('popstate', handleRouteCheck)

    return () => {
      window.removeEventListener('hashchange', handleRouteCheck)
      window.removeEventListener('popstate', handleRouteCheck)
    }
  }, [])

  const releases = useGitHubReleases()

  const activeProjects = useMemo(() => {
    const filtered = customProjectsEnabled
      ? dynamicProjects.filter((p) => p.is_active !== false)
      : dynamicProjects.filter((p) => p.is_active !== false && p.is_custom !== true)
    return enrichProjectsWithReleases(filtered, releases)
  }, [customProjectsEnabled, dynamicProjects, releases])
  const hasCertificates = dynamicCertificates.some((c) => c.is_active !== false)

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
      <div
        className={`relative isolate min-h-screen overflow-x-clip ${
          uiEdition === 'spiderverse'
            ? 'bg-[var(--portfolio-bg-solid,#07060d)] text-slate-100'
            : 'bg-[#08090c] text-[#f5f6f8]'
        }`}
      >
        {routeMode === 'portfolio' && <ClassicPreloader />}

        {/* Dimensional Portal Rift Overlay on `switch` */}
        <AnimatePresence>
          {breachState && (
            <motion.div
              key={breachState}
              initial={{ opacity: 0.95 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-[100001] flex items-center justify-center pointer-events-none bg-[#07060d]/90 backdrop-blur-md"
              aria-hidden="true"
            >
              <div className="border-2 border-[#00f0ff] bg-[#120d1d] px-6 py-3 font-mono text-xs sm:text-sm font-black uppercase tracking-[0.22em] text-[#ffe600] shadow-[5px_5px_0px_#ff1e56]">
                {breachState === 'to-spiderverse'
                  ? 'DIMENSIONAL RIFT // ENTERING EARTH-1610'
                  : 'PORTAL COLLAPSE // RESTORING MAIN PORTFOLIO'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Secret / Private Routing Switch */}
        {routeMode === 'links' && (
          <div className="relative z-10">
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#050508] text-xs font-mono text-slate-400">
                  Loading LinkHub...
                </div>
              }
            >
              <LinkTreePublic />
            </Suspense>
          </div>
        )}

        {routeMode === 'login' && (
          <div className="relative z-10">
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#050508] text-xs font-mono text-slate-400">
                  Loading Login...
                </div>
              }
            >
              <Login onLoginSuccess={handleLoginSuccess} />
            </Suspense>
          </div>
        )}

        {routeMode === 'admin' && (
          <div className="relative z-10">
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#050508] text-xs font-mono text-slate-400">
                  Loading Admin Console...
                </div>
              }
            >
              <ProtectedRoute onRedirectToLogin={handleRedirectToLogin}>
                <AdminDashboard onLogout={handleLogout} />
              </ProtectedRoute>
            </Suspense>
          </div>
        )}

        {routeMode === 'portfolio' && uiEdition === 'classic' && (
          <ClassicPortfolio
            activeProjects={activeProjects}
            dynamicCertificates={dynamicCertificates}
            hasCertificates={hasCertificates}
            releases={releases}
          />
        )}

        {routeMode === 'portfolio' && uiEdition === 'spiderverse' && (
          <Suspense
            fallback={
              <div className="min-h-screen flex items-center justify-center bg-[#07060d] font-mono text-xs uppercase tracking-widest text-[#00f0ff]">
                Opening Earth-1610 Rift...
              </div>
            }
          >
            <SpiderversePortfolio
              activeProjects={activeProjects}
              dynamicCertificates={dynamicCertificates}
              hasCertificates={hasCertificates}
            />
          </Suspense>
        )}
      </div>
      </AuthProvider>
    </MotionConfig>
  )
}

export default App
