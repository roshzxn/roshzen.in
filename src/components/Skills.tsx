import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import type { SkillGroup } from '../types/portfolio'

interface SkillsProps {
  skillGroups: SkillGroup[]
}

function Skills({ skillGroups }: SkillsProps) {
  return (
    <section id="skills" className="section-shell py-14 md:py-20 relative z-10">
      <SectionHeader
        eyebrow="Skills"
        title="A practical stack for frontend, programming, tools, and continuous learning."
        text="Core tools and technologies I use to build responsive, performant, and aesthetic applications."
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {skillGroups.map((group, index) => {
          const Icon = group.icon
          return (
            <Reveal key={group.title} delay={index * 0.06}>
              <article className="skill-card red-corner glass-panel group h-full rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d] group-hover:scale-105">
                      <Icon size={24} />
                    </span>
                    <span className="comic-badge px-2.5 py-0.5 font-mono text-xs uppercase">
                      <span>#0{index + 1}</span>
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-white transition-colors group-hover:text-[#ffe600]">{group.title}</h3>
                  <p className="mt-1.5 text-xs font-mono uppercase tracking-wider text-[#00f0ff]">{group.skills.length} technologies</p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#00f0ff]/35 bg-[#0c0914] px-3 py-1.5 font-mono text-xs text-slate-100 shadow-[2px_2px_0px_rgba(var(--portfolio-accent-rgb,255,30,86),0.6)] transition duration-200 hover:-translate-y-0.5 hover:border-[#ffe600] hover:text-[#ffe600] cursor-default"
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
