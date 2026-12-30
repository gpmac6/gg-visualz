import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { site } from '../../config/site.ts'
import { about } from '../../config/about.ts'
import { faq, featured, portrait, services, socials } from '../../lib/content.ts'
import { resolveImage } from '../../lib/images.ts'
import { EditorialRows } from '../media/Galleries.tsx'
import Photo, { ResolvedPhoto } from '../media/Photo.tsx'
import { ButtonLink } from '../ui/Button.tsx'
import { Accented, Eyebrow, MaskedHeadline, Reveal } from '../ui/Reveal.tsx'

export function FeaturedWork() {
  if (!featured.length) return null
  return (
    <section aria-labelledby="featured-title" className="relative py-24 sm:py-32">
      <div className="container-x">
        <div className="mb-12 flex flex-col gap-6 sm:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Featured work</Eyebrow>
            <MaskedHeadline id="featured-title" lines={['Through', 'my lens.']} accentLast className="display-italic mt-5 text-[clamp(3.5rem,10vw,9.5rem)]" />
          </div>
          <Reveal className="max-w-sm lg:pb-4">
            <p className="text-paper/70">A selection of moments — the action, the emotion, and the story of the game.</p>
          </Reveal>
        </div>
        <EditorialRows photos={featured} />
        <div className="mt-14 flex justify-center sm:mt-20">
          <ButtonLink to="/portfolio">View full portfolio</ButtonLink>
        </div>
      </div>
    </section>
  )
}

export function AboutIntro() {
  return (
    <section aria-labelledby="about-intro-title" className="relative overflow-hidden bg-coal/40 py-24 sm:py-32">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {portrait && (
          <div className="relative lg:col-span-5">
            <Photo src={portrait} alt={site.photographer.portraitAlt} sizes="(min-width: 1024px) 40vw, 100vw" className="w-full" />
            <span aria-hidden className="absolute -bottom-3 -left-3 h-24 w-24 border-b-4 border-l-4 border-volt" />
          </div>
        )}
        <div className={portrait ? 'lg:col-span-7' : 'lg:col-span-10'}>
          <Eyebrow>The photographer</Eyebrow>
          <h2 id="about-intro-title" className="display-italic mt-5 text-[clamp(3rem,7.5vw,7rem)]">
            <Accented text={about.heading} />
          </h2>
          {site.photographer.name && (
            <p className="mt-6 font-display text-2xl font-semibold uppercase tracking-[0.12em] text-volt">Hi, I'm {site.photographer.name}.</p>
          )}
          <Reveal>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/80 sm:text-xl">{about.intro}</p>
          </Reveal>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/about" variant="outline">
              More about me
            </ButtonLink>
            <ButtonLink to="/book" variant="ghost">
              Work with me
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ServicesList({ withHeading = true }: { withHeading?: boolean }) {
  const [hover, setHover] = useState<string | null>(null)
  const hovered = services.find((s) => s.id === hover)
  const hoverImg = resolveImage(hovered?.photo)
  return (
    <section aria-labelledby={withHeading ? 'services-title' : undefined} aria-label={withHeading ? undefined : 'Services'} className="relative py-24 sm:py-32">
      <div className="container-x">
        {withHeading && (
          <div className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>Services</Eyebrow>
              <h2 id="services-title" className="display-italic mt-5 text-[clamp(3.5rem,10vw,9.5rem)]">
                Your game<span className="text-volt">.</span>
                <br />
                My lens<span className="text-volt">.</span>
              </h2>
            </div>
            <Link to="/services" className="eyebrow inline-flex items-center gap-2 text-paper/80 hover:text-volt lg:pb-4">
              All services &amp; details <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
        )}
        <div className="relative grid lg:grid-cols-12">
          <ul className="border-t border-paper/15 lg:col-span-8" onMouseLeave={() => setHover(null)}>
            {services.map((s, i) => (
              <li key={s.id} className="border-b border-paper/15">
                <Link
                  to={`/book?service=${s.id}`}
                  onMouseEnter={() => setHover(s.id)}
                  onFocus={() => setHover(s.id)}
                  className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-6 sm:grid-cols-[4rem_1fr_auto] sm:py-8"
                >
                  <span className="font-display text-sm font-semibold tracking-[0.2em] text-mute group-hover:text-volt">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="display block text-[clamp(1.75rem,4vw,3.25rem)] transition-transform duration-500 ease-snap group-hover:translate-x-2">{s.title}</span>
                    <span className="mt-1 block text-paper/60">{s.short}</span>
                    {(s.startingPrice || s.duration) && (
                      <span className="mt-2 block text-sm text-volt">{[s.startingPrice, s.duration].filter(Boolean).join(' · ')}</span>
                    )}
                  </span>
                  <span className="grid size-11 place-items-center border border-paper/20 transition-colors duration-300 group-hover:border-volt group-hover:bg-volt group-hover:text-ink">
                    <ArrowUpRight aria-hidden className="size-5" />
                    <span className="sr-only">Book {s.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div aria-hidden className="pointer-events-none sticky top-28 hidden h-fit pl-12 lg:col-span-4 lg:block">
            <AnimatePresence mode="wait">
              {hoverImg && (
                <motion.div key={hover} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                  <ResolvedPhoto img={hoverImg} alt="" reveal={false} sizes="30vw" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

export function BookingBand() {
  return (
    <section aria-labelledby="book-band-title" className="relative overflow-hidden bg-volt py-20 text-ink sm:py-28">
      <div className="container-x flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-3 text-ink/70">
            <span aria-hidden className="inline-block size-2.5 bg-ink" /> Booking
          </p>
          <h2 id="book-band-title" className="display-italic mt-5 text-[clamp(3.25rem,9vw,8.5rem)]">
            Got a game
            <br />
            coming up?
          </h2>
          <p className="mt-6 max-w-lg text-lg text-ink/75">Send a request in about a minute. I'll reply personally to confirm availability and the details.</p>
        </div>
        <Link
          to="/book"
          className="group inline-flex h-16 items-center justify-center gap-3 bg-ink px-8 font-display text-lg font-bold uppercase tracking-[0.16em] text-paper transition-colors hover:bg-coal"
        >
          Book a shoot <ArrowUpRight aria-hidden className="size-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  )
}

export function FaqSection({ className = '' }: { className?: string }) {
  if (!faq.length) return null
  return (
    <section aria-labelledby="faq-title" className={`py-24 sm:py-32 ${className}`}>
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow>FAQ</Eyebrow>
          <h2 id="faq-title" className="display-italic mt-5 text-[clamp(3rem,6vw,5.5rem)]">
            Questions<span className="text-volt">.</span>
          </h2>
        </div>
        <div className="lg:col-span-8">
          {faq.map((f) => (
            <details key={f.question} className="group border-b border-paper/15 py-2 first:border-t">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-lg font-medium sm:text-xl [&::-webkit-details-marker]:hidden">
                {f.question}
                <Plus aria-hidden className="size-6 shrink-0 text-volt transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-paper/70">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FollowSection() {
  if (!socials.length) return null
  return (
    <section aria-labelledby="follow-title" className="border-t border-paper/10 py-24 sm:py-32">
      <div className="container-x">
        <Eyebrow>Social</Eyebrow>
        <h2 id="follow-title" className="display-italic mt-5 text-[clamp(3rem,8vw,7.5rem)]">
          Follow GG Visualz<span className="text-volt">.</span>
        </h2>
        <ul className="mt-12 grid gap-px bg-paper/10 sm:grid-cols-2 lg:grid-cols-3">
          {socials.map((s) => (
            <li key={s.key} className="bg-ink">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between p-6 sm:p-8">
                <span className="display text-3xl sm:text-4xl">{s.label}</span>
                <ArrowUpRight aria-hidden className="size-7 text-volt transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        {site.socialHandle && <p className="mt-6 text-paper/60">{site.socialHandle}</p>}
      </div>
    </section>
  )
}
