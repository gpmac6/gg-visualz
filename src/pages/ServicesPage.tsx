import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.tsx'
import Photo from '../components/media/Photo.tsx'
import { Reveal } from '../components/ui/Reveal.tsx'
import { BookingBand, FaqSection } from '../components/home/Sections.tsx'
import { services } from '../lib/content.ts'
import { hasImage } from '../lib/images.ts'
import { usePageMeta } from '../lib/hooks.ts'

export default function ServicesPage() {
  usePageMeta('Services', 'Individual athlete, full game, team, tournament, portrait, and organization sports photography coverage from GG Visualz.')
  return (
    <>
      <PageHeader eyebrow="Services" lines={['Your game.', 'My lens.']} intro="Pick the coverage that fits. Every option can be tailored — tell me what you need in the booking form." />

      <section aria-label="Services" className="container-x pb-24">
        <ul>
          {services.map((s, i) => {
            const withPhoto = hasImage(s.photo)
            const details = [
              s.startingPrice && ['Starting price', s.startingPrice],
              s.duration && ['Coverage', s.duration],
            ].filter(Boolean) as [string, string][]
            return (
              <li key={s.id} id={s.id} className="scroll-mt-28 border-t border-paper/15 py-14 sm:py-20">
                <Reveal className={`grid gap-10 lg:grid-cols-12 lg:items-center ${withPhoto && i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                  {withPhoto && (
                    <div className="lg:col-span-5">
                      <Photo src={s.photo!} alt={`${s.title} example`} sizes="(min-width: 1024px) 40vw, 100vw" />
                    </div>
                  )}
                  <div className={withPhoto ? 'lg:col-span-7' : 'lg:col-span-10'}>
                    <span className="font-display text-sm font-semibold tracking-[0.2em] text-volt">{String(i + 1).padStart(2, '0')}</span>
                    <h2 className="display mt-3 text-[clamp(2.5rem,6vw,5rem)]">{s.title}</h2>
                    <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/75">{s.description}</p>
                    {details.length > 0 && (
                      <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
                        {details.map(([k, v]) => (
                          <div key={k}>
                            <dt className="eyebrow text-[11px] text-mute">{k}</dt>
                            <dd className="mt-1.5 font-display text-2xl font-semibold uppercase">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {s.deliverables && s.deliverables.length > 0 && (
                      <ul className="mt-6 space-y-2">
                        {s.deliverables.map((d) => (
                          <li key={d} className="flex items-center gap-3 text-paper/80">
                            <span aria-hidden className="size-1.5 bg-volt" /> {d}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      to={`/book?service=${s.id}`}
                      className="group mt-10 inline-flex h-12 items-center gap-3 bg-volt px-6 font-display text-[0.95rem] font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper"
                    >
                      Book {s.title.replace(/ Coverage$/, '')}
                      <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ul>
        <p className="border-t border-paper/15 pt-8 text-sm text-mute">
          Pricing, coverage, and delivery are confirmed with you personally before any booking is final. Submitting a request does not reserve a date.
        </p>
      </section>

      <BookingBand />
      <FaqSection />
    </>
  )
}
