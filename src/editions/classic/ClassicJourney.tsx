import { useRef, type MouseEvent } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import SectionHeader from './ClassicSectionHeader'
import SectionWatermark from './SectionWatermark'
import type { JourneyItem } from '../../types/portfolio'

interface JourneyProps {
  journey: JourneyItem[]
  indexLabel?: string
}

function Journey({ journey, indexLabel = '05' }: JourneyProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  })
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  })

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="journey" ref={sectionRef} className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionWatermark
        targetRef={sectionRef}
        words={['START', 'LEARN', 'BUILD', 'SHIP', 'EVOLVE']}
        echoWords={['TIMELINE', 'PATH', 'CSE']}
        direction="reverse"
      />
      <div className="relative z-10">
      <SectionHeader
        indexLabel={indexLabel}
        eyebrow="Journey"
        title="Progression drawn by shipping and curiosity."
        text="Scroll through the milestones taking me from fundamentals to full-featured software engineering."
      />

      <div ref={containerRef} className="relative mx-auto max-w-5xl">
        {/* Static track */}
        <div className="absolute left-5 top-0 h-full w-px bg-white/[0.1] md:left-1/2" />
        {/* Scroll-drawn active progress beam */}
        <motion.div
          className="absolute left-5 top-0 h-full w-[2px] -translate-x-[0.5px] md:left-1/2"
          style={{
            scaleY,
            transformOrigin: 'top',
            background: 'var(--portfolio-accent, #e50914)',
          }}
        />

        <div className="grid gap-6">
          {journey.map((item, index) => {
            const Icon = item.icon
            const isEven = index % 2 === 0
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: isEven ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.48, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className={`relative grid gap-5 pl-14 md:grid-cols-2 md:pl-0 ${
                  isEven ? '' : 'md:[&>article]:col-start-2'
                }`}
              >
                <span
                  className="absolute left-0 top-6 z-10 grid h-10 w-10 place-items-center rounded-xl border border-white/[0.18] bg-[#0c0e13] md:left-1/2 md:-translate-x-1/2"
                  style={{ color: 'var(--portfolio-accent, #e50914)' }}
                >
                  <Icon size={17} />
                </span>

                <article
                  onMouseMove={handleSpotlight}
                  className="k-card k-spotlight-card rounded-[22px] p-6 md:p-7"
                >
                  <div className="relative z-10">
                    <span
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] tabular-nums"
                      style={{ color: 'var(--portfolio-accent, #e50914)' }}
                    >
                      Step {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-[#9aa0ae] sm:text-[0.95rem]">
                      {item.text}
                    </p>
                  </div>
                </article>
              </motion.div>
            )
          })}
        </div>
      </div>
      </div>
    </section>
  )
}

export default Journey
