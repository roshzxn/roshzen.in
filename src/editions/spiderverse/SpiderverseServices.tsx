import { ArrowUpRight } from 'lucide-react'
import Reveal from '../../components/Reveal'
import { SERVICE_TO_PROJECT_TYPE } from '../../data/spiderverseIssues'
import type { ServiceItem } from '../../types/portfolio'

interface ServicesProps {
  services: ServiceItem[]
  onRequestBuild?: (projectType: string) => void
}

function Services({ services, onRequestBuild }: ServicesProps) {
  return (
    <section id="services" className="section-shell pt-6 pb-14 relative z-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-white/10 pt-8">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#00f0ff]">
            MISSION CONTRACTS // WHAT CAN I BUILD
          </span>
          <h3 className="mt-1.5 text-2xl sm:text-3xl font-black text-white chromatic-text">
            Pick a mission type to start a build request.
          </h3>
        </div>
        <span className="font-mono text-xs text-slate-400">
          Click any card to prefill Signal HQ
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => {
          const Icon = service.icon
          const mappedType = SERVICE_TO_PROJECT_TYPE[service.title] || 'Portfolio website'

          return (
            <Reveal key={service.title} delay={index * 0.04}>
              <article className="service-card red-corner comic-panel group h-full rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d]">
                      <Icon size={20} />
                    </span>
                    <span className="comic-badge px-2.5 py-0.5 font-mono text-xs uppercase">
                      <span>M-0{index + 1}</span>
                    </span>
                  </div>
                  <h4 className="text-xl font-extrabold text-white transition-colors group-hover:text-[#ffe600]">
                    {service.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-6 text-slate-300">{service.text}</p>
                </div>

                {onRequestBuild && (
                  <button
                    type="button"
                    onClick={() => onRequestBuild(mappedType)}
                    className="mt-5 inline-flex w-fit items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#00f0ff] hover:text-[#ffe600] transition cursor-pointer"
                  >
                    <span>Request {mappedType}</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Services
