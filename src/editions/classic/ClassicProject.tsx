import { useState, useMemo } from 'react'
import { ArrowUpRight, GitBranch } from 'lucide-react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import { sanitizeSafeUrl } from '../../utils/urlUtils'
import type { Project } from '../../types/portfolio'

const FEATURED_ORDER = new Map<string, number>([
  ['default-love-vault', 1],
  ['love vault', 1],
  ['default-zenith', 2],
  ['zenith — finance app', 2],
  ['zenith', 2],
  ['default-agm', 3],
  ['agm — antigravity multi-account', 3],
  ['agm', 3],
])

function isFeaturedProject(project: Project): boolean {
  if (typeof project.featured === 'boolean') return project.featured
  const id = typeof project.id === 'string' ? project.id.toLowerCase() : ''
  const title = (project.title || '').trim().toLowerCase()
  return FEATURED_ORDER.has(id) || FEATURED_ORDER.has(title)
}

function getFeaturedRank(project: Project): number {
  const id = typeof project.id === 'string' ? project.id.toLowerCase() : ''
  const title = (project.title || '').trim().toLowerCase()
  return FEATURED_ORDER.get(id) ?? FEATURED_ORDER.get(title) ?? (project.position || 99)
}

function getProjectAnchorId(project: Project, index: number): string {
  const raw = String(project.id || project.title || index)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
  return `project-${raw}`
}

interface ProjectLinksProps {
  github?: string
  live?: string
}

function ProjectLinks({ github, live }: ProjectLinksProps) {
  const safeGithub = github ? sanitizeSafeUrl(github, { allowRelative: true }) : null
  const safeLive = live ? sanitizeSafeUrl(live, { allowRelative: true }) : null

  if (!safeGithub && !safeLive) {
    return (
      <span className="font-mono text-xs text-[#9AA6B2]">
        No public repository or live URL published
      </span>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {safeGithub && (
        <a
          href={safeGithub}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#10141A] px-3.5 py-2 text-xs font-semibold text-[#E8EDF2] transition duration-150 hover:border-[var(--portfolio-accent,#2DD4BF)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)]"
        >
          <GitBranch size={14} className="text-[var(--portfolio-accent,#2DD4BF)]" />
          <span>GitHub</span>
        </a>
      )}
      {safeLive && (
        <a
          href={safeLive}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--portfolio-accent,#2DD4BF)] px-3.5 py-2 text-xs font-semibold text-[var(--portfolio-accent-fg,#07090C)] transition duration-150 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)]"
        >
          <ArrowUpRight size={14} />
          <span>Open Link</span>
        </a>
      )}
    </div>
  )
}

interface ProjectsProps {
  projects: Project[]
}

function Projects({ projects }: ProjectsProps) {
  const [viewScope, setViewScope] = useState<'featured' | 'all'>('featured')
  const [selectedTag, setSelectedTag] = useState('ALL')

  const featuredProjects = useMemo(() => {
    const picked = projects.filter(isFeaturedProject)
    return picked.sort((a, b) => getFeaturedRank(a) - getFeaturedRank(b))
  }, [projects])

  const hasSplitView = featuredProjects.length > 0 && featuredProjects.length < projects.length

  const baseProjects = useMemo(() => {
    if (selectedTag !== 'ALL') return projects
    if (hasSplitView && viewScope === 'featured') return featuredProjects
    return projects
  }, [projects, featuredProjects, hasSplitView, viewScope, selectedTag])

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    projects.forEach((p) => {
      p.stack?.forEach((s) => tags.add(s))
    })
    return ['ALL', ...Array.from(tags).slice(0, 7)]
  }, [projects])

  const filteredProjects = useMemo(() => {
    if (selectedTag === 'ALL') return baseProjects
    return baseProjects.filter((project) => project.stack?.includes(selectedTag))
  }, [baseProjects, selectedTag])

  return (
    <section id="projects" className="section-shell py-14 sm:py-20 md:py-24 relative z-20">
      <SectionHeader
        eyebrow="Projects"
        title="Signal Index — Featured Builds & Full Catalog."
        text="Numbered architectural index showcasing highlighted work upfront with full-list filtering."
      />

      {/* Index Scope + Stack Filter Controls */}
      <div className="mb-8 flex flex-col gap-4 border-y border-white/10 py-4 sm:flex-row sm:items-center sm:justify-between">
        {hasSplitView && (
          <div
            className="inline-flex w-fit rounded-lg border border-white/15 bg-[#10141A] p-1"
            role="group"
            aria-label="Project list view scope"
          >
            <button
              type="button"
              aria-pressed={viewScope === 'featured' && selectedTag === 'ALL'}
              onClick={() => {
                setViewScope('featured')
                setSelectedTag('ALL')
              }}
              className={`min-h-[36px] rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                viewScope === 'featured' && selectedTag === 'ALL'
                  ? 'bg-[var(--portfolio-accent,#2DD4BF)] text-[var(--portfolio-accent-fg,#07090C)]'
                  : 'text-[#9AA6B2] hover:text-[#E8EDF2]'
              }`}
            >
              Featured ({featuredProjects.length})
            </button>
            <button
              type="button"
              aria-pressed={viewScope === 'all' && selectedTag === 'ALL'}
              onClick={() => {
                setViewScope('all')
                setSelectedTag('ALL')
              }}
              className={`min-h-[36px] rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                viewScope === 'all' && selectedTag === 'ALL'
                  ? 'bg-[var(--portfolio-accent,#2DD4BF)] text-[var(--portfolio-accent-fg,#07090C)]'
                  : 'text-[#9AA6B2] hover:text-[#E8EDF2]'
              }`}
            >
              All Projects ({projects.length})
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter projects by technology">
          {allTags.map((tag) => {
            const isActive = selectedTag === tag && (tag !== 'ALL' || !hasSplitView)
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedTag(tag)
                  if (tag !== 'ALL') setViewScope('all')
                }}
                className={`min-h-[34px] rounded-md px-3 py-1 font-mono text-xs transition cursor-pointer ${
                  isActive
                    ? 'bg-[var(--portfolio-accent,#2DD4BF)] text-[var(--portfolio-accent-fg,#07090C)] font-semibold'
                    : 'border border-white/12 bg-[#10141A] text-[#9AA6B2] hover:border-[var(--portfolio-accent,#2DD4BF)] hover:text-[#E8EDF2]'
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="border-y border-white/15 py-10 text-center">
          <p className="font-mono text-sm text-[#9AA6B2]">No projects match this filter.</p>
          <button
            type="button"
            onClick={() => setSelectedTag('ALL')}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[var(--portfolio-accent,#2DD4BF)] px-4 py-2 font-mono text-xs font-semibold text-[var(--portfolio-accent-fg,#07090C)] cursor-pointer"
          >
            Show Projects
          </button>
        </div>
      ) : (
        <ol className="divide-y divide-white/10 border-b border-white/10">
          {filteredProjects.map((project, index) => {
            const featured = isFeaturedProject(project)
            const anchorId = getProjectAnchorId(project, index)

            return (
              <li
                key={project.id || project.title}
                id={anchorId}
                className="scroll-mt-24 py-6 sm:py-8"
              >
                <Reveal delay={index * 0.03}>
                  <div className="grid gap-5 md:grid-cols-12 md:items-start md:gap-8">
                    {/* Col 1: Index Pin, Title, & Real Links */}
                    <div className="min-w-0 md:col-span-4">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
                        <span className="text-[var(--portfolio-accent,#2DD4BF)] tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {featured && (
                          <span className="border border-[rgba(var(--portfolio-accent-rgb,45,212,191),0.4)] px-1.5 py-0.5 text-[10px] text-[var(--portfolio-accent,#2DD4BF)]">
                            Featured
                          </span>
                        )}
                        {project.is_custom && (
                          <span className="border border-white/20 px-1.5 py-0.5 text-[10px] text-[#9AA6B2]">
                            Custom
                          </span>
                        )}
                      </div>

                      <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#E8EDF2]">
                        {project.title}
                      </h3>

                      <div className="mt-4">
                        <ProjectLinks github={project.github} live={project.live} />
                      </div>
                    </div>

                    {/* Col 2: Description & Highlights */}
                    <div className="min-w-0 md:col-span-5">
                      <p className="text-sm leading-7 text-[#9AA6B2] sm:text-base">{project.idea}</p>

                      {project.features && project.features.length > 0 && (
                        <ul className="mt-3.5 space-y-1.5 font-mono text-xs text-[#E8EDF2]">
                          {project.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-2">
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--portfolio-accent,#2DD4BF)]"
                                aria-hidden="true"
                              />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Col 3: Stack Ledger */}
                    <div className="min-w-0 md:col-span-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA6B2]">
                        Stack
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {project.stack?.map((item) => (
                          <span
                            key={item}
                            className="border border-white/12 bg-[#10141A] px-2.5 py-1 font-mono text-xs text-[#E8EDF2]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default Projects
