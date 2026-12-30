import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { ArrowLeft, Check, Share2 } from 'lucide-react'
import { Masonry } from '../components/media/Galleries.tsx'
import Lightbox from '../components/media/Lightbox.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { Eyebrow, MaskedHeadline, Reveal } from '../components/ui/Reveal.tsx'
import { getCollection, normalizePhoto, sportLabel } from '../lib/content.ts'
import { usePageMeta } from '../lib/hooks.ts'
import { formatDate } from './Portfolio.tsx'
import NotFound from './NotFound.tsx'

function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = window.location.href.split('?')[0]
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      /* user cancelled */
    }
  }
  return (
    <button type="button" onClick={share} className="eyebrow inline-flex min-h-11 items-center gap-2 text-paper/80 hover:text-volt">
      {copied ? <Check aria-hidden className="size-4 text-volt" /> : <Share2 aria-hidden className="size-4" />}
      <span aria-live="polite">{copied ? 'Link copied' : 'Share collection'}</span>
    </button>
  )
}

export default function CollectionPage() {
  const { id = '' } = useParams()
  const c = getCollection(id)
  const [params, setParams] = useSearchParams()
  usePageMeta(c?.title, c ? c.description || `${sportLabel(c.sport)} photography from ${c.title} by GG Visualz.` : undefined)
  if (!c) return <NotFound />

  const items = c.photos.map((p) => normalizePhoto(p, c))
  const photoParam = Number(params.get('photo'))
  const open = Number.isFinite(photoParam) && photoParam >= 1 && photoParam <= items.length ? photoParam - 1 : null
  const setOpen = (i: number | null) => {
    const next = new URLSearchParams(params)
    if (i === null) next.delete('photo')
    else next.set('photo', String(i + 1))
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const bookHref = `/book?service=${c.bookService || 'game'}&sport=${c.sport}`
  const meta = [
    ['Sport', sportLabel(c.sport)],
    ['Event', c.event],
    ['Teams', c.teams?.filter(Boolean).join(' vs. ')],
    ['Date', formatDate(c.date)],
    ['Venue', c.venue],
  ].filter(([, v]) => v) as [string, string][]

  return (
    <>
      <header className="container-x pb-12 pt-28 sm:pt-36 lg:pt-44">
        <Link to="/portfolio" className="eyebrow inline-flex min-h-11 items-center gap-2 text-paper/70 hover:text-volt">
          <ArrowLeft aria-hidden className="size-4" /> All collections
        </Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow>{sportLabel(c.sport)}</Eyebrow>
            <MaskedHeadline as="h1" immediate lines={[c.title]} className="display-italic mt-5 text-[clamp(3.25rem,9vw,8.5rem)]" />
            {c.description && (
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-2xl text-lg text-paper/75">{c.description}</p>
              </Reveal>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-paper/15 pt-6 lg:col-span-4">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="eyebrow text-[11px] text-mute">{k}</dt>
                <dd className="mt-1.5 text-paper/90">{v}</dd>
              </div>
            ))}
            <div>
              <dt className="eyebrow text-[11px] text-mute">Photos</dt>
              <dd className="mt-1.5 text-paper/90">{items.length}</dd>
            </div>
          </dl>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
          <ShareButton title={`${c.title} — GG Visualz`} />
        </div>
      </header>

      <section aria-label={`${c.title} photos`} className="container-x pb-24">
        <Masonry items={items} onOpen={setOpen} />
      </section>

      <section className="container-x pb-32">
        <div className="flex flex-col items-start justify-between gap-8 border-t border-paper/15 pt-12 lg:flex-row lg:items-center">
          <p className="display-italic text-[clamp(2.25rem,5vw,4.5rem)]">
            Want coverage like this<span className="text-volt">?</span>
          </p>
          <ButtonLink to={bookHref}>Book similar coverage</ButtonLink>
        </div>
      </section>

      <AnimatePresence>
        {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={c.title} bookHref={bookHref} />}
      </AnimatePresence>
    </>
  )
}
