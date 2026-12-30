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
import type { ReleaseMap } from '../../utils/githubReleases'
import './classic.css'

interface ClassicPortfolioProps {
  activeProjects: Project[]
  dynamicCertificates: CertificateItem[]
  hasCertificates: boolean
  releases?: ReleaseMap
}

export default function ClassicPortfolio({
  activeProjects,
  dynamicCertificates,
  hasCertificates,
  releases,
}: ClassicPortfolioProps) {
  return (
    <>
      <div className="app-background" aria-hidden="true">
        <div className="site-backdrop" />
        <div className="binary-field">
          <span>01001100 10110010 00110101 11001010</span>
          <span>10100101 01101001 11010011 00011100</span>
          <span>00111010 11100100 01010111 10010001</span>
          <span>11001001 00010111 10110100 01101010</span>
          <span>01110100 10011011 01001010 11100001</span>
          <span>10010110 01100101 00101110 11010100</span>
        </div>
        <div className="grain-overlay" />
      </div>

      <ClassicCustomCursor />
      <ClassicScrollIndicator />
      <ClassicBackToTop />
      <MouseSpotlight />

      <div className="relative z-10">
        <ClassicNavbar hasCertificates={hasCertificates} />
        <main>
          <ClassicHero heroStats={heroStats} techBadges={techBadges} releases={releases} />
          <ClassicAbout highlights={profileHighlights} principles={designPrinciples} />
          <ClassicSkills skillGroups={skillGroups} projects={activeProjects} />
          <ClassicProjects projects={activeProjects} />
          {hasCertificates && <ClassicCertificates certificates={dynamicCertificates} />}
          <ClassicJourney
            journey={journey}
            indexLabel={hasCertificates ? '05' : '04'}
          />
          <ClassicServices
            services={services}
            projects={activeProjects}
            indexLabel={hasCertificates ? '06' : '05'}
          />
          <ClassicContact
            socialLinks={socialLinks}
            indexLabel={hasCertificates ? '07' : '06'}
          />
        </main>
        <ClassicFooter socialLinks={socialLinks} />
      </div>
    </>
  )
}
