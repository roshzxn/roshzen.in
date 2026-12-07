import { useState, useEffect, useCallback, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Project'
import Certificates from './components/Certificates'
import Journey from './components/Journey'
import Services from './components/Services'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'
import ScrollIndicator from './components/ScrollIndicator'
import BackToTop from './components/BackToTop'
import Preloader from './components/Preloader'
import MouseSpotlight from './components/MouseSpotlight'

import { AuthProvider } from './private-links/context/AuthContext'
import { applyPortfolioTheme, getStoredTheme } from './utils/portfolioTheme'

const LinkTreePublic = lazy(() => import('./private-links/components/LinkTreePublic'))
const AdminDashboard = lazy(() => import('./private-links/components/AdminDashboard'))
const Login = lazy(() => import('./private-links/components/Login'))
const ProtectedRoute = lazy(() => import('./private-links/components/ProtectedRoute'))
import { PORTFOLIO_DATA_EVENT, setPendingAdminTab } from './utils/portfolioEvents'
import { fetchCertificates } from './private-links/lib/certificateService'
import {
  fetchProjects,
  getStoredCustomProjectsEnabled,
  fetchCustomProjectsEnabled,
} from './private-links/lib/projectService'

import {
  designPrinciples,
  heroStats,
  journey,
  profileHighlights,
  projects as initialProjects,
  services,
  skillGroups,
  socialLinks,
  techBadges,
} from './data/portfolio'
import { defaultCertificates } from './data/certificates'
import type { Project } from './types/portfolio'
import type { CertificateItem } from './components/Certificates'
import './App.css'

interface PortfolioMainContentProps {
  dynamicProjects: Project[]
  dynamicCertificates: CertificateItem[]
  customProjectsEnabled: boolean
}

function PortfolioMainContent({
  dynamicProjects,
  dynamicCertificates,
  customProjectsEnabled,
}: PortfolioMainContentProps) {
  const activeProjects = customProjectsEnabled
    ? dynamicProjects.filter((p) => p.is_active !== false)
    : dynamicProjects.filter((p) => p.is_active !== false && p.is_custom !== true)
  const hasCertificates = dynamicCertificates.some((c) => c.is_active !== false)

  return (
    <>
      <Navbar hasCertificates={hasCertificates} />
      <main>
        <Hero heroStats={heroStats} techBadges={techBadges} />
        <About highlights={profileHighlights} principles={designPrinciples} />
        <Skills skillGroups={skillGroups} />
        <Projects projects={activeProjects} />
        {hasCertificates && <Certificates certificates={dynamicCertificates} />}
        <Journey journey={journey} />
        <Services services={services} />
        <Contact socialLinks={socialLinks} />
      </main>
      <Footer socialLinks={socialLinks} />
    </>
  )
}

type RouteMode = 'portfolio' | 'links' | 'admin' | 'login'

function App() {
  const [routeMode, setRouteMode] = useState<RouteMode>('portfolio')
  const [dynamicProjects, setDynamicProjects] = useState<Project[]>(initialProjects as Project[])
  const [dynamicCertificates, setDynamicCertificates] = useState<CertificateItem[]>(defaultCertificates as CertificateItem[])
  const [customProjectsEnabled, setCustomProjectsEnabled] = useState<boolean>(() =>
    getStoredCustomProjectsEnabled()
  )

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

  useEffect(() => {
    function handleRouteCheck() {
      const hash = window.location.hash
      const path = window.location.pathname

      if (hash === '#links' || path === '/links' || path === '/private-links') {
        setRouteMode('links')
      } else if (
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
        if (subTab) setPendingAdminTab(subTab)
        setRouteMode('admin')
      } else if (hash === '#login' || path === '/login' || path === '/private-links/login') {
        setRouteMode('login')
      } else {
        setRouteMode('portfolio')
      }
    }

    applyPortfolioTheme(getStoredTheme())
    handleRouteCheck()
    window.addEventListener('hashchange', handleRouteCheck)
    window.addEventListener('popstate', handleRouteCheck)

    return () => {
      window.removeEventListener('hashchange', handleRouteCheck)
      window.removeEventListener('popstate', handleRouteCheck)
    }
  }, [])

  return (
    <AuthProvider>
      <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--portfolio-bg-solid,#07060d)] text-slate-100">
        {routeMode === 'portfolio' && <Preloader />}

        <div className="app-background" aria-hidden="true">
          <div className="site-backdrop" />
          <div className="tech-grid" />
          <div className="binary-field">
            <span>EARTH-1610 // MILES // DIMENSION SYNC</span>
            <span>E-65 // SPIDER-GWEN // MULTIVERSE</span>
            <span>ROSHZEN.EXE // ANYONE CAN WEAR THE MASK</span>
            <span>E-928 // NUEVA YORK // ANOMALY DETECTED</span>
            <span>THWIP! // PORTAL OVERRIDE // ACTIVE</span>
            <span>CODE • DESIGN • MULTIVERSE // E-1610</span>
          </div>
          <div className="scanline" />
        </div>

        <CustomCursor />
        <ScrollIndicator />
        <BackToTop />
        <MouseSpotlight />

        {/* Secret / Private Routing Switch */}
        <div className="relative z-10">
          {routeMode === 'links' && (
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#050508] text-xs font-mono text-slate-400">
                  Loading LinkHub...
                </div>
              }
            >
              <LinkTreePublic />
            </Suspense>
          )}

          {routeMode === 'login' && (
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#050508] text-xs font-mono text-slate-400">
                  Loading Login...
                </div>
              }
            >
              <Login onLoginSuccess={() => setRouteMode('admin')} />
            </Suspense>
          )}

          {routeMode === 'admin' && (
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#050508] text-xs font-mono text-slate-400">
                  Loading Admin Console...
                </div>
              }
            >
              <ProtectedRoute onRedirectToLogin={() => setRouteMode('login')}>
                <AdminDashboard onLogout={() => setRouteMode('links')} />
              </ProtectedRoute>
            </Suspense>
          )}

          {routeMode === 'portfolio' && (
            <PortfolioMainContent
              dynamicProjects={dynamicProjects}
              dynamicCertificates={dynamicCertificates}
              customProjectsEnabled={customProjectsEnabled}
            />
          )}
        </div>
      </div>
    </AuthProvider>
  )
}

export default App
