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
    const timer = setTimeout(() => setLoading(false), 1450)
    return () => clearTimeout(timer)
  }, [loading])

  useEffect(() => {
    if (!loading || count >= 100) return
    const easeOut = count < 50 ? 12 : count < 85 ? 16 : 24
    const timeout = setTimeout(() => setCount((c) => Math.min(c + 4, 100)), easeOut)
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
            scale: 1.08,
            filter: 'blur(6px)',
            transition: { duration: 0.42, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#07060d] overflow-hidden"
        >
          {/* Halftone + Dual Chromatic Portal Glow */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(0,240,255,0.4) 1px, transparent 1.5px), radial-gradient(circle, rgba(255,30,86,0.35) 1px, transparent 1.5px)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 10px 10px',
              }}
            />
            <motion.div
              animate={{
                x: ['-8%', '8%', '-8%'],
                y: ['-8%', '8%', '-8%'],
                scale: [1, 1.18, 1],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute top-1/4 left-1/4 w-[380px] h-[380px] sm:w-[560px] sm:h-[560px] bg-[#ff1e56]/20 rounded-full blur-[110px]"
            />
            <motion.div
              animate={{
                x: ['8%', '-8%', '8%'],
                y: ['8%', '-8%', '8%'],
                scale: [1.15, 0.95, 1.15],
              }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              className="absolute bottom-1/4 right-1/4 w-[380px] h-[380px] sm:w-[560px] sm:h-[560px] bg-[#00f0ff]/20 rounded-full blur-[110px]"
            />
          </div>

          <div className="relative z-10 flex flex-col items-center w-full px-6">
            <div className="mb-6 comic-badge px-3.5 py-1 text-xs font-mono uppercase tracking-[0.2em]">
              <span>EARTH-1610 // PORTAL JUMP</span>
            </div>

            {/* Dimensional Portal HUD */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0, rotate: -15 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
              className="relative flex flex-col items-center justify-center p-8 sm:p-10"
            >
              {/* Spinning Cyan & Magenta Portal Rings */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-2 sm:-inset-4 rounded-full border-2 border-dashed border-[#00f0ff]/60"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-6 sm:-inset-9 rounded-full border-2 border-[#ff1e56]/45"
                style={{ borderTopColor: '#ffe600', borderLeftColor: 'transparent' }}
              />

              {/* Central Comic Portal Core */}
              <div className="relative flex items-center justify-center w-40 h-40 sm:w-52 sm:h-52 rounded-full bg-[#0c0914] border-2 border-[#00f0ff] shadow-[6px_6px_0px_#ff1e56,-4px_-4px_0px_#00f0ff] overflow-hidden">
                <motion.div
                  className="absolute bottom-0 w-full bg-gradient-to-t from-[#ff1e56]/55 via-[#00f0ff]/25 to-transparent"
                  initial={{ height: '0%' }}
                  animate={{ height: `${count}%` }}
                  transition={{ ease: 'linear', duration: 0.1 }}
                />

                <div className="relative z-10 flex flex-col items-center">
                  <motion.span className="font-comic text-5xl sm:text-7xl text-white chromatic-text tracking-wider">
                    {count}%
                  </motion.span>
                  <motion.span
                    animate={{ opacity: count === 100 ? [1, 0.4, 1] : 1 }}
                    transition={{ repeat: count === 100 ? Infinity : 0, duration: 0.8 }}
                    className="text-[#ffe600] font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] mt-1"
                  >
                    {count === 100 ? 'DIMENSION LOCKED' : 'OPENING RIFT'}
                  </motion.span>
                </div>
              </div>
            </motion.div>

            {/* Comic Title Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
              className="mt-10 sm:mt-14 text-center"
            >
              <h2 className="text-2xl sm:text-4xl font-black tracking-[0.28em] text-white uppercase chromatic-text">
                Arun Roshan
              </h2>
              <p className="mt-3 font-mono text-[10px] sm:text-xs tracking-[0.28em] text-[#00f0ff] uppercase">
                RoshZen.exe • Across the Portfolio-Verse
              </p>
            </motion.div>

            {/* Comic Progress Bar */}
            <div className="w-full max-w-[260px] sm:max-w-xs h-2 bg-[#120d1d] border border-white/25 mt-8 overflow-hidden relative shadow-[3px_3px_0px_#ff1e56]">
              <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#00f0ff] via-[#ff1e56] to-[#ffe600]"
                style={{ width: `${count}%` }}
                initial={{ width: '0%' }}
                animate={{ width: `${count}%` }}
                transition={{ ease: 'linear', duration: 0.1 }}
              />
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="mt-6 px-4 py-1.5 border-2 border-[#00f0ff]/70 bg-[#120d1d] hover:bg-[#ff1e56] hover:border-white font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-[3px_3px_0px_#ff1e56] transition cursor-pointer"
            >
              Skip Portal Jump →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Preloader
