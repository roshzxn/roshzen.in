import { ArrowRight, Download, Mail, Sparkles, Terminal } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, useEffect } from 'react'
import arunAvatar from '../assets/arun-roshan-avatar.webp'
import TypingTerminal from './TypingTerminal'
import type { HeroStat } from '../types/portfolio'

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
    <section id="home" className="section-shell relative flex min-h-screen items-center pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-28 lg:pb-16">
      <div className="hero-lines" aria-hidden="true" />

      <div
        className="relative z-10 flex w-full flex-col items-center gap-10 py-4 sm:py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-8"
      >
        <motion.div
          className="w-full min-w-0 flex-1 self-center text-center lg:text-left"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="comic-badge mb-6 max-w-full px-4 py-1.5 font-mono text-xs sm:text-sm uppercase">
            <Sparkles size={15} className="text-[#07060d]" />
            <span className="truncate">ISSUE #01 // ROSHZEN.EXE IS ONLINE</span>
            <span className="h-2 w-2 rounded-full bg-[#ff1e56] animate-pulse ml-1" />
          </div>

          <h1 className="hero-title-glow chromatic-glitch mx-auto max-w-5xl text-5xl font-black leading-[0.95] text-white sm:text-6xl md:text-7xl lg:mx-0 xl:text-8xl">
            <span className="block chromatic-text text-white">
              RoshZen
            </span>
            <span className="block bg-gradient-to-r from-[#00f0ff] via-white to-[#ff1e56] bg-clip-text pb-2 text-transparent">
              Arun Roshan
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-3xl font-mono text-xs font-bold uppercase leading-6 tracking-[0.16em] text-[#00f0ff] sm:text-sm sm:tracking-[0.2em] lg:mx-0">
            <TypingRoles />
          </p>

          <p className="mx-auto mt-6 max-w-2xl border-t-4 lg:border-t-0 lg:border-l-4 border-[#ffe600] bg-[#120d1d]/75 px-4 py-3.5 text-center lg:text-left text-base leading-7 text-slate-200 sm:text-lg lg:mx-0 shadow-[4px_4px_0px_rgba(0,240,255,0.35)]">
            I build modern websites, React apps, learning platforms, and creative digital projects
            across web &amp; mobile dimensions.
          </p>

          <div className="motion-strip mx-auto mt-7 lg:mx-0" aria-hidden="true">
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

          <div className="mt-8 flex flex-wrap justify-center gap-2.5 lg:justify-start">
            {techBadges.map((badge) => (
              <span
                key={badge}
                className="border-2 border-[#00f0ff]/45 bg-[#120d1d] px-3.5 py-1.5 font-mono text-xs font-bold text-slate-100 shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:border-[#ffe600] hover:text-[#ffe600]"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
            <a
              href="#projects"
              className="comic-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold uppercase tracking-wider text-white"
            >
              View Projects
              <ArrowRight size={18} />
            </a>
            <a
              href="#contact"
              className="comic-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold uppercase tracking-wider text-white"
            >
              <Mail size={18} className="text-[#00f0ff]" />
              Contact Me
            </a>
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="comic-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold uppercase tracking-wider text-white"
            >
              <Download size={18} className="text-[#ffe600]" />
              Download Resume
            </a>
          </div>
        </motion.div>

        <motion.div
          className="relative z-10 flex w-full max-w-xl lg:max-w-[490px] lg:shrink-0 flex-col"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="profile-shell glass-panel mx-auto w-full overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b-2 border-[#00f0ff]/35 bg-[#120d1d] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#ff1e56]" />
                <span className="h-3 w-3 rounded-full bg-[#ffe600]" />
                <span className="h-3 w-3 rounded-full bg-[#00f0ff]" />
              </div>
              <span className="font-mono text-xs font-bold text-[#00f0ff]">E-1610 // HERO_PANEL.tsx</span>
            </div>

            <div className="flex flex-col p-5 sm:p-6">
              <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col">
                <div className="w-full max-w-[230px] shrink-0 overflow-hidden rounded-2xl border-2 border-[#00f0ff] bg-[var(--portfolio-card-bg,#120d1d)] p-2 shadow-[6px_6px_0px_var(--portfolio-accent,#ff1e56)] transition-transform duration-300 hover:rotate-[-1.5deg] sm:max-w-[220px] lg:max-w-[250px] xl:max-w-[280px]">
                  <img
                    src={arunAvatar}
                    alt="Arun Roshan profile portrait"
                    width={280}
                    height={350}
                    decoding="async"
                    fetchPriority="high"
                    className="block aspect-[4/5] h-auto w-full rounded-xl object-contain transition-transform duration-300 hover:scale-[1.03]"
                  />
                </div>

                <div className="min-w-0 text-center sm:text-left lg:text-center">
                  <p className="font-mono text-xs font-bold uppercase leading-5 tracking-[0.18em] text-[#ffe600]">
                    Available for Projects
                  </p>
                  <h2 className="mt-2 text-2xl font-black leading-tight text-white sm:text-3xl chromatic-text">
                    Frontend + App Ideas
                  </h2>
                  <p className="mt-2.5 max-w-md text-xs sm:text-sm leading-6 text-slate-300">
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
                  <div key={stat.label} className="rounded-xl border-2 border-[#00f0ff]/30 bg-[#0c0914] p-3.5 shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)]">
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#00f0ff]">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 font-bold text-white text-sm sm:text-base">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl border-2 border-[#ffe600]/60 bg-[#ffe600]/10 p-3.5 text-xs sm:text-sm leading-5 text-slate-100">
                <Terminal size={17} className="mt-0.5 shrink-0 text-[#ffe600]" />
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
