import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Search } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.tsx'
import { ResolvedPhoto } from '../components/media/Photo.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { activeSports, collections, sportLabel } from '../lib/content.ts'
import { resolveImage } from '../lib/images.ts'
import { usePageMeta } from '../lib/hooks.ts'
import type { Collection } from '../lib/types.ts'

export const formatDate = (d?: string) => {
  if (!d) return ''
  const [y, m, day] = d.split('-').map(Number)
  if (!y || !m) return d
  return new Date(y, m - 1, day || 1).toLocaleDateString('en-US', { month: 'short', day: day ? 'numeric' : undefined, year: 'numeric' })
}

const typeLabel: Record<string, string> = {
  game: 'Game',
  team: 'Team',
  tournament: 'Tournament',
  portraits: 'Portraits',
  event: 'Event',
  project: 'Project',
}

function CollectionCard({ c, index }: { c: Collection; index: number }) {
  const img = resolveImage(c.cover)
  if (!img) return null
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3), ease: [0.2, 0.9, 0.1, 1] }}
      className="mb-6 break-inside-avoid sm:mb-8"
    >
      <Link to={`/portfolio/${c.id}`} className="group block">
        <div className="relative overflow-hidden">
          <ResolvedPhoto
            img={img}
            alt={`${c.title} — cover photo`}
            reveal={false}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            imgClassName="transition-transform duration-[1.2s] ease-snap group-hover:scale-[1.04]"
          />
          {c.featured && <span className="eyebrow absolute left-3 top-3 bg-volt px-2 py-1.5 text-[10px] text-ink">Featured</span>}
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-[11px] text-mute">
              {[sportLabel(c.sport), c.type && typeLabel[c.type], formatDate(c.date)].filter(Boolean).join(' · ')}
            </p>
            <h2 className="display mt-2 text-3xl transition-colors group-hover:text-volt sm:text-4xl">{c.title}</h2>
            {c.teams && c.teams.length > 0 && <p className="mt-1 text-sm text-paper/60">{c.teams.join(' vs. ')}</p>}
          </div>
          <span className="mt-1 grid size-10 shrink-0 place-items-center border border-paper/20 transition-colors group-hover:border-volt group-hover:bg-volt group-hover:text-ink">
            <ArrowUpRight aria-hidden className="size-4" />
          </span>
        </div>
      </Link>
    </motion.li>
  )
}

export default function Portfolio() {
  usePageMeta('Portfolio', 'Browse GG Visualz sports photography by sport, game, team, and tournament.')
  const [params, setParams] = useSearchParams()
  const sport = params.get('sport') ?? 'all'
  const q = params.get('q') ?? ''

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return collections.filter((c) => {
      if (sport !== 'all' && c.sport !== sport) return false
      if (!needle) return true
      return [c.title, c.event, c.venue, ...(c.teams ?? []), sportLabel(c.sport), c.date].filter(Boolean).join(' ').toLowerCase().includes(needle)
    })
  }, [sport, q])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <PageHeader eyebrow="Portfolio" lines={['The work.']} intro="Games, teams, tournaments, and athletes — organized by sport." />

      {collections.length === 0 ? (
        <section className="container-x pb-32">
          <div className="border border-paper/15 p-8 sm:p-14">
            <p className="display-italic text-[clamp(2.5rem,6vw,5rem)]">
              New work is on the way<span className="text-volt">.</span>
            </p>
            <p className="mt-4 max-w-lg text-paper/70">The portfolio is being curated right now. In the meantime, you can still book coverage for your next game.</p>
            <div className="mt-8">
              <ButtonLink to="/book">Book a shoot</ButtonLink>
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="Collections" className="container-x pb-32">
          <div className="sticky top-16 z-30 -mx-5 mb-10 border-b border-paper/10 bg-ink/90 px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 lg:top-20 lg:-mx-12 lg:px-12">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div role="group" aria-label="Filter by sport" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                {[{ id: 'all', label: 'All Sports' }, ...activeSports].map((s) => {
                  const on = sport === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => update('sport', s.id)}
                      className={`relative shrink-0 px-4 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.14em] transition-colors ${
                        on ? 'text-ink' : 'text-paper/70 hover:text-paper'
                      }`}
                    >
                      {on && <motion.span layoutId="sport-pill" className="absolute inset-0 bg-volt" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                      <span className="relative">{s.label}</span>
                    </button>
                  )
                })}
              </div>
              <label className="relative flex items-center lg:w-72">
                <span className="sr-only">Search collections</span>
                <Search aria-hidden className="pointer-events-none absolute left-0 size-4 text-mute" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => update('q', e.target.value)}
                  placeholder="Search teams, events, venues"
                  className="field py-2 pl-7 text-sm"
                />
              </label>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {list.length} collection{list.length === 1 ? '' : 's'} shown
          </p>

          {list.length === 0 ? (
            <p className="py-20 text-center text-paper/60">No collections match that search.</p>
          ) : (
            <motion.ul layout className="columns-1 gap-6 sm:columns-2 sm:gap-8 lg:columns-3">
              <AnimatePresence mode="popLayout">
                {list.map((c, i) => (
                  <CollectionCard key={c.id} c={c} index={i} />
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </section>
      )}
    </>
  )
}
