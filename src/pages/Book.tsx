import { Link } from 'react-router-dom'
import BookingWizard from '../components/booking/BookingWizard.tsx'
import { Eyebrow, MaskedHeadline, Reveal } from '../components/ui/Reveal.tsx'
import { site } from '../config/site.ts'
import { usePageMeta } from '../lib/hooks.ts'

export default function Book() {
  usePageMeta('Book a Shoot', 'Request GG Visualz sports photography coverage — individual athletes, full games, teams, tournaments, portraits, and organizations.')
  return (
    <div className="container-x grid gap-14 pb-28 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-16 lg:pt-44">
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-32">
          <Eyebrow>Booking</Eyebrow>
          <MaskedHeadline as="h1" immediate accentLast lines={['Book', 'a shoot.']} className="display-italic mt-5 text-[clamp(3.75rem,9vw,7.5rem)]" />
          <Reveal delay={0.2}>
            <p className="mt-6 text-lg leading-relaxed text-paper/75">Tell me about your game. It takes about a minute — no account needed.</p>
            <ul className="mt-8 space-y-4 border-t border-paper/15 pt-6 text-sm text-paper/70">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 bg-volt" />
                This is a request — your date is confirmed only after I reply.
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 bg-volt" />
                Your details go straight to my inbox. Nothing is published or sold.
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 bg-volt" />
                For young athletes, a jersey number and team are all I need.
              </li>
            </ul>
            {site.serviceArea && <p className="mt-6 text-sm text-mute">Serving {site.serviceArea}</p>}
            <p className="mt-6 text-sm text-mute">
              Have a question first?{' '}
              <Link to="/contact" className="text-paper underline underline-offset-4 hover:text-volt">
                Get in touch
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </aside>
      <section aria-label="Booking form" className="lg:col-span-8 lg:border-l lg:border-paper/10 lg:pl-16">
        <BookingWizard />
      </section>
    </div>
  )
}
