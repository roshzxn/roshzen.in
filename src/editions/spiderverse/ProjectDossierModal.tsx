import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowUpRight, CheckCircle2, GitBranch, Layers, LockKeyhole, Sparkles, X } from 'lucide-react'
import { sanitizeSafeUrl } from '../../utils/urlUtils'
import type { Project } from '../../types/portfolio'

interface ProjectDossierModalProps {
  project: Project | null
  issueIndex: number
  onClose: () => void
}

function ProjectDossierModal({ project, issueIndex, onClose }: ProjectDossierModalProps) {
  useEffect(() => {
    if (!project) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [project, onClose])

  const githubUrl = project?.github ? sanitizeSafeUrl(project.github, { allowRelative: true }) : null
  const liveUrl = project?.live ? sanitizeSafeUrl(project.live, { allowRelative: true }) : null

  const modalTree = (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} Dossier`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="comic-panel relative w-full max-w-2xl overflow-hidden rounded-2xl bg-[#0b0816] p-6 sm:p-8"
          >
            {/* Header Bar */}
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="comic-badge px-2.5 py-0.5 font-mono text-[11px] uppercase">
                    <span>DOSSIER #{String(issueIndex + 1).padStart(2, '0')}</span>
                  </span>
                  {project.category && (
                    <span className="rounded border border-[#00f0ff]/40 bg-[#00f0ff]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#00f0ff]">
                      {project.category}
                    </span>
                  )}
                  {liveUrl && (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      LIVE
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-2xl sm:text-3xl font-black text-white chromatic-text">
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/5 text-slate-300 hover:border-[#ffe600] hover:text-[#ffe600] transition cursor-pointer"
                aria-label="Close dossier"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="mt-5 space-y-5 max-h-[65vh] overflow-y-auto pr-1">
              <div className="rounded-xl border border-[#00f0ff]/30 bg-[#120d1d]/90 p-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#00f0ff] mb-1.5 flex items-center gap-1.5">
                  <Layers size={13} />
                  Mission Brief
                </p>
                <p className="text-sm sm:text-base leading-7 text-slate-200">{project.idea}</p>
              </div>

              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Tech Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.stack?.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#00f0ff]/40 bg-[#0c0914] px-3 py-1 font-mono text-xs font-bold text-slate-100 shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {project.features && project.features.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-[#ffe600]" />
                    Core Capabilities
                  </p>
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {project.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 rounded-xl border border-white/15 bg-black/40 p-3 text-xs sm:text-sm text-slate-200"
                      >
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#00f0ff]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Links */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div className="flex flex-wrap gap-3">
                {githubUrl ? (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="comic-btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold text-white"
                  >
                    <GitBranch size={15} />
                    <span>View Source</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-4 py-2 text-xs font-semibold text-slate-500">
                    <LockKeyhole size={14} />
                    Private Repo
                  </span>
                )}

                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="comic-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-extrabold text-white"
                  >
                    <span>Open Live Build</span>
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>

              <span className="font-mono text-[11px] text-slate-500">ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return typeof document !== 'undefined' ? createPortal(modalTree, document.body) : modalTree
}

export default ProjectDossierModal
