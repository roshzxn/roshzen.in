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
      <div className="classic-eyebrow">
        <span className="editorial-rule" />
        {indexLabel && <span className="tabular-nums text-[#7c7870]">{indexLabel} /</span>}
        <span>{eyebrow}</span>
      </div>
      <h2 className="classic-section-title mt-4 text-[clamp(2.1rem,4.5vw,3.65rem)]">
        {title}
      </h2>
      {text && (
        <p className="mt-4 max-w-2xl text-[0.95rem] leading-[1.75] text-[#9e9a92] sm:text-base md:text-[1.05rem]">
          {text}
        </p>
      )}
    </Reveal>
  )
}

export default SectionHeader
