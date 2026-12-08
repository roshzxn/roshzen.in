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
  return (
    <>
      <div className="app-background" aria-hidden="true">
        <div className="site-backdrop" />
        <div className="tech-grid" />
        <div className="scanline" />
      </div>

      <ClassicCustomCursor />
      <ClassicScrollIndicator />
      <ClassicBackToTop />
      <MouseSpotlight />

      <div className="relative z-10">
        <ClassicNavbar hasCertificates={hasCertificates} />
        <main>
          <ClassicHero heroStats={heroStats} techBadges={techBadges} />
          <ClassicAbout highlights={profileHighlights} principles={designPrinciples} />
          <ClassicSkills skillGroups={skillGroups} />
          <ClassicProjects projects={activeProjects} />
          {hasCertificates && <ClassicCertificates certificates={dynamicCertificates} />}
          <ClassicJourney journey={journey} />
          <ClassicServices services={services} />
          <ClassicContact socialLinks={socialLinks} />
        </main>
        <ClassicFooter socialLinks={socialLinks} />
      </div>
    </>
  )
}
