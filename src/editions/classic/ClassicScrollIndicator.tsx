import { motion, useScroll, useSpring } from 'motion/react'

const ScrollIndicator = () => {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-0 z-[9999] h-[1.5px]">
      <motion.div
        className="h-full"
        style={{
          scaleX,
          transformOrigin: '0%',
          background: 'var(--portfolio-accent, #d8a878)',
        }}
      />
    </div>
  )
}

export default ScrollIndicator
