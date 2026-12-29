import { useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import SectionHeader from './ClassicSectionHeader'
import type { SkillGroup } from '../../types/portfolio'

type SkillFilter = 'all' | 'engineering' | 'media'

interface SkillsProps {
  skillGroups: SkillGroup[]
}

function SkillCard({
  group,
  index,
  handleSpotlight,
}: {
  group: SkillGroup
  index: number
  handleSpotlight: (e: MouseEvent<HTMLElement>) => void
}) {
  const Icon = group.icon
  const isMedia = group.category === 'media'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.04, 0.18), ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleSpotlight}
      className={`k-card k-spotlight-card group flex h-full flex-col justify-between rounded-[24px] p-5 sm:p-7 ${
        isMedia ? 'k-media-card-rim' : ''
      }`}
    >
      <div className="relative z-10">
        <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
          <span
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.12] bg-white/[0.05] transition-colors duration-300 sm:h-11 sm:w-11"
            style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}
          >
            <Icon size={19} />
          </span>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] ${
                isMedia
                  ? 'border-white/[0.2] bg-white/[0.08] text-white'
                  : 'border-white/[0.1] bg-white/[0.03] text-[#9aa0ae]'
              }`}
            >
              {isMedia ? 'MEDIA' : 'DEV'}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#5f6675]">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        </div>

        <h3 className="font-display text-[1.4rem] font-bold leading-tight tracking-tight text-white sm:text-[1.45rem]">
          {group.title}
        </h3>
        <p className="mt-1.5 text-xs leading-5 text-[#9299a9]">
          {group.subtitle || `${group.skills.length} tools & capabilities`}
        </p>
      </div>

      <div className="relative z-10 mt-5 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4 sm:mt-6 sm:pt-5">
        {group.skills.map((skill) => (
          <motion.span
            key={skill}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 440, damping: 22 }}
            className="cursor-default rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#e1e4eb] transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
          >
            {skill}
          </motion.span>
        ))}
      </div>
    </motion.article>
  )
}

function Skills({ skillGroups }: SkillsProps) {
  const [filter, setFilter] = useState<SkillFilter>('all')

  const engineeringGroups = skillGroups.filter((g) => g.category !== 'media')
  const mediaGroups = skillGroups.filter((g) => g.category === 'media')

  const tabs: { id: SkillFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: skillGroups.length },
    { id: 'engineering', label: 'Engineering', count: engineeringGroups.length },
    { id: 'media', label: 'Creative & Media', count: mediaGroups.length },
  ]

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="skills" className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeader
          indexLabel="02"
          eyebrow="Capabilities & Tools"
          title="Software engineering meets visual media production."
          text="From React apps and Python tooling to video editing, photo retouching, photography, and YouTube live broadcasts."
        />

        {/* Animated layoutId Category Filter Tabs (swipeable single row on mobile) */}
        <div className="no-scrollbar -mx-3 mb-8 flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:mb-10 sm:px-0 lg:mb-14 lg:justify-end">
          {tabs.map((tab) => {
            const isActive = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.09em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive ? 'font-semibold text-[#08090c]' : 'text-[#9aa0ae] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="skills-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#f5f6f8]"
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 -z-10 rounded-full border border-white/[0.1]" />
                )}
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-65">{tab.count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {filter === 'all' && (
          <motion.div
            key="skills-all"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-10"
          >
            {/* Row 1: Software Engineering (4 balanced columns) */}
            <div>
              <div className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7e8494]">
                <span style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}>01</span>
                <span>Software Engineering</span>
                <span className="h-px flex-1 bg-white/[0.08]" />
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {engineeringGroups.map((group, idx) => (
                  <SkillCard
                    key={group.title}
                    group={group}
                    index={idx}
                    handleSpotlight={handleSpotlight}
                  />
                ))}
              </div>
            </div>

            {/* Row 2: Creative, Editing & Broadcast (3 balanced columns) */}
            <div>
              <div className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7e8494]">
                <span style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}>02</span>
                <span>Creative, Editing &amp; Broadcast</span>
                <span className="h-px flex-1 bg-white/[0.08]" />
              </div>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {mediaGroups.map((group, idx) => (
                  <SkillCard
                    key={group.title}
                    group={group}
                    index={engineeringGroups.length + idx}
                    handleSpotlight={handleSpotlight}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {filter === 'engineering' && (
          <motion.div
            key="skills-engineering"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-4"
          >
            {engineeringGroups.map((group, idx) => (
              <SkillCard
                key={group.title}
                group={group}
                index={idx}
                handleSpotlight={handleSpotlight}
              />
            ))}
          </motion.div>
        )}

        {filter === 'media' && (
          <motion.div
            key="skills-media"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {mediaGroups.map((group, idx) => (
              <SkillCard
                key={group.title}
                group={group}
                index={idx}
                handleSpotlight={handleSpotlight}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default Skills
