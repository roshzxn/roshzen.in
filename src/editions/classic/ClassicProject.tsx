import { useState, useMemo } from 'react'
import { ArrowUpRight, GitBranch, Sparkles } from 'lucide-react'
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
        Repository and demo URL not publicly listed
      </span>
    )
  }

  return (
    <>
      {safeGithub && (
        <a
          href={safeGithub}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(154,166,178,0.24)] bg-[#07090C] px-4 py-2 text-xs sm:text-sm font-semibold text-[#E8EDF2] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--portfolio-accent,#2DD4BF)]"
        >
          <GitBranch size={15} className="text-[var(--portfolio-accent,#2DD4BF)]" />
          <span>GitHub</span>
        </a>
      )}
      {safeLive && (
        <a
          href={safeLive}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--portfolio-accent,#2DD4BF)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--portfolio-accent-fg,#07090C)] transition duration-200 hover:-translate-y-0.5 hover:opacity-95"
        >
          <ArrowUpRight size={15} />
          <span>Open Link</span>
        </a>
      )}
    </>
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
        title="Featured builds and real student engineering work."
        text="Showing highlighted projects first, with the full project list available below."
      />

      {/* Featured / Full List Scope + Tech Tag Filter */}
      <div className="mb-8 sm:mb-10 flex flex-col items-center gap-3">
        {hasSplitView && (
          <div
            className="inline-flex rounded-xl border border-[rgba(154,166,178,0.2)] bg-[#10141A] p-1"
            role="group"
            aria-label="Project list filter"
          >
            <button
              type="button"
              onClick={() => {
                setViewScope('featured')
                setSelectedTag('ALL')
              }}
              className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                viewScope === 'featured' && selectedTag === 'ALL'
                  ? 'bg-[var(--portfolio-accent,#2DD4BF)] text-[var(--portfolio-accent-fg,#07090C)]'
                  : 'text-[#9AA6B2] hover:text-[#E8EDF2]'
              }`}
            >
              Featured ({featuredProjects.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setViewScope('all')
                setSelectedTag('ALL')
              }}
              className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                viewScope === 'all' && selectedTag === 'ALL'
                  ? 'bg-[var(--portfolio-accent,#2DD4BF)] text-[var(--portfolio-accent-fg,#07090C)]'
                  : 'text-[#9AA6B2] hover:text-[#E8EDF2]'
              }`}
            >
              All Projects ({projects.length})
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {allTags.map((tag) => {
            const isActive = selectedTag === tag && (tag !== 'ALL' || !hasSplitView)
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag(tag)
                  if (tag !== 'ALL') setViewScope('all')
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-mono transition duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--portfolio-accent,#2DD4BF)] text-[var(--portfolio-accent-fg,#07090C)] font-semibold'
                    : 'border border-[rgba(154,166,178,0.22)] bg-[#10141A] text-[#9AA6B2] hover:border-[var(--portfolio-accent,#2DD4BF)] hover:text-[#E8EDF2]'
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-[rgba(154,166,178,0.2)] bg-[#10141A] p-10 text-center">
          <p className="text-[#9AA6B2]">No projects found matching this filter.</p>
          <button
            type="button"
            onClick={() => setSelectedTag('ALL')}
            className="mt-4 rounded-xl bg-[var(--portfolio-accent,#2DD4BF)] px-4 py-2 text-xs font-mono font-semibold text-[var(--portfolio-accent-fg,#07090C)] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const featured = isFeaturedProject(project)
            return (
              <Reveal key={project.id || project.title} delay={index * 0.04} className="h-full">
                <article className="project-card flex h-full flex-col rounded-2xl border border-[rgba(154,166,178,0.18)] bg-[#10141A] p-5 sm:p-6 transition duration-200 hover:-translate-y-1 hover:border-[rgba(var(--portfolio-accent-rgb,45,212,191),0.5)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--portfolio-accent,#2DD4BF)] tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {featured && (
                          <span className="inline-flex items-center rounded-full border border-[rgba(var(--portfolio-accent-rgb,45,212,191),0.35)] bg-[rgba(var(--portfolio-accent-rgb,45,212,191),0.1)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--portfolio-accent,#2DD4BF)]">
                            Featured
                          </span>
                        )}
                        {project.is_custom && (
                          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#9AA6B2]">
                            Custom
                          </span>
                        )}
                      </div>
                      <h3 className="font-display mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-[#E8EDF2]">
                        {project.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-6 text-[#9AA6B2]">{project.idea}</p>

                  <div className="mt-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA6B2]">
                      Stack
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {project.stack?.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-[rgba(154,166,178,0.18)] bg-[#07090C] px-2.5 py-1 font-mono text-xs text-[#E8EDF2]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {project.features && project.features.length > 0 && (
                    <div className="mt-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA6B2]">
                        Highlights
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-[#E8EDF2]">
                        {project.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <Sparkles
                              size={12}
                              className="mt-0.5 shrink-0 text-[var(--portfolio-accent,#2DD4BF)]"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                    <ProjectLinks github={project.github} live={project.live} />
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Projects
