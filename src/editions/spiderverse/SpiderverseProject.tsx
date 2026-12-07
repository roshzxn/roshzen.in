import { useState, useMemo, useEffect } from 'react'
import { ArrowUpRight, FileText, GitBranch, LockKeyhole, Search, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import SectionHeader from './SpiderverseSectionHeader'
import ProjectDossierModal from './ProjectDossierModal'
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
        className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-white/15 bg-black/30 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-500 select-none"
        aria-disabled="true"
      >
        <LockKeyhole size={14} />
        Coming Soon
      </span>
    )
  }

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noreferrer"
      className={`${
        primary ? 'comic-btn-primary' : 'comic-btn-secondary'
      } inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold text-white hover:text-[#ffe600]`}
    >
      <Icon size={15} />
      {children}
    </a>
  )
}

interface ProjectsProps {
  projects: Project[]
}

function Projects({ projects }: ProjectsProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('ALL')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [dossierProject, setDossierProject] = useState<{ project: Project; index: number } | null>(null)

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    projects.forEach((p) => {
      p.stack?.forEach((s) => tags.add(s))
    })
    return ['ALL', ...Array.from(tags).slice(0, 7)]
  }, [projects])

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        searchQuery === '' ||
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.idea.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.stack?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesTag =
        selectedTag === 'ALL' || project.stack?.includes(selectedTag)

      return matchesSearch && matchesTag
    })
  }, [projects, searchQuery, selectedTag])

  useEffect(() => {
    if (selectedIndex >= filteredProjects.length) {
      setSelectedIndex(0)
    }
  }, [filteredProjects.length, selectedIndex])

  const activeProject = filteredProjects[selectedIndex] || filteredProjects[0] || null

  return (
    <section id="projects" className="section-shell pt-24 pb-12 sm:pt-26 lg:pt-28 relative z-20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="comic-badge px-3 py-1 font-mono text-xs uppercase tracking-wider">
          <span>ISSUE #03 // CASE FILES</span>
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-[#00f0ff]">
          {filteredProjects.length} Active Builds Indexed
        </span>
      </div>

      <SectionHeader
        eyebrow="Interactive Case Deck"
        title="Real builds, app concepts, and developer experiments."
        text="Select any case file on the deck to inspect its stack, highlights, and live deployment — or open the full dossier."
      />

      {/* Filter and Search Bar */}
      <div className="mb-7 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
          {allTags.map((tag) => {
            const isActive = selectedTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag(tag)
                  setSelectedIndex(0)
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-mono uppercase transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#ffe600] text-[#07060d] font-extrabold border-2 border-[#07060d] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] -skew-x-6'
                    : 'border-2 border-[#00f0ff]/30 bg-[#0c0914] text-slate-200 hover:border-[#00f0ff] hover:text-[#00f0ff]'
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search case files..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setSelectedIndex(0)
            }}
            className="w-full rounded-xl border-2 border-[#00f0ff]/30 bg-[#0c0914] py-2 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-[#ffe600] focus:outline-none"
          />
        </div>
      </div>

      {filteredProjects.length === 0 || !activeProject ? (
        <div className="comic-panel rounded-2xl p-10 text-center">
          <p className="text-slate-300">No case files found matching your filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setSelectedTag('ALL')
            }}
            className="comic-btn-secondary mt-4 rounded-lg px-4 py-2 text-xs font-mono uppercase text-white cursor-pointer"
          >
            Reset Case Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.42fr_0.58fr] items-start">
          {/* Left Rail: Selectable Case Deck */}
          <div className="grid gap-3">
            {filteredProjects.map((project, index) => {
              const isSelected = index === selectedIndex
              return (
                <button
                  key={project.id || project.title}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={`w-full text-left rounded-xl p-4 transition-all duration-200 cursor-pointer border-2 ${
                    isSelected
                      ? 'border-[#ffe600] bg-[#160e29] shadow-[5px_5px_0px_var(--portfolio-accent,#ff1e56)] -translate-y-0.5'
                      : 'border-[#00f0ff]/25 bg-[#0c0914]/85 hover:border-[#00f0ff]/65 hover:bg-[#120d1d]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold uppercase tracking-wider ${
                        isSelected ? 'text-[#ffe600]' : 'text-[#00f0ff]'
                      }`}
                    >
                      CASE #{String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {project.is_custom && (
                        <span className="rounded bg-[#ffe600]/15 border border-[#ffe600]/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#ffe600]">
                          CUSTOM
                        </span>
                      )}
                      {project.live && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 border border-emerald-400/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          LIVE
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-white">
                    {project.title}
                  </h3>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.stack?.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="rounded border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right Pane: Active Spotlight Case Panel */}
          <AnimatePresence mode="wait">
            <motion.article
              key={activeProject.id || activeProject.title}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="project-card red-corner comic-panel rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="comic-badge px-2.5 py-0.5 font-mono text-[11px] uppercase">
                      <span>SPOTLIGHT // #{String(selectedIndex + 1).padStart(2, '0')}</span>
                    </span>
                    {activeProject.live && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 border border-emerald-400/40">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Live Deployment
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-2xl sm:text-4xl font-black text-white chromatic-text">
                    {activeProject.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setDossierProject({ project: activeProject, index: selectedIndex })}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#00f0ff]/60 bg-[#0c0914] px-3 py-1.5 font-mono text-xs font-bold text-[#00f0ff] hover:bg-[#00f0ff] hover:text-[#07060d] transition cursor-pointer"
                >
                  <FileText size={14} />
                  <span>Full Dossier</span>
                </button>
              </div>

              <p className="mt-5 text-sm sm:text-base leading-7 text-slate-200">
                {activeProject.idea}
              </p>

              {/* Stack Chips */}
              <div className="mt-6">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#00f0ff] font-bold">
                  Tech Loadout
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeProject.stack?.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-[#00f0ff]/35 bg-[#0c0914] px-3 py-1 font-mono text-xs font-semibold text-slate-100 shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Highlights */}
              {activeProject.features && activeProject.features.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ffe600] font-bold">
                    Key Highlights
                  </p>
                  <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {activeProject.features.map((feature) => (
                      <li
                        key={feature}
                        className="rounded-xl border border-[#00f0ff]/25 bg-black/45 p-3 text-xs sm:text-sm text-slate-200 flex items-start gap-2"
                      >
                        <Sparkles size={14} className="text-[#ffe600] mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="mt-7 flex flex-wrap gap-3 border-t border-white/15 pt-5">
                <ProjectAction href={activeProject.github} icon={GitBranch}>
                  GitHub Repo
                </ProjectAction>
                <ProjectAction href={activeProject.live} icon={ArrowUpRight} primary>
                  Live Demo
                </ProjectAction>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      )}

      <ProjectDossierModal
        project={dossierProject?.project || null}
        issueIndex={dossierProject?.index ?? 0}
        onClose={() => setDossierProject(null)}
      />
    </section>
  )
}

export default Projects
