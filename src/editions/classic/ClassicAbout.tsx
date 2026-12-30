import { useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check } from 'lucide-react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import SectionWatermark from './SectionWatermark'
import type { Principle } from '../../types/portfolio'

const PRINCIPLE_DETAILS: Record<string, string> = {
  'Readable code':
    'Modular TypeScript components, clear naming, and maintainable folder structures built to scale beyond demos.',
  'Responsive UI':
    'Fluid grids, touch-friendly controls, and crisp spacing verified from compact mobile screens up to ultrawide displays.',
  'Clean visuals':
    'Purposeful motion, balanced contrast, and intentional typographic hierarchy where every interaction earns its place.',
  'Real projects':
    'Shipping usable apps, CLI tools, and platforms backed by real databases and authentication rather than static mockups.',
}

interface AboutProps {
  highlights: string[]
  principles: Principle[]
}

function About({ highlights, principles }: AboutProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [expandedIdx, setExpandedIdx] = useState(0)

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="about" ref={sectionRef} className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionWatermark
        targetRef={sectionRef}
        words={['BUILDER', 'STUDENT', 'CREATOR', 'CHENNAI', 'CRAFT']}
        echoWords={['CODE', 'DESIGN', 'MEDIA']}
        direction="normal"
      />
      <div className="relative z-10">
      <SectionHeader
        indexLabel="01"
        eyebrow="About"
        title="Engineering habits formed by shipping real products."
        text="I am Arun Roshan (RoshZen) — a CSE student who turns ideas into working React apps, mobile tools, and developer utilities."
      />

      <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch">
        {/* Left Bio Card */}
        <Reveal className="h-full">
          <article
            onMouseMove={handleSpotlight}
            className="k-card k-spotlight-card flex h-full flex-col justify-between rounded-[26px] p-7 md:p-9"
          >
            <div className="relative z-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7e8494]">
                Builder Manifesto
              </p>
              <p className="mt-5 text-[1.05rem] leading-[1.82] text-[#d6dae4] md:text-[1.12rem]">
                My focus is frontend engineering with{' '}
                <strong className="font-semibold text-white">React, TypeScript, and Tailwind CSS</strong>
                , paired with Python fundamentals and practical mobile app development.
              </p>
              <p className="mt-5 text-sm leading-[1.82] text-[#9aa0ae] sm:text-[0.98rem]">
                Alongside software, I work on video editing, photo retouching, photography framing,
                and YouTube live broadcast setups with OBS — combining technical precision with a
                sharp creative eye.
              </p>
            </div>

            <div className="relative z-10 mt-8 divide-y divide-white/[0.07] border-t border-white/[0.07]">
              {highlights.map((highlight, idx) => (
                <div key={highlight} className="flex items-center gap-4 py-4">
                  <span
                    className="font-mono text-[11px] font-semibold tabular-nums"
                    style={{ color: 'var(--portfolio-accent, #e50914)' }}
                  >
                    0{idx + 1}
                  </span>
                  <span className="flex-1 text-sm text-[#e4e7ee]">{highlight}</span>
                  <Check size={15} className="shrink-0 text-emerald-400" />
                </div>
              ))}
            </div>
          </article>
        </Reveal>

        {/* Right Interactive Expanding Principle Cards */}
        <Reveal delay={0.08} className="flex flex-col gap-3">
          {principles.map((item, idx) => {
            const Icon = item.icon
            const isOpen = expandedIdx === idx
            const detail =
              PRINCIPLE_DETAILS[item.label] ||
              'A core engineering principle guiding architecture, motion, and performance.'

            return (
              <motion.button
                key={item.label}
                type="button"
                layout
                onClick={() => setExpandedIdx(idx)}
                onMouseEnter={() => setExpandedIdx(idx)}
                onMouseMove={handleSpotlight}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className={`k-card k-spotlight-card w-full cursor-pointer rounded-[22px] p-5 text-left transition-colors sm:p-6 ${
                  isOpen ? 'border-white/[0.18] bg-[#141720]/95' : ''
                }`}
              >
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/[0.1] transition-colors"
                      style={{
                        background: isOpen
                          ? 'var(--portfolio-accent, #e50914)'
                          : 'rgba(255,255,255,0.03)',
                        color: isOpen ? '#ffffff' : '#cfd3dd',
                        borderColor: isOpen ? 'transparent' : 'rgba(255,255,255,0.1)',
                      }}
                    >
                      <Icon size={18} />
                    </span>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#6d7484]">
                        Principle 0{idx + 1}
                      </span>
                      <h3 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                        {item.label}
                      </h3>
                    </div>
                  </div>

                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/[0.1] text-[#9aa0ae]"
                  >
                    <ArrowUpRight size={15} />
                  </motion.span>
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="relative z-10 overflow-hidden"
                    >
                      <p className="pt-4 pl-14 text-sm leading-6 text-[#a4aab8]">{detail}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            )
          })}
        </Reveal>
      </div>
      </div>
    </section>
  )
}

export default About
