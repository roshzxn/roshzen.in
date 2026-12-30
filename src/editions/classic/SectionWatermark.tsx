import type { RefObject } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

interface SectionWatermarkProps {
  targetRef: RefObject<HTMLElement | null>
  words: string[]
  echoWords?: string[]
  direction?: 'normal' | 'reverse'
  className?: string
  compact?: boolean
}

export default function SectionWatermark({
  targetRef,
  words,
  echoWords,
  direction = 'normal',
  className = 'top-14 sm:top-20',
  compact = false,
}: SectionWatermarkProps) {
  const prefersReduced = Boolean(useReducedMotion())
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  })

  const primaryRange =
    prefersReduced
      ? ['0%', '0%']
      : direction === 'normal'
      ? ['5%', '-18%']
      : ['-14%', '6%']

  const echoRange =
    prefersReduced
      ? ['0%', '0%']
      : direction === 'normal'
      ? ['-10%', '10%']
      : ['8%', '-12%']

  const primaryX = useTransform(scrollYProgress, [0, 1], primaryRange)
  const echoX = useTransform(scrollYProgress, [0, 1], echoRange)

  return (
    <div
      className={`k-watermark-mask pointer-events-none absolute left-1/2 z-0 w-screen -translate-x-1/2 select-none overflow-hidden whitespace-nowrap ${className}`}
      aria-hidden="true"
    >
      {/* Primary Drifting Row */}
      <motion.p
        style={{ x: primaryX }}
        className={`font-display flex w-max items-center font-bold leading-none tracking-[-0.048em] will-change-transform ${
          compact
            ? 'gap-5 text-[clamp(3.2rem,9.5vw,7.4rem)] sm:gap-8'
            : 'gap-6 text-[clamp(3.8rem,12.5vw,10.5rem)] sm:gap-10'
        }`}
      >
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} className="inline-flex items-center gap-6 sm:gap-10">
            <span className={idx % 2 === 1 ? 'k-watermark-accent' : 'k-watermark-stroke'}>
              {word}
            </span>
            {idx < words.length - 1 && (
              <span className="k-watermark-dot text-[0.5em]">·</span>
            )}
          </span>
        ))}
      </motion.p>

      {/* Secondary Opposing Echo Row */}
      {echoWords && echoWords.length > 0 && (
        <motion.p
          style={{ x: echoX }}
          className={`font-mono mt-1 flex w-max items-center font-semibold uppercase leading-none tracking-[0.2em] will-change-transform sm:mt-2 ${
            compact
              ? 'gap-6 text-[clamp(1.05rem,2.6vw,2rem)] sm:gap-8'
              : 'gap-6 text-[clamp(1.15rem,3.4vw,2.7rem)] sm:gap-10'
          }`}
        >
          {echoWords.map((word, idx) => (
            <span key={`${word}-echo-${idx}`} className="inline-flex items-center gap-6 sm:gap-10">
              <span className="k-watermark-echo">{word}</span>
              {idx < echoWords.length - 1 && (
                <span className="k-watermark-dot text-[0.7em]">✦</span>
              )}
            </span>
          ))}
        </motion.p>
      )}
    </div>
  )
}
