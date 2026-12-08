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
    <section id="home" className="section-shell relative flex min-h-screen items-stretch pt-20 sm:pt-24 lg:pt-24">
      <div className="hero-lines" aria-hidden="true" />

      <div
        className="relative z-10 flex w-full flex-1 flex-col items-center gap-7 py-5 sm:py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:py-8"
        style={{ minHeight: 0 }}
      >
        <motion.div
          className="w-full min-w-0 flex-1 self-center text-center lg:text-left"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="classic-eyebrow mb-3.5 sm:mb-4 inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 sm:px-4 font-mono text-xs font-medium tracking-[0.06em] text-red-100 sm:text-sm">
            <Sparkles size={15} className="text-red-400" />
            <span className="truncate">RoshZen.exe is online</span>
            <span className="ml-1 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <h1 className="hero-title-glow classic-hero-wordmark mx-auto max-w-5xl font-display text-[2.65rem] font-extrabold leading-[0.95] text-white sm:text-6xl md:text-7xl lg:mx-0 lg:text-[4.25rem] xl:text-[5.15rem]">
            <span className="classic-hero-gradient inline-block">
              RoshZen
            </span>
            <span className="classic-hero-subname block pb-1">
              Arun Roshan
            </span>
          </h1>

          <p className="mx-auto mt-3 sm:mt-4 max-w-3xl font-mono text-xs font-medium uppercase leading-6 tracking-[0.15em] text-red-200 sm:text-sm sm:tracking-[0.2em] lg:mx-0">
            <TypingRoles />
          </p>

          <p className="mx-auto mt-3.5 sm:mt-5 max-w-2xl text-sm leading-7 text-slate-300/95 sm:text-base sm:leading-7 xl:text-lg xl:leading-8 lg:mx-0">
            I build modern websites, React apps, learning platforms, and creative digital projects
            while growing as a software engineer.
          </p>

          <div className="motion-strip mx-auto mt-4 sm:mt-5 lg:mx-0" aria-hidden="true">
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

          <div className="mt-4 sm:mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
            {techBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-red-400/20 bg-red-500/[0.07] px-3 py-1 text-xs sm:text-sm text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:border-red-400/40 hover:bg-red-500/15"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-5 sm:mt-7 flex flex-col justify-center gap-2.5 sm:gap-3 sm:flex-row lg:justify-start">
            <a
              href="#projects"
              className="classic-btn-primary inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-red-700 px-5 py-2.5 sm:px-5 sm:py-2.5 text-sm font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-1 hover:from-red-400 hover:to-red-600"
            >
              View Projects
              <ArrowRight size={17} />
            </a>
            <a
              href="#contact"
              className="classic-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-5 py-2.5 sm:px-5 sm:py-2.5 text-sm font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-1 hover:border-red-300/70 hover:bg-red-500/15"
            >
              <Mail size={17} />
              Contact Me
            </a>
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="classic-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-5 py-2.5 sm:px-5 sm:py-2.5 text-sm font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-1 hover:border-red-300/70 hover:bg-red-500/15"
            >
              <Download size={17} />
              Download Resume
            </a>
          </div>
        </motion.div>

        <motion.div
          className="relative z-10 flex w-full min-w-0 flex-col lg:max-w-[460px]"
          style={{ flex: '1 1 0', alignSelf: 'stretch', display: 'flex', flexDirection: 'column' }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="profile-shell glass-panel mx-auto rounded-3xl"
            style={{ display: 'flex', flexDirection: 'column', flex: '1', minHeight: 0, overflow: 'hidden', width: '100%' }}
          >
            <div className="flex items-center justify-between border-b border-red-400/15 bg-red-500/[0.035] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
              </div>
              <span className="font-mono text-xs text-slate-400">developer-card.tsx</span>
            </div>

            <div className="flex flex-1 min-h-0 flex-col p-4 sm:p-5">
              <div className="flex flex-col items-center gap-4 sm:flex-row lg:items-center lg:gap-4">
                <div className="w-full max-w-[180px] shrink-0 overflow-hidden rounded-2xl border border-red-400/35 bg-[var(--portfolio-card-bg,#140606)] p-1.5 shadow-[0_0_40px_rgba(var(--portfolio-accent-glow-rgb,220,38,38),0.26)] sm:max-w-[132px] lg:max-w-[136px]">
                  <img
                    src={arunAvatar}
                    alt="Arun Roshan profile portrait"
                    width={280}
                    height={350}
                    decoding="async"
                    fetchPriority="high"
                    className="block aspect-[4/5] h-auto w-full rounded-xl object-contain transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>

                <div className="min-w-0 text-center sm:text-left">
                  <p className="font-mono text-[11px] uppercase leading-4 tracking-[0.18em] text-red-300">
                    Available for Projects
                  </p>
                  <h2 className="font-display mt-1.5 text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl">
                    Frontend + App Ideas
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm leading-5 text-slate-300/95">
                    React, JavaScript, Python, Tailwind CSS, UI/UX thinking, and clean student
                    project builds.
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex min-h-[210px] flex-1 flex-col">
                <TypingTerminal />
              </div>

              <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                {heroStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-red-400/20 bg-red-500/[0.06] px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-red-300/85">
                      {stat.label}
                    </p>
                    <p className="font-display mt-1 text-sm font-bold text-white sm:text-base tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-500/10 p-3 text-xs leading-5 text-red-100">
                <Terminal size={15} className="mt-0.5 shrink-0 text-red-400" />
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
