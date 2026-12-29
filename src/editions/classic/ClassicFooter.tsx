import type { SocialLink } from '../../types/portfolio'

interface FooterProps {
  socialLinks: SocialLink[]
}

function Footer({ socialLinks }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-[#09090b]/80 py-12 backdrop-blur-md">
      <div className="section-shell flex flex-col items-center justify-between gap-6 text-center md:flex-row md:pr-20 md:text-left">
        <div>
          <div className="flex items-center justify-center gap-2.5 md:justify-start">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-white/[0.03] font-serif-editorial text-xs italic text-red-200">
              AR
            </span>
            <span className="font-serif-editorial text-xl text-[#f4f2ee]">RoshZen</span>
          </div>
          <p className="mt-2 font-mono text-[11px] tracking-wide text-[#7c7870]">
            © {new Date().getFullYear()} Arun Roshan · Built with React 19, TypeScript &amp; Three.js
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
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.1] text-[#9e9a92] transition duration-200 hover:-translate-y-0.5 hover:border-red-300/45 hover:text-[#f4f2ee]"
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
