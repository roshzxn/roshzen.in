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
          className="fixed bottom-5 right-5 z-50 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/[0.12] bg-[#111114]/90 text-[#f4f2ee] backdrop-blur-md transition-transform duration-200 hover:scale-105 hover:border-red-300/50 active:scale-95 sm:bottom-8 sm:right-8 sm:h-12 sm:w-12"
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
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1.5"
            />
            <circle
              cx="24"
              cy="24"
              r="22"
              fill="none"
              stroke="rgba(var(--portfolio-accent-rgb, 216, 168, 120), 0.85)"
              strokeWidth="1.5"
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
