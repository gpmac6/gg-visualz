import { MapPin } from 'lucide-react'
import Photo from '../components/media/Photo.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { Accented, Eyebrow, MaskedHeadline, Reveal } from '../components/ui/Reveal.tsx'
import { FollowSection } from '../components/home/Sections.tsx'
import { site } from '../config/site.ts'
import { about, equipment, showEquipment } from '../config/about.ts'
import { portrait, sidelinePhotos } from '../lib/content.ts'
import { usePageMeta } from '../lib/hooks.ts'

function Block({ title, paragraphs, index }: { title: string; paragraphs: string[]; index: number }) {
  if (!paragraphs.length) return null
  return (
    <Reveal className="grid gap-6 border-t border-paper/15 py-12 lg:grid-cols-12">
      <h2 className="flex items-baseline gap-4 lg:col-span-4">
        <span className="font-display text-sm font-semibold tracking-[0.2em] text-volt">0{index}</span>
        <span className="display text-4xl sm:text-5xl">{title}</span>
      </h2>
      <div className="space-y-5 text-lg leading-relaxed text-paper/80 lg:col-span-8">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </Reveal>
  )
}

export default function About() {
  usePageMeta('About Me', `Meet the photographer behind GG Visualz. ${about.intro}`)
  const blocks = [
    { title: 'My story', paragraphs: about.background },
    { title: 'Why sports', paragraphs: about.passion },
    { title: 'My approach', paragraphs: about.approach },
  ].filter((b) => b.paragraphs.length)

  return (
    <>
      <header className="container-x grid gap-12 pb-20 pt-32 sm:pt-40 lg:grid-cols-12 lg:items-end lg:pt-48">
        <div className={portrait ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <Eyebrow>About me</Eyebrow>
          <MaskedHeadline as="h1" immediate accentLast lines={['The face', 'behind', 'GG Visualz.']} className="display-italic mt-5 text-[clamp(3.75rem,10.5vw,10rem)]" />
          {site.photographer.name && <p className="mt-8 font-display text-3xl font-semibold uppercase tracking-[0.1em] text-volt">Hi, I'm {site.photographer.name}.</p>}
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-paper/85">{about.intro}</p>
          </Reveal>
          {site.serviceArea && (
            <p className="mt-6 flex items-center gap-2 text-sm uppercase tracking-[0.16em] text-mute">
              <MapPin aria-hidden className="size-4 text-volt" /> Based in / serving {site.serviceArea}
            </p>
          )}
        </div>
        {portrait && (
          <div className="relative lg:col-span-5">
            <Photo src={portrait} alt={site.photographer.portraitAlt} priority sizes="(min-width: 1024px) 40vw, 100vw" />
            <span aria-hidden className="absolute -right-3 -top-3 h-24 w-24 border-r-4 border-t-4 border-volt" />
          </div>
        )}
      </header>

      {about.quote && (
        <section aria-label="Quote" className="overflow-hidden border-y border-paper/10 py-10">
          <p className="display-italic whitespace-nowrap text-[clamp(3rem,9vw,8rem)] text-paper/10">
            {Array.from({ length: 4 }, () => about.quote).join('  ·  ')}
          </p>
        </section>
      )}

      {blocks.length > 0 && (
        <section aria-label="My story" className="container-x py-16">
          {blocks.map((b, i) => (
            <Block key={b.title} title={b.title} paragraphs={b.paragraphs} index={i + 1} />
          ))}
        </section>
      )}

      {sidelinePhotos.length > 0 && (
        <section aria-labelledby="bts-title" className="py-20">
          <div className="container-x">
            <Eyebrow>Behind the scenes</Eyebrow>
            <h2 id="bts-title" className="display-italic mt-5 text-[clamp(3rem,7vw,6.5rem)]">
              On the sideline<span className="text-volt">.</span>
            </h2>
            <div className="mt-12 grid gap-4 sm:grid-cols-6">
              {sidelinePhotos.map((p, i) => (
                <div key={p.src + i} className={i % 3 === 0 ? 'sm:col-span-4' : i % 3 === 1 ? 'sm:col-span-2 sm:mt-24' : 'sm:col-span-3 sm:col-start-3'}>
                  <Photo src={p.src} alt={p.alt} sizes="(min-width: 640px) 60vw, 100vw" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {about.expectations.length > 0 && (
        <section aria-labelledby="expect-title" className="bg-coal/40 py-24">
          <div className="container-x">
            <Eyebrow>Working together</Eyebrow>
            <h2 id="expect-title" className="display-italic mt-5 text-[clamp(3rem,7vw,6.5rem)]">
              What to expect<span className="text-volt">.</span>
            </h2>
            <ol className="mt-14 grid gap-px bg-paper/10 sm:grid-cols-2 lg:grid-cols-4">
              {about.expectations.map((e, i) => (
                <li key={e.title} className="bg-ink p-8">
                  <span className="display text-6xl text-volt">0{i + 1}</span>
                  <h3 className="display mt-6 text-3xl">{e.title}</h3>
                  <p className="mt-3 leading-relaxed text-paper/70">{e.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {showEquipment && equipment.length > 0 && (
        <section aria-labelledby="gear-title" className="container-x py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Eyebrow>The kit</Eyebrow>
              <h2 id="gear-title" className="display-italic mt-5 text-[clamp(2.75rem,5vw,4.5rem)]">
                In my bag<span className="text-volt">.</span>
              </h2>
            </div>
            <div className="lg:col-span-8">
              <ul className="border-t border-paper/15">
                {equipment.map((g) => (
                  <li key={g.name} className="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-b border-paper/15 py-5 sm:grid-cols-[9rem_1fr]">
                    <span className="eyebrow text-[11px] text-mute">{g.category}</span>
                    <span>
                      <span className="font-display text-2xl font-semibold uppercase tracking-wide sm:text-3xl">{g.name}</span>
                      {g.note && <span className="mt-1 block text-paper/60">{g.note}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-mute">
                Product names are trademarks of their respective owners and are used for identification only. GG Visualz is not affiliated with or endorsed by any equipment manufacturer.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="container-x pb-28 pt-8">
        <div className="flex flex-col items-start justify-between gap-8 border-t border-paper/15 pt-12 lg:flex-row lg:items-center">
          <p className="display-italic text-[clamp(2.5rem,6vw,5.5rem)]">
            <Accented text="Let's capture your game." />
          </p>
          <ButtonLink to="/book">Book a shoot with me</ButtonLink>
        </div>
      </section>

      <FollowSection />
    </>
  )
}
