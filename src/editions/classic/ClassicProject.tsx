import { useState, useMemo, useRef, type MouseEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Download, GitBranch, LockKeyhole, Tag } from 'lucide-react'
import SectionHeader from './ClassicSectionHeader'
import SectionWatermark from './SectionWatermark'
import ProjectVisualMockup from './ProjectVisualMockup'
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
        className="inline-flex cursor-not-allowed select-none items-center justify-center gap-2 rounded-full border border-white/[0.08] px-4 py-2 text-xs font-medium text-[#5f6675]"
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
          ? 'k-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-tight'
          : 'k-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-tight'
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
  const sectionRef = useRef<HTMLElement>(null)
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

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="projects" ref={sectionRef} className="section-shell relative z-20 py-16 sm:py-24 md:py-28">
      <SectionWatermark
        targetRef={sectionRef}
        words={['SHIPPED', 'APPS', 'RELEASES', 'SYSTEMS', 'OPEN']}
        echoWords={['ZENITH', 'STUDY VAULT', 'AGM']}
        direction="reverse"
      />
      <div className="relative z-10">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeader
          indexLabel="03"
          eyebrow="Selected Work"
          title="Stacked product builds engineered to ship."
          text="Scroll through flagship projects — each card pairs live architecture highlights with its system preview."
        />

        {/* Animated layoutId Sliding Filter Tabs (swipeable on mobile) */}
        <div className="no-scrollbar isolate -mx-3 mb-8 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:mb-10 sm:flex-wrap sm:px-0 lg:mb-14 lg:justify-end">
          {allTags.map((tag) => {
            const isActive = selectedTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  isActive ? 'font-semibold text-[#08090c]' : 'text-[#9aa0ae] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 z-0 rounded-full bg-[#f5f6f8]"
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 z-0 rounded-full border border-white/[0.09]" />
                )}
                <span className="relative z-10">{tag}</span>
              </button>
            )
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="k-card rounded-3xl p-12 text-center">
          <p className="text-[#9aa0ae]">No projects found matching this filter.</p>
          <button
            type="button"
            onClick={() => setSelectedTag('ALL')}
            className="k-btn-secondary mt-4 cursor-pointer rounded-full px-5 py-2 font-mono text-xs uppercase tracking-[0.14em]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        /* Scroll-Stacking Sticky Card Deck (mobile + desktop) */
        <div className="space-y-6 pb-8 lg:space-y-8">
          {filteredProjects.map((project, index) => (
            <motion.article
              key={project.id || project.title}
              onMouseMove={handleSpotlight}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{
                top: `calc(76px + ${Math.min(index, 4) * 14}px)`,
                zIndex: 10 + index,
              }}
              className="k-card k-solid-stack-card k-spotlight-card sticky group rounded-[26px] p-5 sm:rounded-[28px] sm:p-8 lg:p-10"
            >
              <div className="relative z-10 grid items-center gap-4 sm:gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
                {/* Left Content */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] sm:gap-3 sm:text-[11px]">
                    <span
                      className="font-bold tabular-nums"
                      style={{ color: 'var(--portfolio-accent, #e50914)' }}
                    >
                      Project {String(index + 1).padStart(2, '0')}
                    </span>
                    {project.releaseTag ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold text-white"
                        style={{
                          borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.45)',
                          background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.14)',
                        }}
                      >
                        <Tag size={10} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
                        {project.releaseTag}
                      </span>
                    ) : (
                      project.live && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-0.5 text-[10px] text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Live
                        </span>
                      )
                    )}
                    {project.is_custom && (
                      <span className="rounded-full border border-white/[0.12] px-2.5 py-0.5 text-[10px] text-[#cfd3dd]">
                        Custom
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-2 text-[clamp(1.5rem,3.4vw,2.65rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white sm:mt-3">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-xs leading-[1.62] text-[#9aa0ae] sm:mt-4 sm:text-[0.98rem] sm:leading-[1.75]">
                    {project.idea}
                  </p>

                  {project.features && project.features.length > 0 && (
                    <div className="mt-3.5 hidden flex-wrap gap-2 sm:mt-5 sm:flex">
                      {project.features.map((feature) => (
                        <span
                          key={feature}
                          className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-[#d6dae4]"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3.5 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2">
                    {project.stack?.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/[0.08] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#9aa0ae] sm:px-3 sm:py-1 sm:tracking-[0.08em]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-7 sm:gap-2.5">
                    {project.apkUrl || project.live || project.github ? (
                      <>
                        {project.apkUrl && (
                          <ProjectAction href={project.apkUrl} icon={Download} primary>
                            Download APK
                            {project.apkSizeMb ? ` · ${project.apkSizeMb.toFixed(1)} MB` : ''}
                          </ProjectAction>
                        )}
                        {project.live && (
                          <ProjectAction
                            href={project.live}
                            icon={ArrowUpRight}
                            primary={!project.apkUrl}
                          >
                            {project.releaseTag ? `Release ${project.releaseTag}` : 'Live Demo'}
                          </ProjectAction>
                        )}
                        {project.github && (
                          <ProjectAction
                            href={project.github}
                            icon={GitBranch}
                            primary={!project.apkUrl && !project.live}
                          >
                            Source Code
                          </ProjectAction>
                        )}
                      </>
                    ) : (
                      <ProjectAction icon={LockKeyhole}>In Progress</ProjectAction>
                    )}
                  </div>
                </div>

                {/* Right Animated UI Schematic Preview */}
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <ProjectVisualMockup id={project.id} title={project.title} />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
      </div>
    </section>
  )
}

export default Projects
