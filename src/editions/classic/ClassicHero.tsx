import { ArrowDown, ArrowRight, ArrowUpRight, Download, Terminal } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, useEffect, useRef } from 'react'
import TypingTerminal from '../../components/TypingTerminal'
import AnimatedCardDeck from './AnimatedCardDeck'
import SectionWatermark from './SectionWatermark'
import type { HeroStat } from '../../types/portfolio'
import type { ReleaseMap } from '../../utils/githubReleases'

const resumeUrl = '/AR-resume.pdf'

const roles = [
  'Frontend & React Builder',
  'Video & Photo Editor',
  'Mobile App Developer',
  'Photography & YT Broadcast',
  'CSE Student',
]

const marqueeItems = [
  'React & TypeScript',
  'Video Editing',
  'Photo Retouching',
  'Photography',
  'YouTube Broadcast',
  'Mobile Apps',
  'Interactive UI',
]

const quickCommands = [
  'help',
  'projects',
  'skills',
  'theme blue',
  'theme green',
  'theme default',
  'switch',
]

function TypingRoles() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = roles[roleIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 2100)
    } else if (deleting && text === '') {
      setDeleting(false)
      setRoleIndex((prev) => (prev + 1) % roles.length)
    } else {
      const speed = deleting ? 30 : 68
      timeout = setTimeout(() => {
        setText(deleting ? current.slice(0, text.length - 1) : current.slice(0, text.length + 1))
      }, speed)
    }

    return () => clearTimeout(timeout)
  }, [text, deleting, roleIndex])

  return (
    <span className="inline-flex items-center">
      <span>{text || '\u00A0'}</span>
      <span
        className="ml-1 inline-block h-[1em] w-[2px] animate-pulse"
        style={{ background: 'var(--portfolio-accent, #e50914)' }}
      />
    </span>
  )
}

interface HeroProps {
  heroStats: HeroStat[]
  techBadges: string[]
  releases?: ReleaseMap
}

function Hero({ heroStats, techBadges, releases }: HeroProps) {
  const consoleRef = useRef<HTMLDivElement>(null)
  const runQuickCommand = (cmd: string) => {
    window.dispatchEvent(
      new CustomEvent('roshzen-terminal-run', { detail: { command: cmd } })
    )
  }

  return (
    <section id="home" className="relative pt-20 pb-14 lg:pt-24 sm:pb-20">
      {/* Stage 1: Kinetic Studio Hero + Symmetrical 3D-Fanned Card Deck */}
      <div className="section-shell">
        <div className="grid min-h-[calc(100svh-9.5rem)] items-center gap-8 lg:min-h-[calc(100svh-12.5rem)] lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
          {/* Left Typographic Lockup */}
          <motion.div
            className="relative z-10 text-left"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-3.5 flex items-center justify-between gap-3 sm:mb-4 lg:justify-start">
              <div className="flex items-center gap-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#9aa0ae] sm:text-[11px]">
                <span
                  className="h-px w-6 sm:w-8"
                  style={{ background: 'var(--portfolio-accent, #e50914)' }}
                />
                <span>Arun Roshan · IN</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-400 lg:hidden">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>

            <h1 className="font-display max-w-3xl text-[clamp(2.65rem,6.4vw,5.4rem)] font-bold leading-[0.94] tracking-[-0.045em] text-white">
              <span className="block">RoshZen</span>
              <span className="block text-[#616879]">code &amp; creative</span>
              <span className="block">
                studio
                <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>.</span>
              </span>
            </h1>

            <p className="mt-4 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#e1e4eb] sm:mt-5 sm:text-[13px]">
              <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>//</span>
              <TypingRoles />
            </p>

            <p className="mt-3.5 max-w-xl text-[0.92rem] leading-[1.65] text-[#a1a7b5] sm:mt-4 sm:text-[1.04rem] sm:leading-[1.7]">
              React apps, mobile tools, video &amp; photo editing, photography, and YouTube live
              broadcast production — crafted with sharp motion and engineering rigor.
            </p>

            {/* Primary CTAs: sleek side-by-side on mobile */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-row sm:items-center sm:gap-3">
              <a
                href="#projects"
                className="k-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-semibold tracking-tight active:scale-[0.97] sm:px-6 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore Work
                <ArrowRight size={15} />
              </a>
              <a
                href="#skills"
                className="k-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-xs font-medium tracking-tight active:scale-[0.97] sm:px-6 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Skills
                <ArrowUpRight size={15} className="opacity-75" />
              </a>
              <a
                href={resumeUrl}
                download="Arun_Roshan_Resume.pdf"
                className="col-span-2 inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 text-xs font-medium text-[#c5cad6] transition-colors hover:text-white sm:border-transparent sm:bg-transparent sm:py-3 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Download size={14} />
                Download Resume
              </a>
            </div>

            {/* Compact Live Metrics Strip */}
            <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-px sm:overflow-hidden sm:rounded-2xl sm:border sm:border-white/[0.08] sm:bg-white/[0.08] sm:grid-cols-4 lg:max-w-[590px]">
              {heroStats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className="k-card rounded-2xl px-3.5 py-2.5 text-left sm:rounded-none sm:border-0 sm:bg-[#0b0d12] sm:py-3 sm:shadow-none"
                >
                  <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#7e8494]">
                    <span
                      className="h-1 w-1 rounded-full sm:hidden"
                      style={{
                        background:
                          idx >= 2
                            ? 'var(--portfolio-accent, #e50914)'
                            : 'rgba(255,255,255,0.45)',
                      }}
                    />
                    {stat.label}
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-[#f5f6f8] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Symmetrically Centered 3D-Fanned Card Deck */}
          <motion.div
            className="relative z-10 flex w-full justify-center py-2"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.78, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatedCardDeck releases={releases} />
          </motion.div>
        </div>

        {/* Quiet Footer Row Inside Hero */}
        <div className="mt-6 hidden items-center justify-between border-t border-white/[0.07] pt-4 lg:flex">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6d7484]">
            <span>Core</span>
            {techBadges.map((badge) => (
              <span key={badge} className="text-[#c5cad6]">
                {badge}
              </span>
            ))}
          </div>
          <a
            href="#console"
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9aa0ae] transition-colors hover:text-white"
          >
            <span>Open Console</span>
            <ArrowDown size={13} className="transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Kinetic Ticker */}
      <div className="motion-strip mt-10 sm:mt-14" aria-hidden="true">
        <div className="motion-strip-track">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="motion-strip-item">
              <span>{item}</span>
              <span className="motion-strip-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* Stage 2: Centered Full-Width Interactive Command Deck */}
      <div id="console" ref={consoleRef} className="section-shell relative mt-16 scroll-mt-28 sm:mt-22">
        <SectionWatermark
          targetRef={consoleRef}
          words={['CONSOLE', 'SHELL', 'COMMANDS', 'THEMES', 'PLAY']}
          echoWords={['ROSHZEN', 'TERMINAL', 'OS']}
          direction="reverse"
          compact
          className="top-0 sm:top-2"
        />
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-5xl"
        >
          <div className="mb-7 text-center">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8d94a5]">
              <Terminal size={13} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
              <span>Interactive Command Deck</span>
            </div>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-[-0.035em] text-white sm:text-4xl">
              Control the site straight from the console.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#9aa0ae] sm:text-[0.96rem]">
              Run 80+ commands, switch live UI themes, explore mini-games, or enter the hidden
              Spider-Verse edition. Click any chip below to execute it immediately.
            </p>

            {/* Clickable Quick-Command Chips (swipeable rail on mobile) */}
            <div className="no-scrollbar -mx-3 mt-5 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
              {quickCommands.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runQuickCommand(cmd)}
                  className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.045] px-3.5 py-1.5 font-mono text-[11px] text-[#e1e4eb] transition hover:border-white/30 hover:bg-white/[0.09] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>$</span> {cmd}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[430px] min-h-0 overflow-hidden rounded-[22px] sm:h-[470px]">
            <TypingTerminal />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
