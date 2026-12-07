import { motion, useScroll, useSpring } from 'motion/react'

const ScrollIndicator = () => {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[9999] pointer-events-none bg-[#07060d]/50">
      <motion.div
        className="h-full bg-gradient-to-r from-[#00f0ff] via-[#ff1e56] to-[#ffe600]"
        style={{
          scaleX,
          transformOrigin: '0%',
          boxShadow:
            '0 0 12px rgba(var(--sv-secondary-rgb, 0, 240, 255), 0.75), 0 0 22px rgba(var(--portfolio-accent-rgb, 255, 30, 86), 0.55)',
        }}
      />
    </div>
  )
}

export default ScrollIndicator
