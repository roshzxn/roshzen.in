import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const PRELOADER_SEEN_KEY = 'roshzen_preloader_seen'

function shouldShowPreloader() {
  if (typeof window === 'undefined') return false
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
    if (sessionStorage.getItem(PRELOADER_SEEN_KEY) === '1') return false
  } catch {
    return false
  }
  return true
}

function markPreloaderSeen() {
  try {
    sessionStorage.setItem(PRELOADER_SEEN_KEY, '1')
  } catch {
    // ignore storage errors
  }
}

function Preloader() {
  const [loading, setLoading] = useState(shouldShowPreloader)
  const [count, setCount] = useState(0)

  const handleDismiss = () => {
    markPreloaderSeen()
    setLoading(false)
  }

  useEffect(() => {
    if (!loading) return
    markPreloaderSeen()
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        setLoading(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    const timer = setTimeout(() => setLoading(false), 900)
    return () => {
      window.removeEventListener('keydown', handleKey)
      clearTimeout(timer)
    }
  }, [loading])

  useEffect(() => {
    if (!loading || count >= 100) return
    const easeOut = count < 50 ? 11 : count < 85 ? 15 : 18
    const timeout = setTimeout(() => setCount((c) => Math.min(c + 7, 100)), easeOut)
    return () => clearTimeout(timeout)
  }, [loading, count])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#09090b] px-6"
        >
          <div className="flex w-full max-w-xs flex-col items-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#7c7870]">
              RoshZen · Edition 01
            </span>

            <h2 className="font-serif-editorial mt-4 text-5xl italic text-[#f4f2ee] sm:text-6xl">
              Arun Roshan
            </h2>

            <div className="mt-10 h-px w-full overflow-hidden bg-white/[0.08]">
              <motion.div
                className="h-full"
                style={{
                  background: 'var(--portfolio-accent, #d8a878)',
                  width: `${count}%`,
                }}
                initial={{ width: '0%' }}
                animate={{ width: `${count}%` }}
                transition={{ ease: 'linear', duration: 0.08 }}
              />
            </div>

            <div className="mt-4 flex w-full items-center justify-between font-mono text-[11px] tabular-nums text-[#7c7870]">
              <span>{String(count).padStart(3, '0')}%</span>
              <button
                type="button"
                onClick={handleDismiss}
                className="cursor-pointer uppercase tracking-[0.2em] text-[#a19e97] transition-colors hover:text-[#f4f2ee]"
              >
                Skip →
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Preloader
