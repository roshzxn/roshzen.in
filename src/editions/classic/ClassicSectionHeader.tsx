import Reveal from '../../components/Reveal'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  text?: string
}

function SectionHeader({ eyebrow, title, text }: SectionHeaderProps) {
  return (
    <Reveal className="mx-auto mb-8 max-w-4xl text-center sm:mb-10 md:mb-12">
      <div className="classic-eyebrow inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-red-200">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
        {eyebrow}
      </div>
      <div className="mx-auto mt-3.5 mb-4 flex items-center justify-center gap-2">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-red-500/60" />
        <span className="h-1 w-1 rounded-full bg-red-400/80" />
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-red-500/60" />
      </div>
      <h2 className="classic-section-title font-display text-[1.75rem] sm:text-4xl font-extrabold leading-[1.12] md:text-5xl">
        {title}
      </h2>
      {text && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300/90 sm:text-base md:text-lg md:leading-8">
          {text}
        </p>
      )}
    </Reveal>
  )
}

export default SectionHeader
