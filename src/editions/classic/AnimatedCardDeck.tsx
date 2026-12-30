import { useState, useEffect, useCallback, type MouseEvent } from 'react'
import { motion, type PanInfo } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Film,
  Radio,
  Shield,
  Sparkles,
  Terminal,
  Wallet,
} from 'lucide-react'
import arunAvatar from '../../assets/arun-roshan-avatar.webp'
import { RoshZenMark } from '../../components/RoshZenLogo'
import { FALLBACK_RELEASES, type ReleaseMap } from '../../utils/githubReleases'

interface DeckCard {
  id: string
  index: string
  tag: string
  title: string
  subtitle: string
  href: string
  stack: string[]
  accentLabel: string
  icon: typeof Sparkles
  visual: 'profile' | 'zenith' | 'studyvault' | 'agm' | 'media' | 'terminal'
}

const BASE_DECK_CARDS: DeckCard[] = [
  {
    id: 'profile',
    index: '01',
    tag: 'Identity',
    title: 'Arun Roshan',
    subtitle: 'Developer, video/photo editor & live media creator shipping from Chennai.',
    href: '#about',
    stack: ['React', 'TypeScript', 'Media'],
    accentLabel: 'Open for Builds',
    icon: Sparkles,
    visual: 'profile',
  },
  {
    id: 'zenith',
    index: '02',
    tag: 'Mobile App',
    title: 'Zenith Finance',
    subtitle: 'Dual-space personal & family expense tracker with AI voice entry and receipt scanning.',
    href: '#projects',
    stack: ['Kotlin', 'Compose', 'Supabase'],
    accentLabel: 'v2.7.0 Release',
    icon: Wallet,
    visual: 'zenith',
  },
  {
    id: 'study-vault',
    index: '03',
    tag: 'Flutter App',
    title: 'Study Vault',
    subtitle: 'Offline-first academic companion with SQLite sync, QR peer sharing & Gemini AI study tutor.',
    href: '#projects',
    stack: ['Flutter', 'SQLite', 'Gemini AI'],
    accentLabel: 'v1.3.1 Release',
    icon: BookOpen,
    visual: 'studyvault',
  },
  {
    id: 'agm',
    index: '04',
    tag: 'Systems CLI',
    title: 'AGM Manager',
    subtitle: 'Isolated multi-account CLI switcher with shadow homes and D-Bus keyring neutralization.',
    href: '#projects',
    stack: ['Python', 'Linux', 'D-Bus'],
    accentLabel: 'Open Source',
    icon: Shield,
    visual: 'agm',
  },
  {
    id: 'media',
    index: '05',
    tag: 'Creative & Media',
    title: 'Editing & Broadcast',
    subtitle: 'Video cuts, photo grading, photography framing, OBS scenes & YouTube Live streams.',
    href: '#skills',
    stack: ['DaVinci', 'Lightroom', 'OBS'],
    accentLabel: 'Creator Stack',
    icon: Film,
    visual: 'media',
  },
  {
    id: 'terminal',
    index: '06',
    tag: 'Interactive OS',
    title: 'RoshZen Console',
    subtitle: '80+ bash commands, mini-games, 15 synced themes, and a hidden Spider-Verse switch.',
    href: '#console',
    stack: ['Terminal', '15 Themes', 'Switch'],
    accentLabel: 'Try It Below',
    icon: Terminal,
    visual: 'terminal',
  },
]

function DeckVisual({ visual }: { visual: DeckCard['visual'] }) {
  if (visual === 'profile') {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-black/40 p-3.5">
        <div className="h-[88px] w-[74px] shrink-0 overflow-hidden rounded-xl border border-white/[0.12] bg-[#0b0d12]">
          <img
            src={arunAvatar}
            alt="Arun Roshan portrait"
            className="h-full w-full object-cover object-top"
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Status · Online</span>
          </div>
          <div className="flex h-8 items-end gap-1">
            {[42, 76, 54, 92, 65, 88, 48, 70, 96, 62, 78, 52].map((h, idx) => (
              <span
                key={idx}
                className="k-wave-bar flex-1 rounded-full"
                style={{
                  height: `${h}%`,
                  animationDelay: `${idx * 0.12}s`,
                  background:
                    idx % 3 === 0
                      ? 'var(--portfolio-accent, #e50914)'
                      : 'rgba(255,255,255,0.22)',
                }}
              />
            ))}
          </div>
          <p className="font-mono text-[10px] text-[#7e8494]">Chennai, IN · Dev + Media</p>
        </div>
      </div>
    )
  }

  if (visual === 'zenith') {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-3.5">
        <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#7e8494]">
          <span>Monthly Cashflow</span>
          <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>+ Voice AI</span>
        </div>
        <div className="flex h-[74px] items-end gap-2">
          {[38, 62, 48, 84, 58, 92, 74, 66].map((h, i) => (
            <motion.div
              key={i}
              initial={{ scaleY: 0.15 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.55, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              style={{
                height: `${h}%`,
                transformOrigin: 'bottom',
                background:
                  i === 5
                    ? 'var(--portfolio-accent, #e50914)'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.34), rgba(255,255,255,0.08))',
              }}
              className="flex-1 rounded-t-md"
            />
          ))}
        </div>
      </div>
    )
  }

  if (visual === 'studyvault') {
    return (
      <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-black/40 p-3.5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#8d94a5]">
          <span>Offline Study Packs</span>
          <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>Gemini Tutor</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {['DBMS Notes', 'OS Slides', 'QR Share', 'AI Quiz'].map((pack, idx) => (
            <div
              key={pack}
              className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 font-mono text-[10px] text-[#e8eaef]"
              style={
                idx === 3
                  ? {
                      borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.4)',
                      background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.12)',
                    }
                  : undefined
              }
            >
              <span className="truncate">{pack}</span>
              <Check size={11} className="shrink-0 text-emerald-400" />
            </div>
          ))}
        </div>
        <div className="font-mono text-[9.5px] text-[#7e8494]">
          SQLite Outbox → Supabase Cloud Sync
        </div>
      </div>
    )
  }

  if (visual === 'agm') {
    return (
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.08] bg-black/40 p-3.5 font-mono text-[10px]">
        {[
          { name: 'work-acc', state: 'ISOLATED', active: true },
          { name: 'personal', state: 'STANDBY', active: false },
          { name: 'sandbox', state: 'ACTIVE', active: true },
        ].map((slot) => (
          <div
            key={slot.name}
            className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5 text-center"
          >
            <span
              className="mx-auto mb-1.5 block h-2 w-2 rounded-full"
              style={{
                background: slot.active ? 'var(--portfolio-accent, #e50914)' : '#474f5e',
              }}
            />
            <span className="block truncate font-semibold text-[#f5f6f8]">{slot.name}</span>
            <span className="mt-0.5 block text-[9px] text-[#7e8494]">{slot.state}</span>
          </div>
        ))}
      </div>
    )
  }

  if (visual === 'media') {
    return (
      <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-black/40 p-3.5 font-mono">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#7e8494]">
          <span className="inline-flex items-center gap-1.5 text-red-400">
            <Radio size={11} className="animate-pulse" /> ON AIR · 1080P60
          </span>
          <span>REC 00:42:18</span>
        </div>
        <div className="space-y-1.5">
          <div className="flex h-4 gap-1">
            <span
              className="w-[38%] rounded-sm"
              style={{ background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.72)' }}
            />
            <span className="w-[26%] rounded-sm bg-white/25" />
            <span className="flex-1 rounded-sm bg-white/12" />
          </div>
          <div className="flex h-3 gap-1">
            <span className="w-[22%] rounded-sm bg-white/15" />
            <span className="w-[46%] rounded-sm bg-emerald-400/45" />
            <span className="flex-1 rounded-sm bg-white/10" />
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] text-[#8d94a5]">
          <span>Timeline · Color · Audio</span>
          <span className="text-white">OBS + YT Live</span>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-black/45 p-3.5 font-mono text-[11px] leading-6 text-[#b9bfcc]">
      <div>
        <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>roshzen</span>
        <span className="text-[#5f6675]">@os:~$</span>{' '}
        <span className="text-[#f5f6f8]">skills --media</span>
      </div>
      <div className="text-[#7e8494]">→ Video · Photo · Photography · OBS</div>
      <div>
        <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>roshzen</span>
        <span className="text-[#5f6675]">@os:~$</span>{' '}
        <span className="text-[#f5f6f8]">switch</span>
      </div>
      <div className="text-emerald-400">✓ Earth-1610 portal ready</div>
    </div>
  )
}

export default function AnimatedCardDeck({ releases = FALLBACK_RELEASES }: { releases?: ReleaseMap }) {
  const zenithRelease = releases['roshzxn/zenith-app']
  const studyRelease = releases['roshzxn/study-vault']

  const deckCards: DeckCard[] = BASE_DECK_CARDS.map((card) => {
    if (card.id === 'zenith' && zenithRelease) {
      const sizePart = zenithRelease.apkSizeMb ? ` · ${zenithRelease.apkSizeMb.toFixed(1)} MB` : ''
      return {
        ...card,
        accentLabel: `${zenithRelease.tag}${sizePart} APK`,
      }
    }
    if (card.id === 'study-vault' && studyRelease) {
      const sizePart = studyRelease.apkSizeMb ? ` · ${studyRelease.apkSizeMb.toFixed(1)} MB` : ''
      return {
        ...card,
        accentLabel: `${studyRelease.tag}${sizePart} APK`,
      }
    }
    return card
  })

  const [order, setOrder] = useState<number[]>(() => BASE_DECK_CARDS.map((_, i) => i))
  const [paused, setPaused] = useState(false)

  const cycleNext = useCallback(() => {
    setOrder((prev) => {
      const [first, ...rest] = prev
      return [...rest, first]
    })
  }, [])

  const cyclePrev = useCallback(() => {
    setOrder((prev) => {
      const last = prev[prev.length - 1]
      return [last, ...prev.slice(0, -1)]
    })
  }, [])

  const bringToFront = useCallback((cardIdx: number) => {
    setOrder((prev) => {
      const pos = prev.indexOf(cardIdx)
      if (pos <= 0) return prev
      return [...prev.slice(pos), ...prev.slice(0, pos)]
    })
  }, [])

  useEffect(() => {
    if (paused) return
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const timer = setInterval(cycleNext, 4800)
    return () => clearInterval(timer)
  }, [paused, cycleNext])

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -68 || info.velocity.x < -360) {
      cycleNext()
    } else if (info.offset.x > 68 || info.velocity.x > 360) {
      cyclePrev()
    }
  }

  const handleSpotlight = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  const activeCardIdx = order[0]

  return (
    <div
      className="relative mx-auto w-full max-w-[440px] select-none px-2 sm:px-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Symmetric 3D-Fanned Card Stack Container */}
      <div className="relative h-[438px] w-full sm:h-[432px]">
        {order.map((cardIdx, stackPos) => {
          const card = deckCards[cardIdx]
          const Icon = card.icon
          const isFront = stackPos === 0
          const visibleDepth = Math.min(stackPos, 3)

          // Symmetrical alternating fan so front card sits dead-center
          const xOffset =
            visibleDepth === 0 ? 0 : visibleDepth % 2 === 1 ? 14 : -14
          const yOffset = visibleDepth * 14
          const scale = 1 - visibleDepth * 0.055
          const rotate =
            visibleDepth === 0 ? 0 : visibleDepth % 2 === 1 ? 2.8 : -2.6
          const opacity = stackPos > 3 ? 0 : 1 - visibleDepth * 0.24

          return (
            <motion.div
              key={card.id}
              onClick={() => {
                if (!isFront) bringToFront(cardIdx)
              }}
              onMouseMove={isFront ? handleSpotlight : undefined}
              drag={isFront ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={isFront ? handleDragEnd : undefined}
              initial={false}
              animate={{
                x: xOffset,
                y: yOffset,
                scale,
                rotate,
                opacity,
              }}
              whileHover={isFront ? { y: -4, scale: 1.012 } : { scale: scale + 0.015 }}
              whileDrag={{ cursor: 'grabbing', rotate: -3, scale: 1.025 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 26,
                mass: 0.9,
              }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                marginInline: 'auto',
                zIndex: deckCards.length - stackPos,
                transformOrigin: 'center bottom',
              }}
              className={`k-card k-spotlight-card flex h-[396px] w-full flex-col justify-between rounded-[26px] p-5 sm:h-[388px] sm:p-6 ${
                isFront ? 'k-deck-front-glow cursor-grab' : 'cursor-pointer'
              }`}
            >
              {/* Top Spec Row */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.12] bg-white/[0.04]"
                    style={{ color: 'var(--portfolio-accent, #e50914)' }}
                  >
                    {card.id === 'profile' ? (
                      <RoshZenMark className="h-[14px] w-auto" />
                    ) : (
                      <Icon size={17} />
                    )}
                  </span>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#7e8494]">
                      {card.index} / {card.tag}
                    </span>
                    <span className="block font-mono text-[10px] font-medium text-[#d8dce5]">
                      {card.accentLabel}
                    </span>
                  </div>
                </div>

                <a
                  href={card.href}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Jump to ${card.title}`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.12] text-[#cfd3dd] transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ArrowUpRight size={15} />
                </a>
              </div>

              {/* Bespoke Visual Preview */}
              <div className="relative z-10 my-2.5">
                <DeckVisual visual={card.visual} />
              </div>

              {/* Card Copy + Stack Pills */}
              <div className="relative z-10">
                <h3 className="font-display text-2xl font-bold tracking-tight text-white">
                  {card.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#9aa0ae] sm:text-[13px]">
                  {card.subtitle}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {card.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/[0.09] bg-white/[0.035] px-2.5 py-0.5 font-mono text-[10px] text-[#cfd3dd]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Centered Deck Controls Aligned to Front Card */}
      <div className="mt-4 flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-1.5">
          {deckCards.map((card, idx) => {
            const isCurrent = idx === activeCardIdx
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => bringToFront(idx)}
                aria-label={`Show card ${card.title}`}
                className="relative h-1.5 cursor-pointer overflow-hidden rounded-full bg-white/[0.15] transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{ width: isCurrent ? '2.1rem' : '0.6rem' }}
              >
                {isCurrent && (
                  <motion.span
                    layoutId="deck-active-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ background: 'var(--portfolio-accent, #e50914)' }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8c93a3] tabular-nums">
            {String(activeCardIdx + 1).padStart(2, '0')} / {String(deckCards.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={cyclePrev}
            aria-label="Previous card"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/[0.12] bg-white/[0.03] text-[#d6dae4] transition hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft size={14} />
          </button>
          <button
            type="button"
            onClick={cycleNext}
            aria-label="Next card"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/[0.12] bg-white/[0.03] text-[#d6dae4] transition hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
