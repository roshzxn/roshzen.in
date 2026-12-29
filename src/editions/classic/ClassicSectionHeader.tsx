import Reveal from '../../components/Reveal'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  text?: string
  indexLabel?: string
}

function SectionHeader({ eyebrow, title, text, indexLabel }: SectionHeaderProps) {
  return (
    <Reveal className="mb-10 max-w-3xl sm:mb-12 md:mb-14">
      <div className="inline-flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#8d94a5]">
        <span
          className="h-[2px] w-7"
          style={{ background: 'var(--portfolio-accent, #ff5c2b)' }}
        />
        {indexLabel && <span className="tabular-nums text-white">{indexLabel}</span>}
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display mt-4 text-[clamp(2.1rem,4.6vw,3.7rem)] font-bold leading-[1.02] tracking-[-0.04em] text-white">
        {title}
      </h2>
      {text && (
        <p className="mt-4 max-w-2xl text-[0.95rem] leading-[1.72] text-[#9aa0ae] sm:text-base md:text-[1.04rem]">
          {text}
        </p>
      )}
    </Reveal>
  )
}

export default SectionHeader
