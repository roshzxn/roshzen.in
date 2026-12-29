import { ArrowDown, ArrowRight, ArrowUpRight, Download, Terminal } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, useEffect } from 'react'
import TypingTerminal from '../../components/TypingTerminal'
import AnimatedCardDeck from './AnimatedCardDeck'
import type { HeroStat } from '../../types/portfolio'

const resumeUrl = '/AR-resume.pdf'

const roles = [
  'Frontend Engineer',
  'React & TypeScript Builder',
  'Mobile App Developer',
  'CSE Student',
  'Product-Minded Coder',
]

const marqueeItems = [
  'React & TypeScript',
  'Interactive Card Systems',
  'Mobile Apps',
  'Motion Choreography',
  'Clean Architecture',
  'Full-Stack Prototyping',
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
        style={{ background: 'var(--portfolio-accent, #ff5c2b)' }}
      />
    </span>
  )
}

interface HeroProps {
  heroStats: HeroStat[]
  techBadges: string[]
}

function Hero({ heroStats, techBadges }: HeroProps) {
  return (
    <section id="home" className="relative pt-24 pb-14 sm:pt-32 sm:pb-20">
      {/* Stage 1: Kinetic Studio Hero + Interactive Draggable Card Deck */}
      <div className="section-shell">
        <div className="grid min-h-[calc(100svh-10rem)] items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
          {/* Left Typographic Lockup */}
          <motion.div
            className="relative z-10 text-center lg:text-left"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-6 flex items-center justify-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#8d94a5] lg:justify-start">
              <span
                className="h-px w-8"
                style={{ background: 'var(--portfolio-accent, #ff5c2b)' }}
              />
              <span>Arun Roshan · Chennai, IN</span>
            </div>

            <h1 className="font-display mx-auto max-w-3xl text-[clamp(3.1rem,7.2vw,6.15rem)] font-bold leading-[0.94] tracking-[-0.045em] text-white lg:mx-0">
              <span className="block">RoshZen</span>
              <span className="block text-[#5a6070]">builds real</span>
              <span className="block">
                software
                <span style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}>.</span>
              </span>
            </h1>

            <p className="mt-6 flex items-center justify-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#d5d9e2] sm:text-[13px] lg:justify-start">
              <span style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}>//</span>
              <TypingRoles />
            </p>

            <p className="mx-auto mt-5 max-w-xl text-[0.98rem] leading-[1.72] text-[#9aa0ae] sm:text-lg lg:mx-0">
              Modern React applications, mobile finance tools, and tactile web interfaces —
              engineered with sharp motion, clean code, and zero fluff.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <a
                href="#projects"
                className="k-btn-primary inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold tracking-tight"
              >
                Explore Work
                <ArrowRight size={16} />
              </a>
              <a
                href="#contact"
                className="k-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium tracking-tight"
              >
                Start a Project
                <ArrowUpRight size={16} className="opacity-75" />
              </a>
              <a
                href={resumeUrl}
                download="Arun_Roshan_Resume.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-[#9aa0ae] transition-colors hover:text-white"
              >
                <Download size={15} />
                Resume
              </a>
            </div>

            {/* Compact Live Metrics Strip */}
            <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-4 lg:max-w-[580px]">
              {heroStats.map((stat) => (
                <div key={stat.label} className="bg-[#0b0d12] px-3.5 py-3.5 text-left">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#6d7484]">
                    {stat.label}
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-[#f5f6f8] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive Draggable Stacked Card Deck */}
          <motion.div
            className="relative z-10 w-full py-2"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatedCardDeck />
          </motion.div>
        </div>

        {/* Quiet Footer Row Inside Hero */}
        <div className="mt-8 hidden items-center justify-between border-t border-white/[0.07] pt-5 lg:flex">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6d7484]">
            <span>Stack</span>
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
      <div className="motion-strip mt-12 sm:mt-16" aria-hidden="true">
        <div className="motion-strip-track">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="motion-strip-item">
              <span>{item}</span>
              <span className="motion-strip-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* Stage 2: Dedicated Interactive AI Console */}
      <div id="console" className="section-shell mt-14 sm:mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-6 lg:grid-cols-[0.4fr_0.6fr] lg:items-center"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8d94a5]">
              <Terminal size={13} style={{ color: 'var(--portfolio-accent, #ff5c2b)' }} />
              <span>Interactive Console</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-[-0.035em] text-white sm:text-4xl">
              Control the entire site with commands.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#9aa0ae] sm:text-[0.95rem]">
              Explore 80+ built-in commands, switch live UI color palettes, play mini-games, or
              jump into the hidden Spider-Verse edition.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['help', 'projects', 'theme blue', 'theme green', 'theme default', 'switch'].map(
                (cmd) => (
                  <span
                    key={cmd}
                    className="rounded-lg border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-[#d8dce5]"
                  >
                    $ {cmd}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="h-[420px] min-h-0 overflow-hidden sm:h-[440px]">
            <TypingTerminal />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
