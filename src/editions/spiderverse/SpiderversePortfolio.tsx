import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import SpiderverseNavbar from './SpiderverseNavbar'
import SpiderverseHero from './SpiderverseHero'
import SpiderverseAbout from './SpiderverseAbout'
import SpiderverseSkills from './SpiderverseSkills'
import SpiderverseProjects from './SpiderverseProject'
import SpiderverseCertificates, { type CertificateItem } from './SpiderverseCertificates'
import SpiderverseJourney from './SpiderverseJourney'
import SpiderverseServices from './SpiderverseServices'
import SpiderverseContact from './SpiderverseContact'
import SpiderverseFooter from './SpiderverseFooter'
import SpiderverseCustomCursor from './SpiderverseCustomCursor'
import SpiderverseScrollIndicator from './SpiderverseScrollIndicator'
import SpiderverseBackToTop from './SpiderverseBackToTop'
import MouseSpotlight from '../../components/MouseSpotlight'
import MultiverseBackdrop from './MultiverseBackdrop'
import IssueDock from './IssueDock'
import HoloTerminalDrawer from './HoloTerminalDrawer'

import {
  COMIC_ISSUES,
  type DimensionKey,
  type IssueId,
  type ViewMode,
} from '../../data/spiderverseIssues'
import {
  designPrinciples,
  heroStats,
  journey,
  profileHighlights,
  services,
  skillGroups,
  socialLinks,
  techBadges,
} from '../../data/portfolio'
import { NAVIGATE_SECTION_EVENT } from '../../utils/portfolioEvents'
import type { ThemePalette } from '../../utils/portfolioTheme'
import type { Project } from '../../types/portfolio'
import './spiderverse.css'

const SECTION_TO_ISSUE: Record<string, IssueId> = {
  home: 'origin',
  about: 'origin',
  skills: 'arsenal',
  services: 'arsenal',
  projects: 'projects',
  journey: 'timeline',
  certificates: 'timeline',
  contact: 'signal',
}

interface SpiderversePortfolioProps {
  activeProjects: Project[]
  dynamicCertificates: CertificateItem[]
  hasCertificates: boolean
}

export default function SpiderversePortfolio({
  activeProjects,
  dynamicCertificates,
  hasCertificates,
}: SpiderversePortfolioProps) {
  const [activeIssue, setActiveIssue] = useState<IssueId>('origin')
  const [viewMode, setViewMode] = useState<ViewMode>('spread')
  const [terminalOpen, setTerminalOpen] = useState(false)
  const [preselectedProjectType, setPreselectedProjectType] = useState<string | undefined>(undefined)
  const [portalFlash, setPortalFlash] = useState<{ dimension: string; codename: string } | null>(null)
  const portalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSelectIssue = useCallback(
    (issueId: IssueId) => {
      setActiveIssue(issueId)
      if (viewMode === 'spread') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [viewMode]
  )

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === 'spread' ? 'scroll' : 'spread'))
  }, [])

  const handleDimensionJump = useCallback((dim: DimensionKey, palette: ThemePalette) => {
    if (portalTimerRef.current) clearTimeout(portalTimerRef.current)
    setPortalFlash({
      dimension: palette.dimension || dim.toUpperCase(),
      codename: palette.codename || dim.toUpperCase(),
    })
    portalTimerRef.current = setTimeout(() => setPortalFlash(null), 1500)
  }, [])

  useEffect(() => {
    return () => {
      if (portalTimerRef.current) clearTimeout(portalTimerRef.current)
    }
  }, [])

  const handleRequestBuild = useCallback(
    (projectType: string) => {
      setPreselectedProjectType(projectType)
      handleSelectIssue('signal')
      if (viewMode === 'scroll') {
        setTimeout(() => {
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 60)
      }
    },
    [handleSelectIssue, viewMode]
  )

  useEffect(() => {
    const handleNavigateSection = (e: Event) => {
      const sectionId = (e as CustomEvent<{ sectionId?: string }>).detail?.sectionId
      if (!sectionId) return
      const mapped = SECTION_TO_ISSUE[sectionId.toLowerCase()]
      if (mapped) {
        setActiveIssue(mapped)
      }
    }
    window.addEventListener(NAVIGATE_SECTION_EVENT, handleNavigateSection)
    return () => window.removeEventListener(NAVIGATE_SECTION_EVENT, handleNavigateSection)
  }, [])

  useEffect(() => {
    if (viewMode !== 'spread' || terminalOpen) return undefined

    const handleKeyNav = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const activeEl = document.activeElement as HTMLElement | null
      const tag = activeEl?.tagName?.toUpperCase()
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        activeEl?.isContentEditable ||
        document.querySelector('[role="dialog"]')
      ) {
        return
      }

      const idx = COMIC_ISSUES.findIndex((i) => i.id === activeIssue)
      if (idx === -1) return
      if (e.key === 'ArrowRight' && idx < COMIC_ISSUES.length - 1) {
        handleSelectIssue(COMIC_ISSUES[idx + 1].id)
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        handleSelectIssue(COMIC_ISSUES[idx - 1].id)
      }
    }

    window.addEventListener('keydown', handleKeyNav)
    return () => window.removeEventListener('keydown', handleKeyNav)
  }, [viewMode, terminalOpen, activeIssue, handleSelectIssue])

  const renderIssueContent = (issueId: IssueId) => {
    switch (issueId) {
      case 'origin':
        return (
          <>
            <SpiderverseHero
              heroStats={heroStats}
              techBadges={techBadges}
              onSelectIssue={handleSelectIssue}
              onOpenTerminal={() => setTerminalOpen(true)}
              onDimensionJump={handleDimensionJump}
            />
            <SpiderverseAbout highlights={profileHighlights} principles={designPrinciples} />
          </>
        )
      case 'arsenal':
        return (
          <>
            <SpiderverseSkills skillGroups={skillGroups} />
            <SpiderverseServices services={services} onRequestBuild={handleRequestBuild} />
          </>
        )
      case 'projects':
        return <SpiderverseProjects projects={activeProjects} />
      case 'timeline':
        return (
          <>
            <SpiderverseJourney journey={journey} />
            {hasCertificates && <SpiderverseCertificates certificates={dynamicCertificates} />}
          </>
        )
      case 'signal':
        return (
          <SpiderverseContact
            socialLinks={socialLinks}
            preselectedProjectType={preselectedProjectType}
          />
        )
    }
  }

  return (
    <>
      <MultiverseBackdrop />
      <SpiderverseCustomCursor />
      {viewMode === 'scroll' && (
        <>
          <SpiderverseScrollIndicator />
          <SpiderverseBackToTop />
        </>
      )}
      <MouseSpotlight />

      <AnimatePresence>
        {portalFlash && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 right-4 z-[85] pointer-events-none"
          >
            <div className="comic-badge px-4 py-1.5 font-mono text-xs uppercase tracking-wider">
              <span>PORTAL JUMP → {portalFlash.dimension} // {portalFlash.codename}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10">
        <SpiderverseNavbar
          activeIssue={activeIssue}
          onSelectIssue={handleSelectIssue}
          viewMode={viewMode}
          onToggleViewMode={handleToggleViewMode}
          onOpenTerminal={() => setTerminalOpen(true)}
          onDimensionJump={handleDimensionJump}
        />

        {viewMode === 'spread' ? (
          <main className="min-h-[calc(100vh-80px)] pb-24 sm:pb-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIssue}
                initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(2px)' }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {renderIssueContent(activeIssue)}
              </motion.div>
            </AnimatePresence>
          </main>
        ) : (
          <main>
            <SpiderverseHero
              heroStats={heroStats}
              techBadges={techBadges}
              onSelectIssue={handleSelectIssue}
              onOpenTerminal={() => setTerminalOpen(true)}
              onDimensionJump={handleDimensionJump}
            />
            <SpiderverseAbout highlights={profileHighlights} principles={designPrinciples} />
            <SpiderverseSkills skillGroups={skillGroups} />
            <SpiderverseServices services={services} onRequestBuild={handleRequestBuild} />
            <SpiderverseProjects projects={activeProjects} />
            <SpiderverseJourney journey={journey} />
            {hasCertificates && <SpiderverseCertificates certificates={dynamicCertificates} />}
            <SpiderverseContact
              socialLinks={socialLinks}
              preselectedProjectType={preselectedProjectType}
            />
          </main>
        )}

        <SpiderverseFooter socialLinks={socialLinks} extraBottomSpace={viewMode === 'spread'} />

        {viewMode === 'spread' && (
          <IssueDock
            activeIssue={activeIssue}
            onSelectIssue={handleSelectIssue}
            onOpenTerminal={() => setTerminalOpen(true)}
          />
        )}

        <HoloTerminalDrawer
          isOpen={terminalOpen}
          onOpen={() => setTerminalOpen(true)}
          onClose={() => setTerminalOpen(false)}
        />
      </div>
    </>
  )
}
