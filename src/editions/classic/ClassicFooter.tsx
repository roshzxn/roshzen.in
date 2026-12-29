import type { SocialLink } from '../../types/portfolio'

interface FooterProps {
  socialLinks: SocialLink[]
}

function Footer({ socialLinks }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#08090c]/90 pt-10 pb-28 backdrop-blur-md lg:py-12">
      <div className="section-shell flex flex-col items-center justify-between gap-6 text-center md:flex-row md:pr-20 md:text-left">
        <div>
          <div className="flex items-center justify-center gap-2.5 md:justify-start">
            <span
              className="grid h-7 w-7 place-items-center rounded-lg font-mono text-[11px] font-bold text-white"
              style={{ background: 'var(--portfolio-accent, #ff5c2b)' }}
            >
              AR
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              RoshZen
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] tracking-wide text-[#6d7484]">
            © {new Date().getFullYear()} Arun Roshan · Engineered with React 19, TypeScript &amp; Motion
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {socialLinks
            .filter((item) => item.href)
            .map((item) => {
              const Icon = item.icon
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.025] text-[#9aa0ae] transition duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:text-white"
                  aria-label={item.label}
                >
                  <Icon size={16} />
                </a>
              )
            })}
        </div>
      </div>
    </footer>
  )
}

export default Footer
