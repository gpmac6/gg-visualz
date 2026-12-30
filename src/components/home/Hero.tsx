import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { MapPin } from 'lucide-react'
import { site } from '../../config/site.ts'
import { heroPhotos } from '../../lib/content.ts'
import { resolveImage } from '../../lib/images.ts'
import { useReducedMotionPref } from '../../lib/hooks.ts'
import { ResolvedPhoto } from '../media/Photo.tsx'
import { ButtonLink } from '../ui/Button.tsx'
import { Eyebrow, MaskedHeadline } from '../ui/Reveal.tsx'
import Logo from '../brand/Logo.tsx'

function splitHeadline(text: string) {
  const words = text.split(' ')
  if (words.length <= 1) return [text]
  if (words.length === 2) return words
  return [words[0], words.slice(1).join(' ')]
}

export default function Hero() {
  const reduced = useReducedMotionPref()
  const [i, setI] = useState(0)
  const photos = heroPhotos.map((p) => ({ ...p, img: resolveImage(p.src) })).filter((p) => p.img)
  const { scrollY } = useScroll()
  const parallax = useTransform(scrollY, [0, 800], [0, reduced ? 0 : 140])
  const fade = useTransform(scrollY, [0, 500], [1, reduced ? 1 : 0.25])

  useEffect(() => {
    if (photos.length < 2 || reduced) return
    const t = setInterval(() => setI((n) => (n + 1) % photos.length), 6500)
    return () => clearInterval(t)
  }, [photos.length, reduced])

  return (
    <section aria-label="Introduction" className="relative h-svh min-h-[640px] overflow-hidden bg-ink">
      {/* Background */}
      <motion.div className="absolute inset-0" style={{ y: parallax }}>
        {photos.length > 0 ? (
          <AnimatePresence initial={false}>
            <motion.div
              key={i}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 1.4 }, scale: { duration: 8, ease: 'linear' } }}
            >
              <ResolvedPhoto img={photos[i].img!} alt={photos[i].alt} fit="cover" corner priority={i === 0} reveal={false} className="absolute inset-0 size-full" sizes="100vw" />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_25%,var(--gg-charcoal),var(--gg-black)_65%)]">
            <Logo variant="monogram" className="absolute -right-[8vw] top-1/2 w-[70vw] max-w-[1100px] -translate-y-1/2 opacity-[0.05]" title="" />
            {!reduced &&
              [0, 1, 2].map((n) => (
                <motion.span
                  key={n}
                  aria-hidden
                  className="absolute h-px w-[45vw] origin-left bg-gradient-to-r from-transparent via-volt/70 to-transparent"
                  style={{ top: `${28 + n * 17}%`, rotate: -12 }}
                  initial={{ x: '-50vw', opacity: 0 }}
                  animate={{ x: '120vw', opacity: [0, 1, 0] }}
                  transition={{ duration: 3.2, delay: 0.6 + n * 1.1, repeat: Infinity, repeatDelay: 4.5, ease: [0.6, 0, 0.3, 1] }}
                />
              ))}
          </div>
        )}
      </motion.div>

      {/* Readability: soft gradient only at the bottom-left where the text sits */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink/55 via-transparent to-transparent lg:block" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/60 to-transparent" />

      {/* Content */}
      <motion.div style={{ opacity: fade }} className="container-x relative z-10 flex h-full flex-col justify-end pb-14 sm:pb-16 lg:pb-20">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}>
          <Eyebrow className="text-paper/80">{site.hero.label}</Eyebrow>
        </motion.div>

        <MaskedHeadline
          as="h1"
          immediate
          accentLast
          delay={0.15}
          lines={splitHeadline(site.hero.headline)}
          className="display-italic mt-5 text-[clamp(4.25rem,15.5vw,15.5rem)]"
        />

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end">
          <motion.div className="lg:col-span-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.7 }}>
            <p className="max-w-md text-lg leading-relaxed text-paper/85 sm:text-xl">{site.hero.supporting}</p>
            {site.serviceArea && (
              <p className="mt-4 flex items-center gap-2 text-sm uppercase tracking-[0.16em] text-mute">
                <MapPin aria-hidden className="size-4 text-volt" /> {site.serviceArea}
              </p>
            )}
          </motion.div>
          <motion.div
            className="flex flex-col gap-3 sm:flex-row lg:col-span-7 lg:justify-end lg:pr-14"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.7 }}
          >
            <ButtonLink to="/book">{site.hero.primaryCta}</ButtonLink>
            <ButtonLink to="/portfolio" variant="outline">
              {site.hero.secondaryCta}
            </ButtonLink>
          </motion.div>
        </div>
      </motion.div>

      {/* Secondary slogan — desktop only */}
      <p className="eyebrow absolute right-6 top-1/2 z-10 hidden origin-right -translate-y-1/2 translate-x-1/2 rotate-90 text-[11px] text-paper/45 xl:block">
        {site.brand.secondarySlogan}
      </p>

      {/* Scroll indicator */}
      <div aria-hidden className="absolute bottom-6 right-5 z-10 hidden flex-col items-center gap-3 sm:flex lg:right-12">
        <span className="eyebrow text-[10px] text-paper/60 [writing-mode:vertical-rl]">Scroll</span>
        <span className="relative h-14 w-px overflow-hidden bg-paper/15">
          <span className="scroll-line absolute inset-0 bg-volt" />
        </span>
      </div>
    </section>
  )
}
