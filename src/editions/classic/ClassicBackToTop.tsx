import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from 'motion/react'
import { ArrowUp } from 'lucide-react'

function BackToTop() {
  const [visible, setVisible] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  const [dashOffset, setDashOffset] = useState(138.2)

  const circumference = 2 * Math.PI * 22

  useMotionValueEvent(progress, 'change', (v: number) => {
    setDashOffset(circumference * (1 - v))
  })

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-24 right-4 z-40 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/[0.16] bg-[#0e1015]/92 text-white backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 lg:bottom-8 lg:right-8 lg:h-12 lg:w-12"
          aria-label="Back to top"
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 48 48"
          >
            <circle
              cx="24"
              cy="24"
              r="22"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />
            <circle
              cx="24"
              cy="24"
              r="22"
              fill="none"
              stroke="var(--portfolio-accent, #ff5c2b)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.1s ease' }}
            />
          </svg>
          <ArrowUp size={17} className="relative z-10" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

export default BackToTop
