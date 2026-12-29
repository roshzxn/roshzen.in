import { useEffect, useRef } from 'react'

function MouseSpotlight() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleMove = (e: MouseEvent) => {
      el.style.setProperty('--spot-x', `${e.clientX}px`)
      el.style.setProperty('--spot-y', `${e.clientY}px`)
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[1] opacity-40 transition-opacity duration-300"
      style={{
        background:
          'radial-gradient(640px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(var(--portfolio-accent-glow-rgb, 194, 138, 82), 0.065), transparent 46%)',
      }}
      aria-hidden="true"
    />
  )
}

export default MouseSpotlight
