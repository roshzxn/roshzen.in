import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import Tilt3DCard from './Tilt3DCard'
import type { SkillGroup } from '../../types/portfolio'

interface SkillsProps {
  skillGroups: SkillGroup[]
}

function Skills({ skillGroups }: SkillsProps) {
  return (
    <section id="skills" className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel="02"
        eyebrow="Capabilities & Stack"
        title="Practical tools for modern interfaces and growing systems."
        text="Core languages, frameworks, and everyday developer tooling behind my builds."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {skillGroups.map((group, index) => {
          const Icon = group.icon
          return (
            <Reveal key={group.title} delay={index * 0.06} className="h-full">
              <Tilt3DCard
                maxTilt={5.5}
                className="skill-card glass-panel group flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7"
              >
                <div>
                  <div className="mb-8 flex items-center justify-between gap-4">
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.1] bg-white/[0.03] text-red-200 transition-colors duration-300 group-hover:border-red-300/45 group-hover:bg-red-400/10">
                      <Icon size={18} />
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#6e6b65]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-[1.85rem] leading-tight text-[#f4f2ee]">
                    {group.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c7870]">
                    {group.skills.length} items
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-2 border-t border-white/[0.07] pt-5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1 text-xs font-medium text-[#d4cfc6] transition-colors duration-200 hover:border-red-300/40 hover:text-[#f4f2ee]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Tilt3DCard>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Skills
