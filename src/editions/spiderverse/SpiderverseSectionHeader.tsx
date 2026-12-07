import Reveal from '../../components/Reveal'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  text?: string
}

function SectionHeader({ eyebrow, title, text }: SectionHeaderProps) {
  return (
    <Reveal className="mx-auto mb-8 max-w-4xl text-center md:mb-10">
      <div className="comic-badge px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em]">
        <span className="h-2 w-2 rounded-full bg-[#07060d] animate-pulse" />
        <span>{eyebrow}</span>
      </div>
      <div className="mx-auto mt-5 mb-5 flex items-center justify-center gap-1.5">
        <span className="h-1 w-10 bg-[#00f0ff] -skew-x-12" />
        <span className="h-1 w-14 bg-[var(--portfolio-accent,#ff1e56)] -skew-x-12" />
        <span className="h-1 w-6 bg-[#ffe600] -skew-x-12" />
      </div>
      <h2 className="chromatic-text text-3xl font-black leading-tight tracking-tight text-white md:text-5xl">
        {title}
      </h2>
      {text && <p className="mt-5 text-base leading-8 text-slate-300 md:text-lg">{text}</p>}
    </Reveal>
  )
}

export default SectionHeader
