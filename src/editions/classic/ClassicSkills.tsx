import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Film,
  LayoutGrid,
  X,
} from 'lucide-react'
import SectionHeader from './ClassicSectionHeader'
import SectionWatermark from './SectionWatermark'
import SkillMicroVisual from './SkillMicroVisual'
import type { Project, SkillGroup } from '../../types/portfolio'

type SkillFilter = 'all' | 'engineering' | 'media'
type ViewMode = 'filmstrip' | 'grid'

interface SkillsProps {
  skillGroups: SkillGroup[]
  projects?: Project[]
}

const SKILL_ALIASES: Record<string, string[]> = {
  'tailwind css': ['tailwind'],
  javascript: ['javascript', 'react', 'typescript'],
  html: ['html', 'react', 'web'],
  css: ['css', 'tailwind'],
  'app development': ['kotlin', 'flutter', 'compose', 'mobile', 'zenith', 'study'],
  'ui/ux': ['ui', 'tailwind', 'compose', 'design', 'theme'],
  dbms: ['supabase', 'sqlite', 'ledger', 'sync'],
  'java basics': ['java', 'kotlin'],
  'c basics': ['linux', 'cli', 'd-bus'],
}

function projectMatchesSkill(project: Project, skill: string): boolean {
  const needle = skill.toLowerCase().trim()
  if (needle === 'github') return Boolean(project.github)
  if (needle === 'vercel') {
    return Boolean(project.live && (project.live.includes('roshzen.in') || project.live.includes('vercel')))
  }
  const haystack = [
    project.title,
    project.idea,
    ...(project.stack || []),
    ...(project.features || []),
  ]
    .join(' ')
    .toLowerCase()

  if (haystack.includes(needle)) return true
  const aliases = SKILL_ALIASES[needle]
  return aliases ? aliases.some((a) => haystack.includes(a)) : false
}

function getBentoSpanClass(title: string, filter: SkillFilter): string {
  const key = title.toLowerCase()
  if (filter === 'engineering') {
    if (key.includes('frontend')) return 'xl:col-span-7'
    if (key.includes('program')) return 'xl:col-span-5'
    if (key.includes('tool')) return 'xl:col-span-5'
    if (key.includes('learn')) return 'xl:col-span-7'
    return 'xl:col-span-6'
  }
  if (filter === 'media') {
    if (key.includes('video')) return 'md:col-span-2 lg:col-span-12'
    if (key.includes('photo edit')) return 'lg:col-span-6'
    if (key.includes('broadcast') || key.includes('photograph')) return 'lg:col-span-6'
    return 'lg:col-span-6'
  }
  if (key.includes('frontend')) return 'xl:col-span-7'
  if (key.includes('program')) return 'xl:col-span-5'
  if (key.includes('tool')) return 'xl:col-span-5'
  if (key.includes('learn')) return 'xl:col-span-7'
  if (key.includes('video')) return 'md:col-span-2 lg:col-span-12'
  if (key.includes('photo edit')) return 'lg:col-span-6'
  if (key.includes('broadcast') || key.includes('photograph')) return 'lg:col-span-6'
  return ''
}

function SkillCardBody({
  group,
  index,
  activeSkill,
  onSelectSkill,
  externalProgress,
  compact = false,
}: {
  group: SkillGroup
  index: number
  activeSkill: string | null
  onSelectSkill: (skill: string) => void
  externalProgress?: number
  compact?: boolean
}) {
  const Icon = group.icon
  const isMedia = group.category === 'media'
  const hasSelectedSkill = Boolean(
    activeSkill && group.skills.some((s) => s.toLowerCase() === activeSkill.toLowerCase())
  )

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <article
      onMouseMove={handleSpotlight}
      className={`skill-card k-card k-spotlight-card k-border-beam group flex h-full flex-col justify-between rounded-[24px] p-5 ${
        compact ? 'sm:p-5' : 'sm:p-6'
      } ${isMedia ? 'k-media-card-rim' : ''} ${hasSelectedSkill ? 'is-beam-active' : ''}`}
    >
      <span className="k-border-beam-ring" aria-hidden="true" />

      <div className="relative z-10">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/[0.12] bg-white/[0.05] transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11"
              style={{ color: 'var(--portfolio-accent, #e50914)' }}
            >
              <Icon size={19} />
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-display text-[1.22rem] font-bold leading-tight tracking-tight text-white sm:text-[1.42rem]">
                {group.title}
              </h3>
              <p className="mt-0.5 line-clamp-1 text-xs leading-5 text-[#9aa0ae]">
                {group.subtitle || `${group.skills.length} tools & capabilities`}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`hidden rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] sm:inline-block ${
                isMedia
                  ? 'border-white/[0.2] bg-white/[0.08] text-white'
                  : 'border-white/[0.1] bg-white/[0.03] text-[#a6acb9]'
              }`}
            >
              {isMedia ? 'MEDIA' : 'DEV'}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#7e8494]">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="mt-3">
          <SkillMicroVisual groupTitle={group.title} externalProgress={externalProgress} />
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
        {group.skills.map((skill) => {
          const isSelected = activeSkill?.toLowerCase() === skill.toLowerCase()
          return (
            <motion.button
              key={skill}
              type="button"
              aria-pressed={isSelected}
              whileHover={{ y: -1.5, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              onClick={() => onSelectSkill(skill)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isSelected
                  ? 'border-transparent text-white shadow-sm'
                  : 'border-white/[0.1] bg-white/[0.04] text-[#e1e4eb] hover:border-white/25 hover:bg-white/[0.09] hover:text-white'
              }`}
              style={
                isSelected
                  ? {
                      background: 'var(--portfolio-accent, #e50914)',
                      boxShadow:
                        '0 6px 20px -8px rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.7)',
                    }
                  : undefined
              }
            >
              {skill}
            </motion.button>
          )
        })}
      </div>
    </article>
  )
}

function TiltSkillCard({
  group,
  index,
  activeSkill,
  onSelectSkill,
  spanClass,
  enableTilt,
}: {
  group: SkillGroup
  index: number
  activeSkill: string | null
  onSelectSkill: (skill: string) => void
  spanClass: string
  enableTilt: boolean
}) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const smoothRx = useSpring(rx, { stiffness: 260, damping: 24 })
  const smoothRy = useSpring(ry, { stiffness: 260, damping: 24 })

  const hasSelectedSkill = Boolean(
    activeSkill && group.skills.some((s) => s.toLowerCase() === activeSkill.toLowerCase())
  )

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.045, 0.22),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={
        enableTilt
          ? {
              rotateX: smoothRx,
              rotateY: smoothRy,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      onMouseMove={(e) => {
        if (!enableTilt) return
        const rect = e.currentTarget.getBoundingClientRect()
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
        ry.set(nx * 2.8)
        rx.set(-ny * 2.8)
      }}
      onMouseLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
      className={`k-focus-item ${spanClass} ${hasSelectedSkill ? 'is-focused' : ''}`}
    >
      <SkillCardBody
        group={group}
        index={index}
        activeSkill={activeSkill}
        onSelectSkill={onSelectSkill}
      />
    </motion.div>
  )
}

function DesktopEditSuite({
  groups,
  allSkillGroups,
  activeSkill,
  onSelectSkill,
  controlsHeader,
  usageStrip,
}: {
  groups: SkillGroup[]
  allSkillGroups: SkillGroup[]
  activeSkill: string | null
  onSelectSkill: (skill: string) => void
  controlsHeader: React.ReactNode
  usageStrip: React.ReactNode
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [stageWidth, setStageWidth] = useState(1280)
  const [progress, setProgress] = useState(0)

  const count = Math.max(1, groups.length)
  const frameWidth = Math.min(580, Math.max(440, Math.round(stageWidth * 0.44)))
  const gap = 36
  const stride = frameWidth + gap

  useEffect(() => {
    const update = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth || window.innerWidth)
      }
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    restDelta: 0.0005,
  })

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    setProgress(Math.max(0, Math.min(1, latest)))
  })

  const dollyX = useTransform(
    smoothProgress,
    [0, 1],
    [0, -(count - 1) * stride]
  )

  const activeFloatIdx = progress * (count - 1)
  const activeIdx = Math.round(activeFloatIdx)
  const activeGroup = groups[activeIdx] || groups[0]
  const isMediaMonitor = activeGroup?.category === 'media'

  // Subtle IDE -> Cinema viewfinder shutter clip wipe
  const firstMediaIdx = groups.findIndex((g) => g.category === 'media')
  const cinemaThreshold =
    firstMediaIdx > 0 && count > 1 ? Math.max(0.05, (firstMediaIdx - 0.5) / (count - 1)) : 0
  const cinemaBlend =
    firstMediaIdx === -1
      ? 0
      : firstMediaIdx === 0
      ? 1
      : Math.max(0, Math.min(1, (progress - cinemaThreshold) / 0.16))

  const jumpToIndex = (idx: number) => {
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const top = window.scrollY + rect.top
    const scrollable = Math.max(1, trackRef.current.offsetHeight - window.innerHeight)
    const targetProgress = count > 1 ? idx / (count - 1) : 0
    window.scrollTo({
      top: top + scrollable * targetProgress,
      behavior: 'smooth',
    })
  }

  // Ruler timecode formatting (5 sec per frame)
  const totalFrames = Math.round(progress * count * 5 * 24)
  const tcSec = String(Math.floor(totalFrames / 24)).padStart(2, '0')
  const tcFr = String(totalFrames % 24).padStart(2, '0')

  const outerHeightVh = 100 + Math.max(1, count - 1) * 44

  return (
    <div
      ref={trackRef}
      style={{ height: `${outerHeightVh}svh` }}
      className="relative hidden overflow-clip lg:block"
    >
      <div
        ref={stageRef}
        className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden pt-24 pb-6"
      >
        {/* Architectural IDE Grid Backdrop */}
        <div
          className="k-ide-grid pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-500"
          style={{ opacity: 0.7 - cinemaBlend * 0.4 }}
          aria-hidden="true"
        />

        {/* Dual-Row Opposing Scroll Watermark */}
        <SectionWatermark
          targetRef={trackRef}
          words={['FRONTEND', 'PYTHON', 'EDITING', 'PHOTO', 'LIVE']}
          echoWords={['CODE', 'CINEMA', 'BROADCAST']}
          direction="normal"
          className="top-24 sm:top-28"
        />

        {/* Cinema Viewfinder Shutter Wipe Layer */}
        <div
          className="pointer-events-none absolute inset-x-5 bottom-28 top-24 z-0 rounded-[24px] border border-white/[0.06]"
          style={{
            clipPath: `inset(0 ${(1 - cinemaBlend) * 100}% 0 0 round 24px)`,
            background:
              'radial-gradient(ellipse 60% 50% at 75% 45%, rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.1), transparent 70%)',
            opacity: cinemaBlend,
          }}
          aria-hidden="true"
        >
          <span className="k-viewfinder-corner left-4 top-4 rounded-tl-md border-l-2 border-t-2" />
          <span className="k-viewfinder-corner right-4 top-4 rounded-tr-md border-r-2 border-t-2" />
          <span className="k-viewfinder-corner bottom-4 left-4 rounded-bl-md border-b-2 border-l-2" />
          <span className="k-viewfinder-corner bottom-4 right-4 rounded-br-md border-b-2 border-r-2" />
        </div>

        {/* Top Stage Header + Mode/Filter Controls */}
        <div className="section-shell relative z-20">
          {controlsHeader}
        </div>

        {/* Horizontal Filmstrip Camera Dolly */}
        <div className="relative z-10 flex flex-1 items-center overflow-hidden py-3">
          <motion.div
            style={{
              x: dollyX,
              marginLeft: `calc(50% - ${frameWidth / 2}px)`,
              gap: `${gap}px`,
            }}
            className="flex items-center will-change-transform"
          >
            {groups.map((group, idx) => {
              const globalIdx = allSkillGroups.findIndex((g) => g.title === group.title)
              const dist = activeFloatIdx - idx
              const absDist = Math.abs(dist)
              const scale = Math.max(0.86, 1 - absDist * 0.1)
              const opacity = Math.max(0.2, 1 - absDist * 0.54)
              const rotateY = Math.max(-10, Math.min(10, dist * -7))
              // Local 0..1 window driving internal micro-visuals smoothly on scroll
              const localProgress = Math.max(0, Math.min(1, 0.5 - dist * 0.85))

              return (
                <div
                  key={group.title}
                  onClick={() => {
                    if (Math.abs(dist) > 0.35) jumpToIndex(idx)
                  }}
                  style={{
                    width: `${frameWidth}px`,
                    transform: `perspective(1200px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    transformOrigin: 'center center',
                  }}
                  className={`shrink-0 transition-[box-shadow] duration-200 ${
                    Math.abs(dist) > 0.35 ? 'cursor-pointer' : ''
                  }`}
                >
                  <SkillCardBody
                    group={group}
                    index={globalIdx >= 0 ? globalIdx : idx}
                    activeSkill={activeSkill}
                    onSelectSkill={onSelectSkill}
                    externalProgress={localProgress}
                  />
                </div>
              )
            })}
          </motion.div>
        </div>

        {/* Bottom Usage Strip + Giant Timecode Ruler & Playhead */}
        <div className="section-shell relative z-20 space-y-3">
          {usageStrip}

          <div className="rounded-2xl border border-white/[0.1] bg-[#0b0d12]/88 px-5 py-3.5 backdrop-blur-md">
            <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
              <div className="flex items-center gap-3 text-[#a6acb9]">
                <span
                  className="inline-flex items-center gap-1.5 font-semibold"
                  style={{ color: 'var(--portfolio-accent, #e50914)' }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {isMediaMonitor ? 'CINEMA MONITOR' : 'IDE WORKBENCH'}
                </span>
                <span className="text-white/25">|</span>
                <span className="tabular-nums text-white">
                  FRAME {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(count).padStart(2, '0')}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden text-[#7e8494] xl:inline">
                  Scroll or click markers
                </span>
                <span
                  className="rounded border border-white/[0.1] bg-black/50 px-2 py-0.5 tabular-nums"
                  style={{ color: 'var(--portfolio-accent, #e50914)' }}
                >
                  00:{tcSec}:{tcFr}
                </span>
              </div>
            </div>

            {/* Interactive Ruler Track */}
            <div className="relative pt-2 pb-1">
              <div className="h-1 w-full rounded-full bg-white/[0.1]" />
              <div
                className="pointer-events-none absolute left-0 top-2 h-1 rounded-full"
                style={{
                  width: `${progress * 100}%`,
                  background: 'var(--portfolio-accent, #e50914)',
                }}
              />

              {/* Playhead Needle */}
              <div
                className="pointer-events-none absolute top-0.5 bottom-0 w-[2px] -translate-x-1/2"
                style={{
                  left: `${progress * 100}%`,
                  background: 'var(--portfolio-accent, #e50914)',
                }}
              >
                <span
                  className="absolute -top-0.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px]"
                  style={{ background: 'var(--portfolio-accent, #e50914)' }}
                />
              </div>

              {/* Chapter Marker Buttons */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                {groups.map((group, idx) => {
                  const isCurrent = idx === activeIdx
                  return (
                    <button
                      key={group.title}
                      type="button"
                      onClick={() => jumpToIndex(idx)}
                      className={`cursor-pointer truncate font-mono text-[10px] uppercase tracking-[0.1em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        isCurrent
                          ? 'font-semibold text-white'
                          : 'text-[#7e8494] hover:text-[#d6dae4]'
                      }`}
                    >
                      <span
                        className="mr-1 tabular-nums"
                        style={{
                          color: isCurrent
                            ? 'var(--portfolio-accent, #e50914)'
                            : undefined,
                        }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="hidden xl:inline">{group.title.split(' ')[0]}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function MobileSnapCarousel({
  groups,
  allSkillGroups,
  activeSkill,
  onSelectSkill,
}: {
  groups: SkillGroup[]
  allSkillGroups: SkillGroup[]
  activeSkill: string | null
  onSelectSkill: (skill: string) => void
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el) return
    const firstChild = el.firstElementChild as HTMLElement | null
    const step = (firstChild?.offsetWidth || 300) + 12
    const idx = Math.round(el.scrollLeft / step)
    setActiveIdx(Math.max(0, Math.min(groups.length - 1, idx)))
  }

  const scrollTo = (idx: number) => {
    const el = scrollerRef.current
    if (!el) return
    const target = el.children[idx] as HTMLElement | undefined
    target?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    setActiveIdx(idx)
  }

  return (
    <div className="lg:hidden">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="k-filmstrip-snap no-scrollbar -mx-3 flex gap-3 overflow-x-auto px-3 pb-3"
      >
        {groups.map((group, idx) => {
          const globalIdx = allSkillGroups.findIndex((g) => g.title === group.title)
          return (
            <div key={group.title} className="w-[calc(100vw-38px)] max-w-[420px] shrink-0">
              <SkillCardBody
                group={group}
                index={globalIdx >= 0 ? globalIdx : idx}
                activeSkill={activeSkill}
                onSelectSkill={onSelectSkill}
                compact
              />
            </div>
          )
        })}
      </div>

      {/* Compact Mobile Ruler Controls */}
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-1.5">
          {groups.map((g, idx) => (
            <button
              key={g.title}
              type="button"
              aria-label={`Jump to ${g.title}`}
              onClick={() => scrollTo(idx)}
              className="h-1.5 flex-1 cursor-pointer rounded-full bg-white/[0.12] transition-colors"
              style={
                idx === activeIdx
                  ? { background: 'var(--portfolio-accent, #e50914)' }
                  : undefined
              }
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] tabular-nums text-[#a6acb9]">
            {String(activeIdx + 1).padStart(2, '0')}/{String(groups.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            aria-label="Previous skill"
            onClick={() => scrollTo(Math.max(0, activeIdx - 1))}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/[0.12] bg-white/[0.04] text-white"
          >
            <ArrowLeft size={13} />
          </button>
          <button
            type="button"
            aria-label="Next skill"
            onClick={() => scrollTo(Math.min(groups.length - 1, activeIdx + 1))}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/[0.12] bg-white/[0.04] text-white"
          >
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

function Skills({ skillGroups, projects = [] }: SkillsProps) {
  const gridSectionRef = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()
  const [filter, setFilter] = useState<SkillFilter>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('filmstrip')
  const [activeSkill, setActiveSkill] = useState<string | null>(null)
  const [enableTilt, setEnableTilt] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncReduced = () => {
      if (mq.matches) setViewMode('grid')
    }
    syncReduced()
    mq.addEventListener('change', syncReduced)
    return () => mq.removeEventListener('change', syncReduced)
  }, [])

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setEnableTilt(finePointer.matches && !prefersReduced)
    sync()
    finePointer.addEventListener('change', sync)
    return () => finePointer.removeEventListener('change', sync)
  }, [prefersReduced])

  const engineeringGroups = useMemo(
    () => skillGroups.filter((g) => g.category !== 'media'),
    [skillGroups]
  )
  const mediaGroups = useMemo(
    () => skillGroups.filter((g) => g.category === 'media'),
    [skillGroups]
  )

  const visibleGroups = useMemo(() => {
    if (filter === 'engineering') return engineeringGroups
    if (filter === 'media') return mediaGroups
    return skillGroups
  }, [filter, skillGroups, engineeringGroups, mediaGroups])

  const engineeringChips = useMemo(
    () => Array.from(new Set(engineeringGroups.flatMap((g) => g.skills))),
    [engineeringGroups]
  )
  const mediaChips = useMemo(
    () => Array.from(new Set(mediaGroups.flatMap((g) => g.skills))),
    [mediaGroups]
  )

  const matchedProjects = useMemo(() => {
    if (!activeSkill) return []
    return projects.filter((p) => projectMatchesSkill(p, activeSkill))
  }, [activeSkill, projects])

  const isSelectedMediaSkill = useMemo(() => {
    if (!activeSkill) return false
    return mediaGroups.some((g) =>
      g.skills.some((s) => s.toLowerCase() === activeSkill.toLowerCase())
    )
  }, [activeSkill, mediaGroups])

  const handleSelectSkill = (skill: string) => {
    setActiveSkill((prev) => (prev?.toLowerCase() === skill.toLowerCase() ? null : skill))
  }

  const tabs: { id: SkillFilter; label: string; shortLabel?: string; count: number }[] = [
    { id: 'all', label: 'All', count: skillGroups.length },
    { id: 'engineering', label: 'Engineering', shortLabel: 'Dev', count: engineeringGroups.length },
    { id: 'media', label: 'Creative & Media', shortLabel: 'Media', count: mediaGroups.length },
  ]

  const filterAndModeBar = (compact: boolean) => (
    <div
      className={`flex flex-wrap items-center gap-2 ${
        compact ? 'justify-end' : 'justify-between lg:justify-end'
      }`}
    >
      <div className="isolate flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const isActive = filter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(tab.id)}
              className={`relative inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors sm:min-h-[42px] sm:px-4 sm:text-[11px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isActive ? 'font-semibold text-[#08090c]' : 'text-[#a6acb9] hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={compact ? 'skills-filter-pill-stage' : 'skills-filter-pill'}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 z-0 rounded-full bg-[#f5f6f8]"
                />
              )}
              {!isActive && (
                <span className="absolute inset-0 z-0 rounded-full border border-white/[0.1]" />
              )}
              <span className="relative z-10">
                {tab.shortLabel ? (
                  <>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </>
                ) : (
                  tab.label
                )}
              </span>
              <span className="relative z-10 tabular-nums opacity-65">{tab.count}</span>
            </button>
          )
        })}
      </div>

      {/* Filmstrip <-> Grid Mode Switch */}
      <div className="isolate hidden shrink-0 items-center rounded-full border border-white/[0.12] bg-black/40 p-1 lg:inline-flex">
        {(
          [
            { id: 'filmstrip', label: 'Edit Suite', icon: Film },
            { id: 'grid', label: 'Grid', icon: LayoutGrid },
          ] as const
        ).map((m) => {
          const ModeIcon = m.icon
          const active = viewMode === m.id
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => setViewMode(m.id)}
              className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                active ? 'font-semibold text-white' : 'text-[#9aa0ae] hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={compact ? 'skills-mode-pill-stage' : 'skills-mode-pill'}
                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                  className="absolute inset-0 z-0 rounded-full"
                  style={{ background: 'var(--portfolio-accent, #e50914)' }}
                />
              )}
              <ModeIcon size={12} className="relative z-10" />
              <span className="relative z-10">{m.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  const usageStripNode = (
    <AnimatePresence initial={false}>
      {activeSkill && (
        <motion.div
          key={activeSkill}
          initial={{ opacity: 0, y: -8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.99 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="k-card flex flex-col gap-2.5 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.48)' }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
              <span style={{ color: 'var(--portfolio-accent, #e50914)' }} className="font-semibold">
                Selected
              </span>
              <span className="text-white">{activeSkill}</span>
            </div>

            {matchedProjects.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#a6acb9]">Used in:</span>
                {matchedProjects.map((project) => (
                  <a
                    key={project.id || project.title}
                    href="#projects"
                    className="inline-flex max-w-full items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.05] px-2.5 py-0.5 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white/[0.1]"
                  >
                    <span className="truncate">{project.title}</span>
                    {project.releaseTag && (
                      <span
                        className="shrink-0 font-mono text-[9.5px]"
                        style={{ color: 'var(--portfolio-accent, #e50914)' }}
                      >
                        {project.releaseTag}
                      </span>
                    )}
                    <ArrowUpRight size={11} className="shrink-0 opacity-75" />
                  </a>
                ))}
              </div>
            ) : isSelectedMediaSkill ? (
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#a6acb9]">
                  Production &amp; broadcast workflow skill — see deliverables below.
                </span>
                <a
                  href="#services"
                  className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.05] px-2.5 py-0.5 text-xs font-medium text-white hover:border-white/35"
                >
                  What I Build
                  <ArrowUpRight size={11} />
                </a>
              </div>
            ) : (
              <p className="mt-1 text-xs text-[#a6acb9]">
                Core engineering capability applied across builds &amp; experiments.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setActiveSkill(null)}
            className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center justify-center gap-1 self-start rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#d6dae4] hover:border-white/30 hover:text-white sm:self-center"
          >
            <X size={12} />
            Clear
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <section id="skills" className="relative z-10 py-14 sm:py-20 lg:py-0">
      {/* Desktop: Scroll-Scrubbed Edit Suite Filmstrip */}
      {viewMode === 'filmstrip' && (
        <DesktopEditSuite
          groups={visibleGroups}
          allSkillGroups={skillGroups}
          activeSkill={activeSkill}
          onSelectSkill={handleSelectSkill}
          controlsHeader={
            <div className="flex items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#8d94a5]">
                  <span
                    className="h-[2px] w-7"
                    style={{ background: 'var(--portfolio-accent, #e50914)' }}
                  />
                  <span className="tabular-nums text-white">02</span>
                  <span>Capabilities &amp; Tools</span>
                </div>
                <h2 className="font-display mt-2.5 text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.04] tracking-[-0.04em] text-white">
                  Scroll to scrub from code to cinema.
                </h2>
              </div>
              {filterAndModeBar(true)}
            </div>
          }
          usageStrip={usageStripNode}
        />
      )}

      {/* Mobile Filmstrip Snap Carousel + Desktop Grid Mode */}
      <div
        ref={gridSectionRef}
        className={`section-shell relative ${
          viewMode === 'filmstrip' ? 'py-4 lg:hidden' : 'py-16 sm:py-24 md:py-28'
        }`}
      >
        <SectionWatermark
          targetRef={gridSectionRef}
          words={['FRONTEND', 'PYTHON', 'EDITING', 'PHOTO', 'LIVE']}
          echoWords={['CODE', 'CINEMA', 'BROADCAST']}
          direction="normal"
          className={viewMode === 'filmstrip' ? 'top-2 lg:hidden' : 'top-14 sm:top-20'}
        />
        <div className="relative z-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            indexLabel="02"
            eyebrow="Capabilities & Tools"
            title="Software engineering meets visual media production."
            text="Swipe or interact with the live previews — click any tool to cross-highlight where it shows up in my built work."
          />
          <div className="mb-6 sm:mb-8 lg:mb-14">{filterAndModeBar(false)}</div>
        </div>

        {/* Mobile snap carousel (when filmstrip) */}
        {viewMode === 'filmstrip' && (
          <div className="space-y-4 lg:hidden">
            {usageStripNode}
            <MobileSnapCarousel
              groups={visibleGroups}
              allSkillGroups={skillGroups}
              activeSkill={activeSkill}
              onSelectSkill={handleSelectSkill}
            />
          </div>
        )}

        {/* Full Bento Grid + Dual-Track Marquee (Grid mode) */}
        {viewMode === 'grid' && (
          <>
            <div className="mb-8 space-y-2.5 sm:mb-10" aria-label="Interactive tool ticker">
              <div className="k-skill-marquee">
                <div className="k-skill-marquee-track">
                  {[...engineeringChips, ...engineeringChips].map((chip, idx) => {
                    const selected = activeSkill?.toLowerCase() === chip.toLowerCase()
                    return (
                      <button
                        key={`eng-${chip}-${idx}`}
                        type="button"
                        onClick={() => handleSelectSkill(chip)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                          selected
                            ? 'border-transparent text-white'
                            : 'border-white/[0.09] bg-white/[0.025] text-[#c4c9d4] hover:border-white/25 hover:text-white'
                        }`}
                        style={
                          selected
                            ? { background: 'var(--portfolio-accent, #e50914)' }
                            : undefined
                        }
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            background: selected ? '#ffffff' : 'var(--portfolio-accent, #e50914)',
                          }}
                        />
                        {chip}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="k-skill-marquee">
                <div className="k-skill-marquee-track is-reverse">
                  {[...mediaChips, ...mediaChips].map((chip, idx) => {
                    const selected = activeSkill?.toLowerCase() === chip.toLowerCase()
                    return (
                      <button
                        key={`med-${chip}-${idx}`}
                        type="button"
                        onClick={() => handleSelectSkill(chip)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                          selected
                            ? 'border-transparent text-white'
                            : 'border-white/[0.09] bg-white/[0.02] text-[#a9b0bd] hover:border-white/25 hover:text-white'
                        }`}
                        style={
                          selected
                            ? { background: 'var(--portfolio-accent, #e50914)' }
                            : undefined
                        }
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            background: selected ? '#ffffff' : 'rgba(255,255,255,0.38)',
                          }}
                        />
                        {chip}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="mb-8">{usageStripNode}</div>

            <AnimatePresence mode="wait">
              {filter === 'all' && (
                <motion.div
                  key="skills-all"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-10"
                >
                  <div>
                    <div className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#9aa0ae]">
                      <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>01</span>
                      <span>Software Engineering</span>
                      <span className="h-px flex-1 bg-white/[0.08]" />
                    </div>
                    <div className="k-focus-dim grid gap-5 md:grid-cols-2 xl:grid-cols-12">
                      {engineeringGroups.map((group, idx) => (
                        <TiltSkillCard
                          key={group.title}
                          group={group}
                          index={idx}
                          activeSkill={activeSkill}
                          onSelectSkill={handleSelectSkill}
                          spanClass={getBentoSpanClass(group.title, filter)}
                          enableTilt={enableTilt}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#9aa0ae]">
                      <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>02</span>
                      <span>Creative, Editing &amp; Broadcast</span>
                      <span className="h-px flex-1 bg-white/[0.08]" />
                    </div>
                    <div className="k-focus-dim grid gap-5 md:grid-cols-2 lg:grid-cols-12">
                      {mediaGroups.map((group, idx) => (
                        <TiltSkillCard
                          key={group.title}
                          group={group}
                          index={engineeringGroups.length + idx}
                          activeSkill={activeSkill}
                          onSelectSkill={handleSelectSkill}
                          spanClass={getBentoSpanClass(group.title, filter)}
                          enableTilt={enableTilt}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {filter === 'engineering' && (
                <motion.div
                  key="skills-engineering"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="k-focus-dim grid gap-5 md:grid-cols-2 xl:grid-cols-12"
                >
                  {engineeringGroups.map((group, idx) => (
                    <TiltSkillCard
                      key={group.title}
                      group={group}
                      index={idx}
                      activeSkill={activeSkill}
                      onSelectSkill={handleSelectSkill}
                      spanClass={getBentoSpanClass(group.title, filter)}
                      enableTilt={enableTilt}
                    />
                  ))}
                </motion.div>
              )}

              {filter === 'media' && (
                <motion.div
                  key="skills-media"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="k-focus-dim grid gap-5 md:grid-cols-2 lg:grid-cols-12"
                >
                  {mediaGroups.map((group, idx) => (
                    <TiltSkillCard
                      key={group.title}
                      group={group}
                      index={idx}
                      activeSkill={activeSkill}
                      onSelectSkill={handleSelectSkill}
                      spanClass={getBentoSpanClass(group.title, filter)}
                      enableTilt={enableTilt}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
        </div>
      </div>
    </section>
  )
}

export default Skills
