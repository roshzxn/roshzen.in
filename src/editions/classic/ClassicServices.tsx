import { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { ArrowRight, ArrowUpRight, Check, Tag } from 'lucide-react'
import SectionHeader from './ClassicSectionHeader'
import ServiceVisualMockup from './ServiceVisualMockup'
import { selectContactProjectType } from '../../utils/portfolioEvents'
import type { Project, ServiceItem } from '../../types/portfolio'

interface ServicesProps {
  services: ServiceItem[]
  projects?: Project[]
  indexLabel?: string
}

function BlueprintSheet({
  service,
  index,
  total,
  exampleProject,
  onStartBuild,
  reducedMotion,
  isDesktop,
}: {
  service: ServiceItem
  index: number
  total: number
  exampleProject: Project | null
  onStartBuild: (service: ServiceItem) => void
  reducedMotion: boolean
  isDesktop: boolean
}) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const Icon = service.icon
  const enableMotion = !reducedMotion
  const isReversed = index % 2 === 1

  const { scrollYProgress } = useScroll({
    target: sheetRef,
    offset: ['start 92%', 'center 52%'],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28 })

  // Keep sticky wrapper free of 3D transforms; normal flow on all viewports
  const rotateX = useTransform(smooth, [0, 1], enableMotion && isDesktop ? [8, 0] : [0, 0])
  const scale = useTransform(smooth, [0, 1], enableMotion ? [isDesktop ? 0.945 : 0.965, 1] : [1, 1])

  // Camera-shutter vertical clip-path wipe on preview mockup
  const shutterClip = useTransform(
    smooth,
    [0.05, 0.85],
    enableMotion
      ? ['inset(0% 0% 62% 0% round 16px)', 'inset(0% 0% 0% 0% round 16px)']
      : ['inset(0% 0% 0% 0% round 16px)', 'inset(0% 0% 0% 0% round 16px)']
  )

  return (
    <div
      ref={sheetRef}
      id={`service-sheet-${index + 1}`}
      data-sheet-index={index}
      className="service-card relative"
    >
      <motion.article
        initial={isDesktop || reducedMotion ? undefined : { opacity: 0, y: 20 }}
        whileInView={isDesktop || reducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={isDesktop || reducedMotion ? undefined : { once: true, amount: 'some' }}
        transition={
          isDesktop || reducedMotion
            ? undefined
            : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
        }
        style={
          enableMotion && isDesktop
            ? {
                rotateX,
                scale,
                transformPerspective: 1200,
                transformOrigin: 'center top',
              }
            : enableMotion
            ? { scale }
            : undefined
        }
        className="k-card k-solid-stack-card k-border-beam group overflow-hidden rounded-[24px] p-5 sm:rounded-[28px] sm:p-8 lg:p-9 will-change-transform"
      >
        <span className="k-border-beam-ring" aria-hidden="true" />

        <div
          className={`relative z-10 grid items-center gap-4 sm:gap-6 lg:grid-cols-2 lg:gap-10 ${
            isReversed ? 'lg:[&>*:first-child]:order-2' : ''
          }`}
        >
          {/* Copy & Deliverables */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08] sm:pb-4">
              <div className="flex items-center gap-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.12] bg-white/[0.04] sm:h-10 sm:w-10"
                  style={{ color: 'var(--portfolio-accent, #e50914)' }}
                >
                  <Icon size={18} />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9aa0ae]">
                  Blueprint Sheet
                </span>
              </div>

              <span className="font-mono text-xs font-semibold tabular-nums text-white">
                <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-[#5f6675]"> / {String(total).padStart(2, '0')}</span>
              </span>
            </div>

            <h3 className="font-display mt-3.5 text-[clamp(1.35rem,2.8vw,2.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white sm:mt-5">
              {service.title}
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#a6acb9] sm:mt-2.5 sm:text-sm sm:leading-7">
              {service.description || service.text}
            </p>

            {service.points && service.points.length > 0 && (
              <ul className="mt-3 space-y-1 sm:mt-4 sm:space-y-1.5">
                {service.points.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-[11.5px] text-[#e1e4eb] sm:text-xs">
                    <Check
                      size={13}
                      className="shrink-0"
                      style={{ color: 'var(--portfolio-accent, #e50914)' }}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}

            {service.stack && service.stack.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4">
                {service.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/[0.1] bg-white/[0.035] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#a9b0bd] sm:text-[10px]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-2.5">
              <button
                type="button"
                onClick={() => onStartBuild(service)}
                className="k-btn-primary inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-tight active:scale-[0.97] sm:min-h-[42px] sm:px-5"
              >
                Start this build
                <ArrowRight size={13} />
              </button>

              {exampleProject && (
                <a
                  href="#projects"
                  className="k-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium tracking-tight sm:min-h-[42px] sm:px-4"
                >
                  <span>Example: {exampleProject.title.split('—')[0].trim()}</span>
                  {exampleProject.releaseTag && (
                    <span
                      className="inline-flex items-center gap-0.5 font-mono text-[10px]"
                      style={{ color: 'var(--portfolio-accent, #e50914)' }}
                    >
                      <Tag size={9} />
                      {exampleProject.releaseTag}
                    </span>
                  )}
                  <ArrowUpRight size={12} />
                </a>
              )}
            </div>
          </div>

          {/* Camera-Shutter Wiped Preview Stage */}
          <motion.div style={{ clipPath: shutterClip }} className="will-change-[clip-path]">
            <ServiceVisualMockup visualKey={service.visualKey} title={service.title} />
          </motion.div>
        </div>
      </motion.article>
    </div>
  )
}

function Services({ services, projects = [], indexLabel = '06' }: ServicesProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = Boolean(useReducedMotion())
  const [activeIdx, setActiveIdx] = useState(0)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const watermarkX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ['0%', '0%'] : ['6%', '-22%']
  )

  const railScaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })

  useEffect(() => {
    const sheets = Array.from(
      document.querySelectorAll<HTMLElement>('#services [data-sheet-index]')
    )
    if (sheets.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target) {
          const idx = Number(visible.target.getAttribute('data-sheet-index'))
          if (!Number.isNaN(idx)) setActiveIdx(idx)
        }
      },
      { rootMargin: '-32% 0px -38% 0px', threshold: [0.1, 0.35, 0.6] }
    )

    sheets.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [services.length])

  const activeService = useMemo(() => services[activeIdx] || services[0], [services, activeIdx])

  const handleStartBuild = (service: ServiceItem) => {
    if (service.contactProjectType) {
      selectContactProjectType(service.contactProjectType)
    }
    const contactEl = document.getElementById('contact')
    contactEl?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToSheet = (idx: number) => {
    setActiveIdx(idx)
    const el = document.getElementById(`service-sheet-${idx + 1}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  if (!services.length) return null

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative z-10 overflow-x-clip py-16 sm:py-24 md:py-28"
    >
      {/* Oversized Drifting Architectural Watermark */}
      <div
        className="pointer-events-none absolute inset-x-0 top-24 overflow-hidden whitespace-nowrap"
        aria-hidden="true"
      >
        <motion.p
          style={{ x: watermarkX }}
          className="k-blueprint-watermark font-display text-[clamp(4.5rem,14vw,12rem)] font-bold leading-none tracking-[-0.05em]"
        >
          BUILD · CODE · EDIT · STREAM · LAUNCH
        </motion.p>
      </div>

      <div className="section-shell relative z-10">
        <SectionHeader
          indexLabel={indexLabel}
          eyebrow="What I Build"
          title="Blueprints engineered to ship across code and media."
          text="Scroll across the light-table sheets — each capability wipes open with real deliverables, live app examples, and one-click project inquiries."
        />

        <div className="grid items-start gap-8 xl:grid-cols-[1fr_76px]">
          {/* Stacking Light-Table Sheets */}
          <div className="space-y-6 lg:space-y-8">
            {services.map((service, index) => {
              const example = service.exampleProjectId
                ? projects.find((p) => String(p.id) === String(service.exampleProjectId)) || null
                : null

              return (
                <BlueprintSheet
                  key={service.title}
                  service={service}
                  index={index}
                  total={services.length}
                  exampleProject={example}
                  onStartBuild={handleStartBuild}
                  reducedMotion={prefersReduced}
                  isDesktop={isDesktop}
                />
              )
            })}
          </div>

          {/* Right-Edge Tactile Frame Dial (Desktop xl+) */}
          <aside className="hidden xl:block xl:sticky xl:top-32" aria-label="Blueprint sheet dial">
            <div className="flex flex-col items-center rounded-2xl border border-white/[0.1] bg-[#0b0d12]/88 px-2 py-4 backdrop-blur-md">
              <span
                className="mb-3 font-mono text-[10px] font-bold tabular-nums"
                style={{ color: 'var(--portfolio-accent, #e50914)' }}
              >
                {String(activeIdx + 1).padStart(2, '0')}
              </span>

              <div className="relative flex flex-col items-center gap-2 py-1">
                <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/[0.08]" />
                <motion.div
                  style={{ scaleY: railScaleY, transformOrigin: 'top' }}
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2"
                >
                  <span
                    className="block h-full w-full"
                    style={{ background: 'var(--portfolio-accent, #e50914)' }}
                  />
                </motion.div>

                {services.map((service, idx) => {
                  const isCurrent = idx === activeIdx
                  return (
                    <button
                      key={service.title}
                      type="button"
                      title={service.title}
                      aria-label={`Jump to ${service.title}`}
                      onClick={() => jumpToSheet(idx)}
                      className="relative z-10 grid h-7 w-7 cursor-pointer place-items-center rounded-lg border font-mono text-[10px] tabular-nums transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        borderColor: isCurrent
                          ? 'var(--portfolio-accent, #e50914)'
                          : 'rgba(255,255,255,0.1)',
                        background: isCurrent
                          ? 'var(--portfolio-accent, #e50914)'
                          : '#0e1015',
                        color: isCurrent ? '#ffffff' : '#9aa0ae',
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  )
                })}
              </div>

              <span className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#7e8494]">
                /{String(services.length).padStart(2, '0')}
              </span>
            </div>

            <p className="mt-2 truncate text-center font-mono text-[9px] uppercase tracking-[0.1em] text-[#7e8494]">
              {activeService?.title.split(' ')[0]}
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default Services
