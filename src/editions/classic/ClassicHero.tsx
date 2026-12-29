import { ArrowDown, ArrowRight, ArrowUpRight, Download, Move3d, Terminal } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, useEffect, Suspense, lazy } from 'react'
import arunAvatar from '../../assets/arun-roshan-avatar.webp'
import TypingTerminal from '../../components/TypingTerminal'
import Tilt3DCard from './Tilt3DCard'
import type { HeroStat } from '../../types/portfolio'

const Hero3DScene = lazy(() => import('./Hero3DScene'))

const resumeUrl = '/AR-resume.pdf'

const roles = [
  'CSE Student',
  'Frontend Developer',
  'App Developer',
  'React Builder',
  'Future Software Engineer',
]

const marqueeItems = [
  'React & TypeScript',
  'Interactive 3D UI',
  'Product Thinking',
  'Clean Systems',
  'Mobile App Builds',
  'Software Engineering',
]

function TypingRoles() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = roles[roleIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 2200)
    } else if (deleting && text === '') {
      setDeleting(false)
      setRoleIndex((prev) => (prev + 1) % roles.length)
    } else {
      const speed = deleting ? 32 : 70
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
        className="ml-1 inline-block h-[1em] w-[1.5px] animate-pulse"
        style={{ background: 'var(--portfolio-accent, #d8a878)' }}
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
    <section id="home" className="relative pt-24 pb-16 sm:pt-32 sm:pb-24">
      {/* Stage 1: Editorial 3D Hero */}
      <div className="section-shell">
        <div className="grid min-h-[calc(100svh-10rem)] items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* Left Editorial Typography */}
          <motion.div
            className="relative z-10 text-center lg:text-left"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="editorial-index mb-6 justify-center lg:justify-start">
              <span className="editorial-rule" />
              <span>Portfolio — Chennai, India</span>
            </div>

            <h1 className="mx-auto max-w-4xl lg:mx-0">
              <span className="classic-hero-wordmark-sans block text-[clamp(3.15rem,7.8vw,6.4rem)]">
                RoshZen
              </span>
              <span className="classic-hero-accent-italic mt-1 block text-[clamp(2.85rem,7vw,5.75rem)] leading-[0.94]">
                Arun Roshan
              </span>
            </h1>

            <p className="mt-6 flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-red-200/90 sm:text-[13px] lg:justify-start">
              <span className="text-slate-500">—</span>
              <TypingRoles />
            </p>

            <p className="mx-auto mt-6 max-w-xl text-[0.98rem] leading-[1.78] text-[#a9a59d] sm:text-lg lg:mx-0">
              I design and engineer modern websites, React applications, and focused app ideas —
              pairing clean typography and tactile motion with strong software fundamentals.
            </p>

            {/* Primary Editorial CTAs */}
            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <a
                href="#projects"
                className="classic-btn-primary inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold tracking-tight"
              >
                Selected Work
                <ArrowRight size={16} />
              </a>
              <a
                href="#contact"
                className="classic-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium tracking-tight"
              >
                Get in Touch
                <ArrowUpRight size={16} className="opacity-75" />
              </a>
              <a
                href={resumeUrl}
                download="Arun_Roshan_Resume.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-[#b8b3aa] transition-colors hover:text-[#f4f2ee]"
              >
                <Download size={15} />
                Resume
              </a>
            </div>

            {/* Quiet Stack Line */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-6 lg:justify-start">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6e6b65]">
                Core Focus
              </span>
              {techBadges.map((badge) => (
                <span
                  key={badge}
                  className="text-xs font-medium tracking-wide text-[#c8c3ba] transition-colors hover:text-[#f4f2ee]"
                >
                  {badge}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive Three.js 3D Sculpture */}
          <motion.div
            className="relative z-10 flex flex-col items-center justify-center"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-3d-stage">
              <Suspense
                fallback={
                  <div className="hero-3d-fallback" aria-hidden="true">
                    <div className="hero-3d-fallback-ring" />
                    <div className="hero-3d-fallback-ring hero-3d-fallback-ring-inner" />
                    <div className="hero-3d-fallback-core" />
                  </div>
                }
              >
                <Hero3DScene />
              </Suspense>
            </div>

            <div className="mt-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7c7870]">
              <Move3d size={13} className="text-red-300/80" />
              <span>Drag to orbit · Scroll to rotate</span>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator Cue */}
        <div className="mt-8 hidden items-center justify-between border-t border-white/[0.07] pt-5 lg:flex">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7f7b73]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/90" />
            <span>Open to internships, freelance builds & collaborations</span>
          </div>
          <a
            href="#studio-deck"
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#a19e97] transition-colors hover:text-[#f4f2ee]"
          >
            <span>Profile & Terminal</span>
            <ArrowDown size={13} className="transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Subtle Editorial Marquee */}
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

      {/* Stage 2: 3D Portrait Dossier & Interactive AI Terminal */}
      <div id="studio-deck" className="section-shell mt-14 sm:mt-20">
        <div className="grid items-start gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:gap-7">
          {/* Portrait & Stats 3D Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="h-full lg:h-[504px]"
          >
            <Tilt3DCard className="glass-panel flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8d8981]">
                  <span>00 / Dossier</span>
                  <span className="text-red-300/90">Arun Roshan</span>
                </div>

                <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start lg:flex-col lg:items-center xl:flex-row xl:items-start">
                  <div className="w-[168px] shrink-0 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0e0e11] p-1.5 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.85)] sm:w-[178px]">
                    <img
                      src={arunAvatar}
                      alt="Arun Roshan profile portrait"
                      width={280}
                      height={350}
                      decoding="async"
                      fetchPriority="high"
                      className="block aspect-[4/5] h-auto w-full rounded-xl object-contain"
                    />
                  </div>

                  <div className="min-w-0 text-center sm:text-left lg:text-center xl:text-left">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-red-300/90">
                      Available for Projects
                    </p>
                    <h2 className="font-serif-editorial mt-2 text-3xl leading-[1.06] text-[#f4f2ee] sm:text-[2.15rem]">
                      Frontend craft, <em className="italic text-red-200">real</em> builds.
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-[#9e9a92]">
                      Combining React, TypeScript, Python, and UI/UX thinking to ship clean web
                      experiences and practical student apps.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08]">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="bg-[#0e0e11] p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c7870]">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#f4f2ee] sm:text-[0.95rem] tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </Tilt3DCard>
          </motion.div>

          {/* Interactive AI Terminal Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-w-0 flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8d8981]">
              <span className="inline-flex items-center gap-2">
                <Terminal size={13} className="text-red-300/90" />
                Interactive Console
              </span>
              <span className="text-[#6e6b65]">
                Try <code className="text-red-200/90">help</code> ·{' '}
                <code className="text-red-200/90">theme blue</code> ·{' '}
                <code className="text-red-200/90">switch</code>
              </span>
            </div>
            <div className="h-[420px] min-h-0 overflow-hidden sm:h-[452px] lg:h-[476px]">
              <TypingTerminal />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Hero
