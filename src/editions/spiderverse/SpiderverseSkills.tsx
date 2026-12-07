import { useState } from 'react'
import Reveal from '../../components/Reveal'
import SectionHeader from './SpiderverseSectionHeader'
import type { SkillGroup } from '../../types/portfolio'

interface SkillsProps {
  skillGroups: SkillGroup[]
}

function Skills({ skillGroups }: SkillsProps) {
  const [activeDiscipline, setActiveDiscipline] = useState<string>('ALL')

  const visibleGroups =
    activeDiscipline === 'ALL'
      ? skillGroups
      : skillGroups.filter((g) => g.title === activeDiscipline)

  return (
    <section id="skills" className="section-shell pt-24 pb-10 sm:pt-26 lg:pt-28 relative z-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="comic-badge px-3 py-1 font-mono text-xs uppercase tracking-wider">
          <span>ISSUE #02 // TECH ARSENAL</span>
        </span>

        {/* Discipline Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {['ALL', ...skillGroups.map((g) => g.title)].map((name) => {
            const isSelected = activeDiscipline === name
            return (
              <button
                key={name}
                type="button"
                onClick={() => setActiveDiscipline(name)}
                className={`rounded-md px-3 py-1 font-mono text-[11px] font-bold uppercase transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#ffe600] text-[#07060d] shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] -skew-x-6'
                    : 'border border-white/15 bg-[#0c0914] text-slate-300 hover:border-[#00f0ff] hover:text-[#00f0ff]'
                }`}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>

      <SectionHeader
        eyebrow="Loadout Matrix"
        title="Practical weapons for frontend, systems, and mobile builds."
        text="Every tool here powers real shipping workflows — from responsive React interfaces to Linux CLI utilities and databases."
      />

      <div
        className={`grid gap-5 ${
          visibleGroups.length === 1 ? 'md:grid-cols-1 max-w-2xl' : 'md:grid-cols-2 xl:grid-cols-4'
        }`}
      >
        {visibleGroups.map((group, index) => {
          const Icon = group.icon
          return (
            <Reveal key={group.title} delay={index * 0.05}>
              <article className="skill-card red-corner comic-panel group h-full rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d] group-hover:scale-105">
                      <Icon size={24} />
                    </span>
                    <span className="comic-badge px-2.5 py-0.5 font-mono text-xs uppercase">
                      <span>LOADOUT #{index + 1}</span>
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-white transition-colors group-hover:text-[#ffe600] chromatic-text">
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs font-mono uppercase tracking-wider text-[#00f0ff]">
                    {group.skills.length} equipped modules
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#00f0ff]/35 bg-[#0c0914] px-3 py-1.5 font-mono text-xs font-semibold text-slate-100 shadow-[2px_2px_0px_rgba(var(--portfolio-accent-rgb,255,30,86),0.6)] transition duration-200 hover:-translate-y-0.5 hover:border-[#ffe600] hover:text-[#ffe600] cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Skills
