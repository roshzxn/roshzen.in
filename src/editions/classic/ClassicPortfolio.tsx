import { useCallback, useState } from 'react'
import { Terminal } from 'lucide-react'
import ClassicNavbar from './ClassicNavbar'
import ClassicHero from './ClassicHero'
import ClassicAbout from './ClassicAbout'
import ClassicSkills from './ClassicSkills'
import ClassicProjects from './ClassicProject'
import ClassicCertificates, { type CertificateItem } from './ClassicCertificates'
import ClassicJourney from './ClassicJourney'
import ClassicServices from './ClassicServices'
import ClassicContact from './ClassicContact'
import ClassicFooter from './ClassicFooter'
import ClassicCustomCursor from './ClassicCustomCursor'
import ClassicScrollIndicator from './ClassicScrollIndicator'
import ClassicBackToTop from './ClassicBackToTop'
import ClassicTerminalDrawer from './ClassicTerminalDrawer'
import MouseSpotlight from '../../components/MouseSpotlight'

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
import type { Project } from '../../types/portfolio'
import './classic.css'

interface ClassicPortfolioProps {
  activeProjects: Project[]
  dynamicCertificates: CertificateItem[]
  hasCertificates: boolean
}

export default function ClassicPortfolio({
  activeProjects,
  dynamicCertificates,
  hasCertificates,
}: ClassicPortfolioProps) {
  const [terminalOpen, setTerminalOpen] = useState(false)

  const handleOpenTerminal = useCallback(() => setTerminalOpen(true), [])
  const handleCloseTerminal = useCallback(() => setTerminalOpen(false), [])

  return (
    <>
      <div className="app-background" aria-hidden="true">
        <div className="site-backdrop" />
        <div className="tech-grid" />
      </div>

      <ClassicCustomCursor />
      <ClassicScrollIndicator />
      <ClassicBackToTop />
      <MouseSpotlight />

      <div className="relative z-10">
        <ClassicNavbar hasCertificates={hasCertificates} onOpenTerminal={handleOpenTerminal} />
        <main>
          <ClassicHero
            heroStats={heroStats}
            techBadges={techBadges}
            onOpenTerminal={handleOpenTerminal}
          />
          <ClassicProjects projects={activeProjects} />
          <ClassicSkills skillGroups={skillGroups} />
          <ClassicAbout highlights={profileHighlights} principles={designPrinciples} />
          {hasCertificates && <ClassicCertificates certificates={dynamicCertificates} />}
          <ClassicJourney journey={journey} />
          <ClassicServices services={services} />
          <ClassicContact socialLinks={socialLinks} />
        </main>
        <ClassicFooter socialLinks={socialLinks} />
      </div>

      {/* Floating CLI launch button for quick terminal access without cluttering Hero */}
      {!terminalOpen && (
        <button
          type="button"
          onClick={handleOpenTerminal}
          className="fixed bottom-4 left-4 sm:bottom-8 sm:left-8 z-50 inline-flex items-center gap-2 rounded-full border border-[rgba(var(--portfolio-accent-rgb,45,212,191),0.35)] bg-[#10141A] px-3.5 py-2.5 font-mono text-xs font-semibold text-[#E8EDF2] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--portfolio-accent,#2DD4BF)] hover:text-[var(--portfolio-accent,#2DD4BF)] cursor-pointer"
          aria-label="Open interactive terminal"
          title="Open Terminal (press t)"
        >
          <Terminal size={15} className="text-[var(--portfolio-accent,#2DD4BF)]" />
          <span>CLI</span>
        </button>
      )}

      <ClassicTerminalDrawer
        isOpen={terminalOpen}
        onOpen={handleOpenTerminal}
        onClose={handleCloseTerminal}
      />
    </>
  )
}
