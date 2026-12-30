import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Camera } from 'lucide-react'
import { useScrolled } from '../../lib/hooks.ts'

/** Small persistent booking button on phones/tablets, shown after scrolling. */
export default function MobileBookButton() {
  const { pathname } = useLocation()
  const scrolled = useScrolled(420)
  const show = scrolled && pathname !== '/book'
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-end p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden [[data-locked]_&]:hidden"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.2, 0.9, 0.1, 1] }}
        >
          <Link
            to="/book"
            className="pointer-events-auto inline-flex h-12 items-center gap-2 bg-volt px-5 font-display text-sm font-bold uppercase tracking-[0.16em] text-ink shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)]"
          >
            <Camera aria-hidden className="size-4" /> Book a shoot
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
