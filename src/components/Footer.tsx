import type { SocialLink } from '../types/portfolio'

interface FooterProps {
  socialLinks: SocialLink[]
}

function Footer({ socialLinks }: FooterProps) {
  return (
    <footer className="border-t-2 border-[#00f0ff]/35 py-10 bg-[#07060d]/90 backdrop-blur-md">
      <div className="section-shell flex flex-col items-center justify-between gap-6 text-center text-sm text-slate-400 md:flex-row md:text-left">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <span className="grid h-8 w-8 place-items-center border-2 border-[#00f0ff] bg-[var(--portfolio-accent,#ff1e56)] font-comic text-sm font-black text-white shadow-[2px_2px_0px_#ffe600] -skew-x-6">
              AR
            </span>
            <span className="font-display text-base font-extrabold text-white tracking-wide chromatic-text">RoshZen</span>
          </div>
          <p className="mt-2.5 text-xs sm:text-sm text-slate-400">
            © {new Date().getFullYear()} Arun Roshan • Earth-1610 Portfolio-Verse.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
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
                  className="grid h-10 w-10 place-items-center rounded-lg border-2 border-[#00f0ff]/35 bg-[#120d1d] text-[#00f0ff] shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 hover:-translate-y-1 hover:border-[#ffe600] hover:bg-[#ffe600] hover:text-[#07060d]"
                  aria-label={item.label}
                >
                  <Icon size={18} />
                </a>
              )
            })}
        </div>
      </div>
    </footer>
  )
}

export default Footer
