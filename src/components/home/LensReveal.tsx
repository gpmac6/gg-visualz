import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { site } from '../../config/site.ts'
import { featured, heroPhotos } from '../../lib/content.ts'
import { resolveImage } from '../../lib/images.ts'
import { useCan3D, useReducedMotionPref } from '../../lib/hooks.ts'
import { ResolvedPhoto } from '../media/Photo.tsx'
import { Eyebrow } from '../ui/Reveal.tsx'

const LensCanvas = lazy(() => import('../three/LensCanvas.tsx'))

/** Static / mobile aperture drawn in SVG — same 9-blade geometry as the 3D iris. */
export function SvgIris({ open, className = '' }: { open: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const N = 9
  const seg = (Math.PI * 2) / N
  const R = 0.12 + open * 0.86
  const rot = open * 0.85
  const verts = Array.from({ length: N }, (_, k) => {
    const a = k * seg - rot
    return [Math.cos(a) * R, Math.sin(a) * R]
  })
  const hole = verts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(4)} ${y.toFixed(4)}`).join('') + 'Z'
  const seams = verts.map(([x, y], i) => {
    const [nx, ny] = verts[(i + 1) % N]
    const dx = nx - x
    const dy = ny - y
    const len = Math.hypot(dx, dy)
    return `M${nx.toFixed(4)} ${ny.toFixed(4)}L${(nx + (dx / len) * 2).toFixed(4)} ${(ny + (dy / len) * 2).toFixed(4)}`
  })
  return (
    <svg viewBox="-1.05 -1.05 2.1 2.1" className={className} aria-hidden>
      <defs>
        <clipPath id={`disc-${uid}`}>
          <circle r="1" />
        </clipPath>
        <radialGradient id={`sheen-${uid}`} cx="30%" cy="20%" r="90%">
          <stop offset="0" stopColor="#2e2e2e" />
          <stop offset="1" stopColor="#0c0c0c" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#disc-${uid})`}>
        <path d={`M-1.2 -1.2H1.2V1.2H-1.2Z${hole}`} fillRule="evenodd" fill={`url(#sheen-${uid})`} />
        {seams.map((d, i) => (
          <path key={i} d={d} stroke="#4a4a4a" strokeWidth="0.008" />
        ))}
      </g>
      <circle r="1" fill="none" stroke="var(--gg-accent)" strokeWidth="0.012" />
      <circle r="1.03" fill="none" stroke="#2a2a2a" strokeWidth="0.02" />
    </svg>
  )
}

function RevealPhoto({ clip }: { clip: MotionValue<string> }) {
  const src = featured[0]?.src || heroPhotos[0]?.src
  const img = resolveImage(src)
  return (
    <motion.div className="absolute inset-0 z-10" style={{ clipPath: clip }}>
      {img ? (
        <ResolvedPhoto img={img} alt={featured[0]?.alt || heroPhotos[0]?.alt || ''} fit="cover" corner reveal={false} className="absolute inset-0 size-full" />
      ) : (
        <div className="absolute inset-0 bg-coal" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
    </motion.div>
  )
}

export default function LensReveal() {
  const can3D = useCan3D()
  const reduced = useReducedMotionPref()
  const ref = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const [active, setActive] = useState(false)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [open, setOpen] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting)
        if (e.isIntersecting) setNear(true)
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!can3D) setOpen(Math.min(1, Math.max(0, (v - 0.08) / 0.55)))
  })

  const introOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const introY = useTransform(scrollYProgress, [0, 0.3], [0, -60])
  const radius = useTransform(scrollYProgress, can3D ? [0.62, 0.92] : [0.5, 0.88], ['0%', '80%'])
  const clip = useTransform(radius, (r) => `circle(${r} at 50% 50%)`)
  const outroOpacity = useTransform(scrollYProgress, [0.84, 0.95], [0, 1])
  const outroY = useTransform(scrollYProgress, [0.84, 0.95], [40, 0])

  if (reduced) {
    return (
      <section aria-label="Through the lens" className="container-x flex items-center gap-10 py-24">
        <SvgIris open={0.55} className="size-40 shrink-0 sm:size-56" />
        <p className="display-italic text-[clamp(2.5rem,6vw,5rem)]">{site.brand.secondarySlogan}</p>
      </section>
    )
  }

  return (
    <section ref={ref} aria-label="Through the lens" className={`relative ${can3D ? 'h-[340vh]' : 'h-[220vh]'}`}>
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        {/* Lens layer */}
        <div className="absolute inset-0">
          {can3D ? (
            near && (
              <Suspense fallback={null}>
                <LensCanvas progress={scrollYProgress} active={active} />
              </Suspense>
            )
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <SvgIris open={open} className="w-[min(82vw,70svh)]" />
            </div>
          )}
        </div>

        {/* Intro copy */}
        <motion.div style={{ opacity: introOpacity, y: introY }} className="container-x pointer-events-none absolute inset-x-0 top-0 z-20 flex h-full flex-col justify-end pb-16 lg:justify-center lg:pb-0">
          <div className="max-w-xl">
            <Eyebrow>The lens</Eyebrow>
            <p className="display-italic mt-5 text-[clamp(3rem,7vw,7rem)]">
              Every frame
              <br />
              starts here<span className="text-volt">.</span>
            </p>
            <p className="mt-5 max-w-sm text-paper/70">Keep scrolling — the aperture opens.</p>
          </div>
        </motion.div>

        <RevealPhoto clip={clip} />

        {/* Outro copy over the revealed photo */}
        <motion.div style={{ opacity: outroOpacity, y: outroY }} className="container-x pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-16">
          <p className="display-italic max-w-4xl text-[clamp(2.5rem,6.5vw,6.5rem)]">{site.brand.secondarySlogan}</p>
        </motion.div>
      </div>
    </section>
  )
}
