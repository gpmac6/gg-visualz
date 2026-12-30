import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { useReducedMotionPref } from '../../lib/hooks.ts'

/**
 * Focal-plane shutter between pages: a curtain with a thin accent edge sweeps
 * across in ~0.55s. It never blocks clicks or delays the page.
 */
export default function ShutterTransition() {
  const { pathname } = useLocation()
  const reduced = useReducedMotionPref()
  const first = useRef(true)
  const [key, setKey] = useState(0)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (!reduced) setKey((k) => k + 1)
  }, [pathname, reduced])

  if (key === 0) return null
  return (
    <motion.div
      key={key}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[95]"
      initial={{ y: '-100%' }}
      animate={{ y: ['-100%', '0%', '0%', '100%'] }}
      transition={{ duration: 0.62, times: [0, 0.42, 0.52, 1], ease: [0.7, 0, 0.2, 1] }}
    >
      <div className="absolute inset-0 bg-coal" />
      <div className="absolute inset-x-0 bottom-0 h-1 bg-volt" />
      <div className="absolute inset-x-0 top-0 h-px bg-paper/20" />
    </motion.div>
  )
}
