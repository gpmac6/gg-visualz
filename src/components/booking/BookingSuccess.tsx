import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { SvgIris } from '../home/LensReveal.tsx'
import { ButtonLink } from '../ui/Button.tsx'
import Logo from '../brand/Logo.tsx'
import { useReducedMotionPref } from '../../lib/hooks.ts'

/** Shutter "click": the aperture snaps closed and open, then a check appears. */
function Shutter() {
  const reduced = useReducedMotionPref()
  const [open, setOpen] = useState(reduced ? 1 : 0.9)
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const start = performance.now()
    const tick = (t: number) => {
      const e = (t - start) / 700
      // close quickly, reopen smoothly
      const v = e < 0.35 ? 0.9 - (e / 0.35) * 0.9 : Math.min(1, ((e - 0.35) / 0.65) ** 0.6)
      setOpen(v)
      if (e < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced])
  return (
    <div className="relative size-28">
      <SvgIris open={open} className="absolute inset-0 size-full" />
      <motion.span
        className="absolute inset-0 grid place-items-center"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: reduced ? 0 : 0.7, type: 'spring', stiffness: 400, damping: 22 }}
      >
        <span className="grid size-14 place-items-center bg-volt text-ink">
          <Check className="size-8" strokeWidth={3} />
        </span>
      </motion.span>
    </div>
  )
}

export default function BookingSuccess({ rows }: { rows: [string, string][] }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div className="py-4" role="status" aria-live="polite">
      <div className="flex items-center gap-6">
        <Shutter />
        <Logo className="h-5 w-auto opacity-80" />
      </div>
      <h2 ref={ref} tabIndex={-1} className="display-italic mt-10 text-[clamp(2.75rem,6vw,4.75rem)] outline-none">
        Request received<span className="text-volt">.</span>
      </h2>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/80">
        You're one step closer to capturing the game. Your GG Visualz booking request has been received. I'll be in touch to confirm availability and discuss the details.
      </p>
      <p className="mt-4 inline-block border border-volt/40 px-3 py-2 text-sm text-paper/80">
        <span className="eyebrow mr-2 text-[10px] text-volt">Status</span> Pending confirmation — your date is not reserved until I confirm with you.
      </p>
      <details className="group mt-10 border-y border-paper/15">
        <summary className="eyebrow flex min-h-12 cursor-pointer list-none items-center justify-between text-[11px] text-paper/70 [&::-webkit-details-marker]:hidden">
          Your request summary <span className="text-volt transition-transform group-open:rotate-45">+</span>
        </summary>
        <dl className="divide-y divide-paper/10 pb-4">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="eyebrow pt-1 text-[10px] text-mute">{k}</dt>
              <dd className="whitespace-pre-line break-words text-sm text-paper/85">{v}</dd>
            </div>
          ))}
        </dl>
      </details>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink to="/portfolio">Keep exploring the portfolio</ButtonLink>
        <ButtonLink to="/" variant="outline">
          Back home
        </ButtonLink>
      </div>
    </div>
  )
}
