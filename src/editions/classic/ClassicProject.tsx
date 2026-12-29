import { useState, useMemo } from 'react'
import { ArrowUpRight, GitBranch, LockKeyhole } from 'lucide-react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import Tilt3DCard from './Tilt3DCard'
import { sanitizeSafeUrl } from '../../utils/urlUtils'
import type { Project } from '../../types/portfolio'

interface ProjectActionProps {
  href?: string
  children: React.ReactNode
  icon: React.ComponentType<{ size: number }>
  primary?: boolean
}

function ProjectAction({ href, children, icon: Icon, primary = false }: ProjectActionProps) {
  const safeHref = href ? sanitizeSafeUrl(href, { allowRelative: true }) : null
  if (!safeHref) {
    return (
      <span
        className="inline-flex cursor-not-allowed select-none items-center justify-center gap-2 rounded-full border border-white/[0.07] px-4 py-2 text-xs font-medium text-[#6e6b65]"
        aria-disabled="true"
      >
        <LockKeyhole size={13} />
        In Progress
      </span>
    )
  }

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noreferrer"
      className={
        primary
          ? 'classic-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-tight'
          : 'classic-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-tight'
      }
    >
      <Icon size={13} />
      {children}
    </a>
  )
}

interface ProjectsProps {
  projects: Project[]
}

function Projects({ projects }: ProjectsProps) {
  const [selectedTag, setSelectedTag] = useState('ALL')

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    projects.forEach((p) => {
      p.stack?.forEach((s) => tags.add(s))
    })
    return ['ALL', ...Array.from(tags).slice(0, 7)]
  }, [projects])

  const filteredProjects = useMemo(() => {
    if (selectedTag === 'ALL') return projects
    return projects.filter((project) => project.stack?.includes(selectedTag))
  }, [projects, selectedTag])

  return (
    <section id="projects" className="section-shell relative z-20 py-16 sm:py-24 md:py-28">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeader
          indexLabel="03"
          eyebrow="Selected Work"
          title="Real builds, app concepts, and engineering experiments."
          text="From production web builds and Android finance tools to isolated developer utilities."
        />

        {/* Subtle Filter Row */}
        <div className="mb-10 flex flex-wrap items-center gap-1.5 lg:mb-14 lg:justify-end">
          {allTags.map((tag) => {
            const isActive = selectedTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-all duration-200 ${
                  isActive
                    ? 'bg-[#f4f1eb] font-semibold text-[#09090b]'
                    : 'border border-white/[0.09] text-[#9e9a92] hover:border-white/25 hover:text-[#f4f2ee]'
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <p className="text-[#9e9a92]">No projects found matching this tag.</p>
          <button
            type="button"
            onClick={() => setSelectedTag('ALL')}
            className="classic-btn-secondary mt-4 cursor-pointer rounded-full px-5 py-2 font-mono text-xs uppercase tracking-[0.14em]"
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-7">
          {filteredProjects.map((project, index) => {
            const isOddTrailing =
              filteredProjects.length % 2 === 1 && index === filteredProjects.length - 1
            return (
            <Reveal
              key={project.id || project.title}
              delay={index * 0.05}
              className={`h-full ${isOddTrailing ? 'lg:col-span-2' : ''}`}
            >
              <Tilt3DCard
                maxTilt={4.5}
                className="project-card glass-panel group flex h-full flex-col rounded-3xl p-7 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em]">
                      <span className="tabular-nums text-red-300/90">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {project.live && (
                        <span className="inline-flex items-center gap-1.5 text-[10px] text-emerald-400/90">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Live
                        </span>
                      )}
                      {project.is_custom && (
                        <span className="text-[10px] text-red-200/80">· Custom</span>
                      )}
                    </div>
                    <h3 className="font-serif-editorial mt-2.5 text-[1.95rem] leading-[1.06] text-[#f4f2ee] sm:text-[2.25rem]">
                      {project.title}
                    </h3>
                  </div>

                  {project.live || project.github ? (
                    <a
                      href={
                        sanitizeSafeUrl(project.live || project.github || '', {
                          allowRelative: true,
                        }) || '#'
                      }
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${project.title}`}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.12] text-[#d4cfc6] transition-all duration-300 group-hover:border-red-300/50 group-hover:bg-red-400/10 group-hover:text-[#f4f2ee]"
                    >
                      <ArrowUpRight
                        size={17}
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </a>
                  ) : (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.08] text-[#6e6b65]">
                      <LockKeyhole size={15} />
                    </span>
                  )}
                </div>

                <p className="mt-5 flex-1 text-sm leading-[1.78] text-[#a9a59d] sm:text-[0.96rem]">
                  {project.idea}
                </p>

                {project.features && project.features.length > 0 && (
                  <ul className="mt-6 space-y-2 border-t border-white/[0.07] pt-5 text-xs text-[#c7c2b9] sm:text-sm">
                    {project.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2.5">
                        <span
                          className="h-1 w-1 shrink-0 rounded-full"
                          style={{ background: 'var(--portfolio-accent, #d8a878)' }}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  {project.stack?.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 font-mono text-[11px] text-[#b8b3aa]"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap gap-2.5 border-t border-white/[0.07] pt-5">
                  <ProjectAction href={project.live} icon={ArrowUpRight} primary>
                    Live Demo
                  </ProjectAction>
                  <ProjectAction href={project.github} icon={GitBranch}>
                    Source
                  </ProjectAction>
                </div>
              </Tilt3DCard>
            </Reveal>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Projects
