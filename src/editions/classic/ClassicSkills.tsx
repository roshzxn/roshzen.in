import type { MouseEvent } from 'react'
import { motion } from 'motion/react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import type { SkillGroup } from '../../types/portfolio'

interface SkillsProps {
  skillGroups: SkillGroup[]
}

function Skills({ skillGroups }: SkillsProps) {
  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="skills" className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel="02"
        eyebrow="Stack & Tools"
        title="Focused tools for fast, reliable execution."
        text="Languages, frameworks, and environments I reach for to design, build, and deploy modern software."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {skillGroups.map((group, index) => {
          const Icon = group.icon
          return (
            <Reveal key={group.title} delay={index * 0.06} className="h-full">
              <motion.article
                onMouseMove={handleSpotlight}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="k-card k-spotlight-card group flex h-full flex-col justify-between rounded-[24px] p-6 sm:p-7"
              >
                <div className="relative z-10">
                  <div className="mb-7 flex items-center justify-between gap-4">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.04] transition-colors duration-300 group-hover:border-transparent"
                      style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}
                    >
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#5f6675]">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold tracking-tight text-white">
                    {group.title}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7e8494]">
                    {group.skills.length} tools
                  </p>
                </div>

                <div className="relative z-10 mt-7 flex flex-wrap gap-2 border-t border-white/[0.07] pt-5">
                  {group.skills.map((skill) => (
                    <motion.span
                      key={skill}
                      whileHover={{ scale: 1.07, y: -2 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                      className="cursor-default rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#d6dae4] transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </motion.article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Skills
