import { ArrowRight, Download, Mail, Sparkles, Terminal } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, useEffect } from 'react'
import arunAvatar from '../../assets/arun-roshan-avatar.webp'
import TypingTerminal from '../../components/TypingTerminal'
import type { HeroStat } from '../../types/portfolio'

const resumeUrl = '/AR-resume.pdf'

const roles = [
  'CSE Student',
  'Frontend Developer',
  'App Developer',
  'React Builder',
  'Future Software Engineer',
]

function TypingRoles() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = roles[roleIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 2000)
    } else if (deleting && text === '') {
      setDeleting(false)
      setRoleIndex((prev) => (prev + 1) % roles.length)
    } else {
      const speed = deleting ? 35 : 75
      timeout = setTimeout(() => {
        setText(deleting ? current.slice(0, text.length - 1) : current.slice(0, text.length + 1))
      }, speed)
    }

    return () => clearTimeout(timeout)
  }, [text, deleting, roleIndex])

  return (
    <span>
      {text}
      <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-red-400 align-middle" />
    </span>
  )
}

interface HeroProps {
  heroStats: HeroStat[]
  techBadges: string[]
}

function Hero({ heroStats, techBadges }: HeroProps) {
  return (
    <section id="home" className="section-shell relative flex min-h-screen items-stretch pt-20 sm:pt-28">
      <div className="hero-lines" aria-hidden="true" />

      <div
        className="relative z-10 flex w-full flex-1 flex-col items-center gap-8 py-6 sm:py-12 lg:flex-row lg:items-stretch lg:justify-between lg:gap-12 lg:py-16"
        style={{ minHeight: 0 }}
      >
        <motion.div
          className="w-full min-w-0 flex-1 self-center text-center lg:text-left"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="classic-eyebrow mb-4 sm:mb-6 inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 font-mono text-xs font-medium tracking-[0.06em] text-red-100 sm:text-sm">
            <Sparkles size={15} className="text-red-400" />
            <span className="truncate">RoshZen.exe is online</span>
            <span className="ml-1 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <h1 className="hero-title-glow classic-hero-wordmark mx-auto max-w-5xl font-display text-[2.75rem] font-extrabold leading-[0.95] text-white sm:text-6xl md:text-7xl lg:mx-0 xl:text-8xl">
            <span className="classic-hero-gradient inline-block">
              RoshZen
            </span>
            <span className="classic-hero-subname block pb-1.5 sm:pb-2">
              Arun Roshan
            </span>
          </h1>

          <p className="mx-auto mt-3.5 sm:mt-5 max-w-3xl font-mono text-xs font-medium uppercase leading-6 tracking-[0.15em] text-red-200 sm:text-sm sm:tracking-[0.2em] lg:mx-0">
            <TypingRoles />
          </p>

          <p className="mx-auto mt-4 sm:mt-7 max-w-2xl text-sm leading-7 text-slate-300/95 sm:text-lg sm:leading-8 lg:mx-0">
            I build modern websites, React apps, learning platforms, and creative digital projects
            while growing as a software engineer.
          </p>

          <div className="motion-strip mx-auto mt-5 sm:mt-7 lg:mx-0" aria-hidden="true">
            <div className="motion-strip-track">
              <span>React Developer</span>
              <span>Frontend Builder</span>
              <span>App Ideas</span>
              <span>Clean UI</span>
              <span>Future Software Engineer</span>
              <span>React Developer</span>
              <span>Frontend Builder</span>
              <span>App Ideas</span>
              <span>Clean UI</span>
              <span>Future Software Engineer</span>
            </div>
          </div>

          <div className="mt-5 sm:mt-8 flex flex-wrap justify-center gap-2 sm:gap-2.5 lg:justify-start">
            {techBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-red-400/20 bg-red-500/[0.07] px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:border-red-400/40 hover:bg-red-500/15"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-6 sm:mt-10 flex flex-col justify-center gap-2.5 sm:gap-3.5 sm:flex-row lg:justify-start">
            <a
              href="#projects"
              className="classic-btn-primary inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-red-700 px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-1 hover:from-red-400 hover:to-red-600"
            >
              View Projects
              <ArrowRight size={18} />
            </a>
            <a
              href="#contact"
              className="classic-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-1 hover:border-red-300/70 hover:bg-red-500/15"
            >
              <Mail size={18} />
              Contact Me
            </a>
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="classic-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-1 hover:border-red-300/70 hover:bg-red-500/15"
            >
              <Download size={18} />
              Download Resume
            </a>
          </div>
        </motion.div>

        <motion.div
          className="relative z-10 flex w-full min-w-0 flex-col lg:max-w-none"
          style={{ flex: '1 1 0', maxWidth: '480px', alignSelf: 'stretch', display: 'flex', flexDirection: 'column' }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="profile-shell glass-panel mx-auto rounded-3xl"
            style={{ display: 'flex', flexDirection: 'column', flex: '1', minHeight: 0, overflow: 'hidden', width: '100%' }}
          >
            <div className="flex items-center justify-between border-b border-red-400/15 bg-red-500/[0.035] px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
              </div>
              <span className="font-mono text-xs text-slate-400">developer-card.tsx</span>
            </div>

            <div style={{ display: 'flex', flex: '1', minHeight: 0, flexDirection: 'column', padding: '1.25rem' }}>
              <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col">
                <div className="w-full max-w-[230px] shrink-0 overflow-hidden rounded-3xl border border-red-400/35 bg-[var(--portfolio-card-bg,#140606)] p-2 shadow-[0_0_54px_rgba(var(--portfolio-accent-glow-rgb,220,38,38),0.3)] sm:max-w-[220px] lg:max-w-[250px] xl:max-w-[280px]">
                  <img
                    src={arunAvatar}
                    alt="Arun Roshan profile portrait"
                    width={280}
                    height={350}
                    decoding="async"
                    fetchPriority="high"
                    className="block aspect-[4/5] h-auto w-full rounded-2xl object-contain transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>

                <div className="min-w-0 text-center sm:text-left lg:text-center">
                  <p className="font-mono text-xs uppercase leading-5 tracking-[0.2em] text-red-300">
                    Available for Projects
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                    Frontend + App Ideas
                  </h2>
                  <p className="mt-2.5 max-w-md text-xs sm:text-sm leading-6 text-slate-300/95">
                    React, JavaScript, Python, Tailwind CSS, UI/UX thinking, and clean student
                    project builds.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flex: '1', minHeight: 0, flexDirection: 'column', marginTop: '1.25rem' }}>
                <TypingTerminal />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {heroStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-red-400/20 bg-red-500/[0.06] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-red-300/85">
                      {stat.label}
                    </p>
                    <p className="font-display mt-1.5 text-base font-bold text-white sm:text-lg tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-red-400/25 bg-red-500/10 p-3.5 text-xs sm:text-sm leading-5 text-red-100">
                <Terminal size={17} className="mt-0.5 shrink-0 text-red-400" />
                <span>Currently building modern React projects and interactive web concepts.</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
