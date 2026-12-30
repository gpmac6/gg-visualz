import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useTransform, useScroll, type MotionValue } from 'motion/react'
import { site } from '../../config/site.ts'
import { featured, heroPhotos } from '../../lib/content.ts'
import { asset, resolveImage } from '../../lib/images.ts'
import { useMediaQuery, useReducedMotionPref } from '../../lib/hooks.ts'
import { ResolvedPhoto } from '../media/Photo.tsx'
import { Eyebrow } from '../ui/Reveal.tsx'

/*
 * "Through the lens": a real camera lens sits in the frame while a focus ring turns.
 * Keep scrolling and the camera flies into the glass, which opens onto the first featured photo.
 *
 * Scroll timeline (0–1 across the section):
 *   0.00–0.34  lens settles in, focus ring turns, intro copy fades out
 *   0.36–0.86  fly-in: the lens scales up around its glass; the photo opens out of the glass
 *   0.86–0.95  closing line over the photo
 */

const FLY = [0.36, 0.86] as const
const MAX_SCALE = 24
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const flyT = (p: number) => clamp01((p - FLY[0]) / (FLY[1] - FLY[0]))
/** Exponential zoom feels like constant forward speed. */
const scaleAt = (p: number) => Math.pow(MAX_SCALE, smooth(flyT(p)))

const lensSrc = asset(site.lens.src)
const lensSrcSet = site.lens.srcSet
  .split(',')
  .map((part) => {
    const [path, w] = part.trim().split(/\s+/)
    return `${asset(path)} ${w}`
  })
  .join(', ')

function LensImage({ className = '' }: { className?: string }) {
  return (
    <img
      src={lensSrc}
      srcSet={lensSrcSet}
      sizes="(min-width: 1024px) 46vw, 86vw"
      alt=""
      width={948}
      height={948}
      decoding="async"
      draggable={false}
      className={`block size-full select-none ${className}`}
    />
  )
}

/** Focus-distance scale drawn around the lens: ticks turn with scroll while a lime arc fills. */
function FocusRing({ rotate, focus, opacity }: { rotate: MotionValue<number>; focus: MotionValue<number>; opacity: MotionValue<number> }) {
  const ticks = Array.from({ length: 90 }, (_, i) => i)
  return (
    <motion.svg viewBox="-1 -1 2 2" aria-hidden style={{ opacity }} className="pointer-events-none absolute -inset-[9%] size-[118%] overflow-visible">
      <motion.g style={{ rotate }}>
        {ticks.map((i) => {
          const a = (i / ticks.length) * Math.PI * 2
          const long = i % 9 === 0
          const r0 = long ? 0.905 : 0.93
          return (
            <line
              key={i}
              x1={Math.cos(a) * r0}
              y1={Math.sin(a) * r0}
              x2={Math.cos(a) * 0.965}
              y2={Math.sin(a) * 0.965}
              stroke={long ? 'var(--gg-white)' : 'var(--gg-muted)'}
              strokeOpacity={long ? 0.7 : 0.35}
              strokeWidth={long ? 0.006 : 0.004}
            />
          )
        })}
      </motion.g>
      <circle r="0.985" fill="none" stroke="var(--gg-muted)" strokeOpacity="0.18" strokeWidth="0.004" />
      <motion.circle
        r="0.985"
        fill="none"
        stroke="var(--gg-accent)"
        strokeWidth="0.008"
        strokeLinecap="round"
        pathLength={1}
        transform="rotate(-90)"
        style={{ pathLength: focus }}
      />
    </motion.svg>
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
        <div className="grain absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,var(--gg-charcoal),var(--gg-black)_72%)]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
    </motion.div>
  )
}

export default function LensReveal() {
  const reduced = useReducedMotionPref()
  const desktop = useMediaQuery('(min-width: 1024px)')
  const ref = useRef<HTMLElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const lensPx = useMotionValue(400)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  useEffect(() => {
    const el = lensRef.current
    if (!el) return
    const ro = new ResizeObserver(() => lensPx.set(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [lensPx, reduced])

  // Settle: lens drifts from beside the copy to dead center, focus ring turns.
  const settleX = useTransform(scrollYProgress, [0.12, 0.34], desktop ? ['21vw', '0vw'] : ['0vw', '0vw'])
  const settleY = useTransform(scrollYProgress, [0.12, 0.34], desktop ? ['0svh', '0svh'] : ['-9svh', '0svh'])
  const scale = useTransform(scrollYProgress, (p) => (p < FLY[0] ? 0.94 + 0.06 * smooth(clamp01(p / 0.34)) : scaleAt(p)))
  const lensOpacity = useTransform(scrollYProgress, [0.8, 0.86], [1, 0])
  const ringRotate = useTransform(scrollYProgress, [0, 0.36], [0, -120])
  const ringFocus = useTransform(scrollYProgress, [0.02, 0.32], [0, 1])
  const ringOpacity = useTransform(scrollYProgress, [0.3, 0.4], [1, 0])
  const glowOpacity = useTransform(scrollYProgress, [0, 0.3, 0.5], [0.6, 1, 0])

  // The photo opens out of the pupil, then tracks the edge of the glass as it fills the screen.
  const clip = useTransform([scrollYProgress, lensPx] as MotionValue<number>[], ([p, px]: number[]) => {
    const t = flyT(p)
    if (t <= 0) return 'circle(0px at 50% 50%)'
    const open = smooth(clamp01(t / 0.28))
    const r = site.lens.glassRadius * px * scaleAt(p) * open
    return `circle(${r.toFixed(1)}px at 50% 50%)`
  })

  const introOpacity = useTransform(scrollYProgress, [0, 0.26], [1, 0])
  const introY = useTransform(scrollYProgress, [0, 0.26], [0, -60])
  const outroOpacity = useTransform(scrollYProgress, [0.86, 0.95], [0, 1])
  const outroY = useTransform(scrollYProgress, [0.86, 0.95], [40, 0])

  if (reduced) {
    return (
      <section aria-label="Through the lens" className="container-x flex items-center gap-8 py-24 sm:gap-12">
        <div className="size-36 shrink-0 sm:size-56">
          <LensImage />
        </div>
        <p className="display-italic text-[clamp(2.25rem,6vw,5rem)]">{site.brand.secondarySlogan}</p>
      </section>
    )
  }

  return (
    <section ref={ref} aria-label="Through the lens" className="relative h-[240vh] lg:h-[300vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink [--lens:min(86vw,48svh)] lg:[--lens:min(46vw,62svh)]">
        {/* Lens */}
        <motion.div
          ref={lensRef}
          className="absolute size-[var(--lens)] will-change-transform"
          style={{
            left: 'calc(50% - var(--lens) / 2)',
            top: 'calc(50% - var(--lens) / 2)',
            x: settleX,
            y: settleY,
            scale,
            opacity: lensOpacity,
          }}
        >
          <motion.div
            aria-hidden
            style={{ opacity: glowOpacity }}
            className="absolute inset-[4%] rounded-full shadow-[0_0_160px_40px_color-mix(in_srgb,var(--gg-accent)_12%,transparent)]"
          />
          <motion.div aria-hidden style={{ opacity: glowOpacity }} className="absolute inset-x-[12%] -bottom-[9%] h-[12%] rounded-[50%] bg-black/80 blur-2xl" />
          <FocusRing rotate={ringRotate} focus={ringFocus} opacity={ringOpacity} />
          <LensImage className="relative" />
        </motion.div>

        {/* Intro copy */}
        <motion.div style={{ opacity: introOpacity, y: introY }} className="container-x pointer-events-none absolute inset-x-0 top-0 z-20 flex h-full flex-col justify-end pb-14 lg:justify-center lg:pb-0">
          <div className="max-w-md">
            <Eyebrow>The lens</Eyebrow>
            <p className="display-italic mt-5 text-[clamp(3rem,6.5vw,6.5rem)]">
              Every frame
              <br />
              starts here<span className="text-volt">.</span>
            </p>
            <p className="mt-5 max-w-sm text-paper/70">Keep scrolling to step through the lens.</p>
          </div>
        </motion.div>

        <RevealPhoto clip={clip} />

        {/* Closing line over the revealed photo */}
        <motion.div style={{ opacity: outroOpacity, y: outroY }} className="container-x pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-16">
          <p className="display-italic max-w-4xl text-[clamp(2.5rem,6.5vw,6.5rem)]">{site.brand.secondarySlogan}</p>
        </motion.div>
      </div>
    </section>
  )
}
