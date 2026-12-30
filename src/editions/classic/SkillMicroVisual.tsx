import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  Camera,
  GitBranch,
  Monitor,
  Play,
  Pause,
  Radio,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react'

interface SkillMicroVisualProps {
  groupTitle: string
  /** Optional 0..1 progress driven by filmstrip scroll position */
  externalProgress?: number
}

function FrontendVisual() {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: 'var(--portfolio-accent, #e50914)' }}
          />
          <span className="ml-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9aa0ae]">
            Responsive Preview
          </span>
        </div>

        <div className="isolate flex items-center rounded-full border border-white/[0.1] bg-black/40 p-0.5">
          {(
            [
              { id: 'desktop', icon: Monitor, label: 'Desktop preview' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile preview' },
            ] as const
          ).map((mode) => {
            const ModeIcon = mode.icon
            const active = viewport === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                aria-label={mode.label}
                aria-pressed={active}
                onClick={(e) => {
                  e.stopPropagation()
                  setViewport(mode.id)
                }}
                className={`relative grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-colors ${
                  active ? 'text-[#08090c]' : 'text-[#9aa0ae] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skill-fe-viewport-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 z-0 rounded-full bg-[#f5f6f8]"
                  />
                )}
                <ModeIcon size={12} className="relative z-10" />
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex h-[96px] items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className={`flex h-full flex-col justify-between rounded-lg border border-white/[0.12] bg-[#0e1118] p-2.5 ${
            viewport === 'desktop' ? 'w-full' : 'w-[104px]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <motion.span
              layout
              className="h-2 w-10 rounded-full"
              style={{ background: 'var(--portfolio-accent, #e50914)' }}
            />
            <motion.span layout className="flex gap-1">
              <span className="h-1.5 w-3 rounded-full bg-white/20" />
              <span className="h-1.5 w-3 rounded-full bg-white/20" />
            </motion.span>
          </div>
          <div
            className={`grid gap-1.5 ${
              viewport === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'
            }`}
          >
            {[0, 1, 2].map((cell) => (
              <motion.div
                layout
                key={cell}
                className={`rounded-md border border-white/[0.08] bg-white/[0.04] ${
                  viewport === 'desktop' ? 'h-9' : cell === 0 ? 'h-5' : 'h-2.5'
                }`}
                style={
                  cell === 0
                    ? {
                        borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.4)',
                        background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.14)',
                      }
                    : undefined
                }
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function ProgrammingVisual() {
  const prefersReduced = useReducedMotion()
  const [step, setStep] = useState(0)
  const steps = ['parse(input)', 'validate(rules)', 'return output']

  useEffect(() => {
    if (prefersReduced) return
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % steps.length)
    }, 1700)
    return () => window.clearInterval(id)
  }, [prefersReduced, steps.length])

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#090b10] p-4 font-mono">
      <div className="mb-3 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#9aa0ae]">
        <span>Logic Pipeline</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Clean
        </span>
      </div>
      <div className="space-y-1.5">
        {steps.map((label, idx) => {
          const active = idx === step
          return (
            <div
              key={label}
              className="flex items-center justify-between rounded-lg border px-2.5 py-2 text-[11px] transition-colors duration-300"
              style={{
                borderColor: active
                  ? 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.5)'
                  : 'rgba(255,255,255,0.06)',
                background: active
                  ? 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.12)'
                  : 'rgba(255,255,255,0.02)',
                color: active ? '#f5f6f8' : '#9aa0ae',
              }}
            >
              <span className="flex items-center gap-2">
                <span className="text-[10px] opacity-60">0{idx + 1}</span>
                <span>{label}</span>
              </span>
              {active && (
                <motion.span
                  layoutId="skill-prog-cursor"
                  className="h-3 w-[2px]"
                  style={{ background: 'var(--portfolio-accent, #e50914)' }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ToolsVisual({ externalProgress }: { externalProgress?: number }) {
  const prefersReduced = useReducedMotion()

  // Interpolate dot along init -> branch -> feat -> review -> merge -> vercel
  const getScrollPoint = (t: number) => {
    const p = Math.max(0, Math.min(1, t))
    const segs = [
      { t: 0, x: 16, y: 26 },
      { t: 0.2, x: 62, y: 26 },
      { t: 0.42, x: 112, y: 60 },
      { t: 0.65, x: 178, y: 60 },
      { t: 0.85, x: 226, y: 26 },
      { t: 1, x: 264, y: 26 },
    ]
    for (let i = 0; i < segs.length - 1; i++) {
      if (p >= segs[i].t && p <= segs[i + 1].t) {
        const local = (p - segs[i].t) / (segs[i + 1].t - segs[i].t)
        return {
          x: segs[i].x + (segs[i + 1].x - segs[i].x) * local,
          y: segs[i].y + (segs[i + 1].y - segs[i].y) * local,
        }
      }
    }
    return { x: 264, y: 26 }
  }

  const scrollPt = typeof externalProgress === 'number' ? getScrollPoint(externalProgress) : null

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#090b10] p-4">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#9aa0ae]">
        <span className="inline-flex items-center gap-1.5">
          <GitBranch size={11} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
          Git → Deploy Flow
        </span>
        <span className="text-emerald-400">Synced</span>
      </div>

      <svg
        viewBox="0 0 280 86"
        className="h-[86px] w-full overflow-visible"
        role="img"
        aria-label="Branch merge and deploy flow"
      >
        {/* Main branch */}
        <path
          d="M 16 26 L 264 26"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {/* Feature branch */}
        <path
          d="M 62 26 C 84 26 88 60 112 60 L 178 60 C 202 60 206 26 226 26"
          stroke="rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.55)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* Animated pulse along branch (scroll-driven in Filmstrip, looping in Grid) */}
        {scrollPt ? (
          <circle
            cx={scrollPt.x}
            cy={scrollPt.y}
            r="4.5"
            fill="var(--portfolio-accent, #e50914)"
          />
        ) : (
          !prefersReduced && (
            <motion.circle
              r="3.5"
              fill="var(--portfolio-accent, #e50914)"
              initial={{ cx: 16, cy: 26, opacity: 0 }}
              animate={{
                cx: [16, 62, 112, 178, 226, 264],
                cy: [26, 26, 60, 60, 26, 26],
                opacity: [0, 1, 1, 1, 1, 0],
              }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          )
        )}

        {/* Nodes */}
        {[
          { cx: 16, cy: 26, label: 'init' },
          { cx: 62, cy: 26, label: 'branch' },
          { cx: 112, cy: 60, label: 'feat' },
          { cx: 178, cy: 60, label: 'review' },
          { cx: 226, cy: 26, label: 'merge' },
          { cx: 264, cy: 26, label: 'vercel' },
        ].map((node) => (
          <g key={node.label}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="5"
              fill="#0e1118"
              stroke={
                node.cy === 60 || node.label === 'vercel'
                  ? 'var(--portfolio-accent, #e50914)'
                  : 'rgba(255,255,255,0.4)'
              }
              strokeWidth="2"
            />
            <text
              x={node.cx}
              y={node.cy === 60 ? 78 : 13}
              textAnchor="middle"
              fill="#9aa0ae"
              fontSize="8.5"
              fontFamily="'JetBrains Mono', monospace"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function LearningVisual() {
  const nodes = [
    { id: 'DBMS', x: 18, y: 28 },
    { id: 'React', x: 44, y: 70 },
    { id: 'App Dev', x: 68, y: 28 },
    { id: 'UI/UX', x: 82, y: 70 },
  ]
  const [active, setActive] = useState('React')

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#090b10] p-4">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#9aa0ae]">
        <span>Connected Growth Map</span>
        <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>{active}</span>
      </div>

      <div className="isolate relative h-[92px] overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.015]">
        <svg className="absolute inset-0 z-0 h-full w-full" aria-hidden="true">
          {[
            [0, 1],
            [1, 2],
            [2, 3],
            [1, 3],
            [0, 2],
          ].map(([a, b]) => {
            const isLit = nodes[a].id === active || nodes[b].id === active
            return (
              <line
                key={`${a}-${b}`}
                x1={`${nodes[a].x}%`}
                y1={`${nodes[a].y}%`}
                x2={`${nodes[b].x}%`}
                y2={`${nodes[b].y}%`}
                stroke={
                  isLit
                    ? 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.72)'
                    : 'rgba(255,255,255,0.1)'
                }
                strokeWidth={isLit ? 1.6 : 1}
              />
            )
          })}
        </svg>

        {nodes.map((node) => {
          const isActive = node.id === active
          return (
            <button
              key={node.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setActive(node.id)
              }}
              onMouseEnter={() => setActive(node.id)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] transition-transform duration-200 hover:scale-105 ${
                isActive
                  ? 'border-transparent font-semibold text-white'
                  : 'border-white/[0.14] bg-[#0e1118] text-[#c4c9d4] hover:border-white/30'
              }`}
            >
              {isActive && (
                <span
                  className="pointer-events-none absolute inset-0 z-0 rounded-full"
                  style={{ background: 'var(--portfolio-accent, #e50914)' }}
                />
              )}
              <span className="relative z-10">{node.id}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function VideoEditingVisual({ externalProgress }: { externalProgress?: number }) {
  const prefersReduced = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const [playhead, setPlayhead] = useState(34)
  const [playing, setPlaying] = useState(typeof externalProgress !== 'number')
  const [isScrubbing, setIsScrubbing] = useState(false)
  const [manualOverride, setManualOverride] = useState(false)

  useEffect(() => {
    if (typeof externalProgress === 'number' && !manualOverride && !isScrubbing) {
      setPlayhead(6 + Math.max(0, Math.min(1, externalProgress)) * 88)
    }
  }, [externalProgress, manualOverride, isScrubbing])

  useEffect(() => {
    if (!playing || isScrubbing || prefersReduced) return
    const id = window.setInterval(() => {
      setPlayhead((p) => (p >= 98 ? 4 : p + 0.55))
    }, 55)
    return () => window.clearInterval(id)
  }, [playing, isScrubbing, prefersReduced])

  const updateFromClientX = (clientX: number) => {
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    setPlayhead(pct)
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation()
    setManualOverride(true)
    setIsScrubbing(true)
    setPlaying(false)
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return
    e.stopPropagation()
    updateFromClientX(e.clientX)
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return
    e.stopPropagation()
    setIsScrubbing(false)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setPlaying(false)
      setPlayhead((p) => Math.max(0, p - 4))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setPlaying(false)
      setPlayhead((p) => Math.min(100, p + 4))
    } else if (e.key === ' ') {
      e.preventDefault()
      setPlaying((v) => !v)
    }
  }

  const totalFrames = Math.round((playhead / 100) * 30 * 24)
  const seconds = String(Math.floor(totalFrames / 24)).padStart(2, '0')
  const frames = String(totalFrames % 24).padStart(2, '0')

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#090b10] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={playing ? 'Pause timeline preview' : 'Play timeline preview'}
            aria-pressed={playing}
            onClick={(e) => {
              e.stopPropagation()
              setManualOverride(true)
              setPlaying((v) => !v)
            }}
            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-white/[0.14] bg-white/[0.05] text-white transition hover:border-white/30"
          >
            {playing && !prefersReduced ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#b4b9c6]">
            Drag timeline to scrub
          </span>
        </div>

        <span
          className="rounded-md border border-white/[0.1] bg-black/50 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
          style={{ color: 'var(--portfolio-accent, #e50914)' }}
        >
          00:{seconds}:{frames}
        </span>
      </div>

      {/* Scrubbable NLE Tracks */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Video timeline playhead"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(playhead)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative cursor-ew-resize touch-pan-y select-none space-y-1.5 rounded-xl border border-white/[0.06] bg-black/40 p-2.5 pt-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      >
        {/* Ruler ticks */}
        <div className="pointer-events-none absolute inset-x-2.5 top-1.5 flex justify-between font-mono text-[8px] text-[#6d7484]">
          <span>00:00</span>
          <span>00:08</span>
          <span>00:15</span>
          <span>00:22</span>
          <span>00:30</span>
        </div>

        {/* V2 Overlay track */}
        <div className="flex h-5 items-center gap-1.5">
          <span className="w-5 shrink-0 font-mono text-[9px] text-[#7e8494]">V2</span>
          <div className="relative flex flex-1 gap-1.5">
            <div className="h-4 w-[18%] rounded-sm border border-white/[0.1] bg-transparent" />
            <div
              className="flex h-4 w-[24%] items-center rounded-sm border px-1.5 font-mono text-[8px] text-white"
              style={{
                borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.55)',
                background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.24)',
              }}
            >
              Title
            </div>
            <div className="flex-1" />
            <div
              className="flex h-4 w-[22%] items-center rounded-sm border px-1.5 font-mono text-[8px] text-white/90"
              style={{
                borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.4)',
                background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.14)',
              }}
            >
              Grade
            </div>
          </div>
        </div>

        {/* V1 Main footage track */}
        <div className="flex h-6 items-center gap-1.5">
          <span className="w-5 shrink-0 font-mono text-[9px] text-[#7e8494]">V1</span>
          <div className="flex flex-1 gap-1">
            {[
              { w: '28%', label: 'A-ROLL_01' },
              { w: '22%', label: 'B-ROLL_CUT' },
              { w: '30%', label: 'TRANSITION' },
              { w: '20%', label: 'OUTRO' },
            ].map((clip, i) => (
              <div
                key={clip.label}
                style={{ width: clip.w }}
                className={`flex h-5 items-center truncate rounded-sm border px-1.5 font-mono text-[8px] ${
                  i === 1
                    ? 'border-white/25 bg-white/[0.11] text-white'
                    : 'border-white/[0.1] bg-white/[0.06] text-[#c4c9d4]'
                }`}
              >
                <span className="truncate">{clip.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* A1 Audio waveform track */}
        <div className="flex h-5 items-center gap-1.5">
          <span className="w-5 shrink-0 font-mono text-[9px] text-[#7e8494]">A1</span>
          <div className="flex h-4 flex-1 items-center gap-[2px] overflow-hidden rounded-sm border border-emerald-500/20 bg-emerald-500/[0.07] px-1">
            {[
              28, 56, 42, 78, 60, 34, 86, 68, 48, 92, 62, 40, 74, 52, 88, 64, 38, 82, 54,
              70, 44, 62, 84, 50, 36, 76, 58, 68, 42, 80, 56, 46, 72, 34,
            ].map((bar, idx) => (
              <span
                key={idx}
                className="flex-1 rounded-full bg-emerald-400/65"
                style={{ height: `${bar}%` }}
              />
            ))}
          </div>
        </div>

        {/* Playhead needle */}
        <div
          className="pointer-events-none absolute inset-y-1.5 w-[2px] -translate-x-1/2"
          style={{
            left: `calc(10px + (100% - 20px) * ${playhead / 100})`,
            background: 'var(--portfolio-accent, #e50914)',
          }}
        >
          <span
            className="absolute -top-0.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px]"
            style={{ background: 'var(--portfolio-accent, #e50914)' }}
          />
        </div>
      </div>
    </div>
  )
}

function PhotoFrameArtwork({ graded }: { graded: boolean }) {
  return (
    <svg
      viewBox="0 0 360 150"
      className="h-full w-full object-cover"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={graded ? 'skyGraded' : 'skyRaw'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={graded ? '#11131a' : '#1b1d21'} />
          <stop
            offset="55%"
            stopColor={graded ? '#1f1c24' : '#2c2f36'}
            style={
              graded
                ? { stopColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.36)' }
                : undefined
            }
          />
          <stop
            offset="100%"
            stopColor={graded ? '#522026' : '#40444d'}
            style={
              graded
                ? { stopColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.72)' }
                : undefined
            }
          />
        </linearGradient>
        <radialGradient id={graded ? 'sunGraded' : 'sunRaw'} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={graded ? '#ffe4cc' : '#9ca1ab'}
            stopOpacity={graded ? '0.96' : '0.45'}
          />
          <stop
            offset="58%"
            stopColor={graded ? '#e50914' : '#636873'}
            stopOpacity={graded ? '0.42' : '0.16'}
            style={
              graded
                ? { stopColor: 'var(--portfolio-accent, #e50914)' }
                : undefined
            }
          />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="150" fill={`url(#${graded ? 'skyGraded' : 'skyRaw'})`} />
      <circle cx="220" cy="72" r="56" fill={`url(#${graded ? 'sunGraded' : 'sunRaw'})`} />
      <circle cx="220" cy="72" r="18" fill={graded ? '#ffd0b3' : '#aeb3bd'} opacity={graded ? '0.92' : '0.55'} />
      {/* Mountain silhouettes */}
      <path
        d="M0 150 L0 106 L58 68 L114 98 L176 58 L244 96 L300 66 L360 102 L360 150 Z"
        fill={graded ? '#181014' : '#262930'}
      />
      <path
        d="M0 150 L0 120 L74 92 L148 118 L216 84 L292 114 L360 94 L360 150 Z"
        fill={graded ? '#0c090b' : '#1b1d22'}
      />
      {/* Framing corner brackets */}
      <g stroke={graded ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.22)'} strokeWidth="1" fill="none">
        <path d="M18 30 V18 H30" />
        <path d="M330 18 H342 V30" />
        <path d="M18 120 V132 H30" />
        <path d="M330 132 H342 V120" />
      </g>
    </svg>
  )
}

function PhotoEditingVisual({ externalProgress }: { externalProgress?: number }) {
  const [split, setSplit] = useState(52)
  const [manualOverride, setManualOverride] = useState(false)

  useEffect(() => {
    if (typeof externalProgress === 'number' && !manualOverride) {
      setSplit(Math.round(16 + Math.max(0, Math.min(1, externalProgress)) * 70))
    }
  }, [externalProgress, manualOverride])

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#090b10] p-4">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#9aa0ae]">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal size={11} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
          RAW / Grade Split
        </span>
        <span className="tabular-nums text-[#c4c9d4]">{split}%</span>
      </div>

      <div className="k-photo-grid relative h-[112px] select-none overflow-hidden rounded-xl border border-white/[0.08]">
        {/* Right side: Graded */}
        <div className="absolute inset-0">
          <PhotoFrameArtwork graded />
        </div>

        {/* Left side: RAW clipped by split */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <PhotoFrameArtwork graded={false} />
        </div>

        {/* Corner Labels */}
        <span className="pointer-events-none absolute left-2.5 top-2 rounded-full border border-white/[0.14] bg-black/60 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#cfd3dd]">
          RAW
        </span>
        <span
          className="pointer-events-none absolute right-2.5 top-2 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white"
          style={{
            borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.55)',
            background: 'rgba(0,0,0,0.65)',
          }}
        >
          Graded
        </span>

        {/* Divider line + handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white/85"
          style={{ left: `${split}%` }}
        >
          <span
            className="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-[#0b0d12] text-[10px] font-bold text-white shadow-lg"
            style={{
              boxShadow: '0 0 0 2px rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.45)',
            }}
          >
            ⇆
          </span>
        </div>

        {/* Accessible native range overlay for smooth mouse/touch/keyboard dragging */}
        <input
          type="range"
          min={8}
          max={92}
          value={split}
          aria-label="Compare raw and graded color split"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.currentTarget.blur()}
          onTouchEnd={(e) => e.currentTarget.blur()}
          onChange={(e) => {
            setManualOverride(true)
            setSplit(Number(e.target.value))
          }}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
    </div>
  )
}

function BroadcastVisual() {
  const [scene, setScene] = useState<'CAM' | 'SCREEN' | 'BRB'>('CAM')
  const prefersReduced = useReducedMotion()

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#090b10] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#b4b9c6]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${prefersReduced ? '' : 'animate-pulse'}`}
            style={{ background: 'var(--portfolio-accent, #e50914)' }}
          />
          {scene === 'BRB' ? 'Standby' : 'OBS Preview'}
        </span>

        <div className="isolate flex items-center gap-1">
          {(['CAM', 'SCREEN', 'BRB'] as const).map((item) => {
            const active = scene === item
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={(e) => {
                  e.stopPropagation()
                  setScene(item)
                }}
                className={`relative cursor-pointer rounded-full px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  active ? 'text-[#08090c]' : 'text-[#9aa0ae] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skill-obs-scene-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 z-0 rounded-full bg-[#f5f6f8]"
                  />
                )}
                {!active && (
                  <span className="absolute inset-0 z-0 rounded-full border border-white/[0.1]" />
                )}
                <span className="relative z-10">{item}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid h-[112px] grid-cols-[1fr_28px] gap-2.5">
        {/* Scene viewport */}
        <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e1118] p-3">
          {scene === 'CAM' && (
            <>
              {/* Rule of thirds viewfinder */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span key={idx} className="border-[0.5px] border-white/25" />
                ))}
              </div>
              <div className="relative flex h-full flex-col items-center justify-center gap-1.5 text-center">
                <Camera size={20} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#e8eaef]">
                  Main Camera · 1080p
                </span>
              </div>
            </>
          )}

          {scene === 'SCREEN' && (
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
              </div>
              <div className="my-1.5 space-y-1.5">
                <div className="h-2.5 w-3/4 rounded bg-white/15" />
                <div className="h-2.5 w-1/2 rounded bg-white/10" />
              </div>
              <div
                className="ml-auto flex h-9 w-14 items-center justify-center rounded-md border font-mono text-[8px] text-white"
                style={{
                  borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.65)',
                  background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.2)',
                }}
              >
                PIP CAM
              </div>
            </div>
          )}

          {scene === 'BRB' && (
            <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
              <Radio size={18} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
              <span className="font-display text-sm font-bold tracking-tight text-white">
                Back Shortly
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9aa0ae]">
                YouTube Live Slate
              </span>
            </div>
          )}
        </div>

        {/* Dual Audio Meters */}
        <div
          className="flex flex-col items-center justify-between rounded-xl border border-white/[0.08] bg-[#0e1118] px-1.5 py-2.5"
          aria-hidden="true"
        >
          <div className="flex h-full w-full items-end justify-center gap-1">
            {[0.82, 0.64].map((peak, ch) => (
              <div key={ch} className="relative h-full w-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className={`k-wave-bar absolute inset-x-0 bottom-0 rounded-full ${
                    ch === 0 ? 'bg-emerald-400/85' : 'bg-emerald-400/65'
                  }`}
                  style={{
                    height: `${peak * 100}%`,
                    animationDuration: ch === 0 ? '1.2s' : '1.5s',
                    animationDelay: ch === 0 ? '0s' : '0.25s',
                  }}
                />
              </div>
            ))}
          </div>
          <span className="mt-1 font-mono text-[7px] text-[#7e8494]">LR</span>
        </div>
      </div>
    </div>
  )
}

export default function SkillMicroVisual({ groupTitle, externalProgress }: SkillMicroVisualProps) {
  const key = groupTitle.toLowerCase()

  if (key.includes('frontend')) return <FrontendVisual />
  if (key.includes('program')) return <ProgrammingVisual />
  if (key.includes('tool')) return <ToolsVisual externalProgress={externalProgress} />
  if (key.includes('learn')) return <LearningVisual />
  if (key.includes('video')) return <VideoEditingVisual externalProgress={externalProgress} />
  if (key.includes('photo edit')) return <PhotoEditingVisual externalProgress={externalProgress} />
  if (key.includes('broadcast') || key.includes('photograph')) return <BroadcastVisual />

  return null
}
