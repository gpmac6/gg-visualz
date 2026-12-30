import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { resolveImage } from '../../lib/images.ts'
import { ResolvedPhoto } from './Photo.tsx'
import type { LightboxItem } from './Lightbox.tsx'
import type { FeaturedPhoto } from '../../lib/types.ts'

/**
 * Masonry grid that preserves every photo's original shape (no cropping).
 */
export function Masonry({ items, onOpen }: { items: LightboxItem[]; onOpen: (index: number) => void }) {
  return (
    <ul className="columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3">
      {items.map((item, i) => {
        const img = resolveImage(item.src)
        if (!img) return null
        return (
          <li key={item.src + i} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => onOpen(i)}
              className="group relative block w-full overflow-hidden"
              aria-label={`Open photo ${i + 1} of ${items.length}${item.alt ? `: ${item.alt}` : ''}`}
            >
              <ResolvedPhoto
                img={img}
                alt={item.alt}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                imgClassName="transition-transform duration-[1.2s] ease-snap group-hover:scale-[1.035]"
              />
              <span aria-hidden className="pointer-events-none absolute inset-0 ring-0 ring-volt transition-[box-shadow] duration-300 group-hover:ring-2 group-focus-visible:ring-2" />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Editorial "justified rows": photos in a row share one height and keep
 * their natural proportions, so the photographs dictate the layout.
 */
export function EditorialRows({ photos, onOpen }: { photos: FeaturedPhoto[]; onOpen?: (i: number) => void }) {
  const resolved = photos.map((p, i) => ({ p, i, img: resolveImage(p.src) })).filter((x) => x.img)
  // Row rhythm: wide shots get their own row; otherwise 2 or 3 per row.
  const rows: (typeof resolved)[] = []
  const pattern = [2, 3, 2]
  let cur: typeof resolved = []
  let pi = 0
  for (const r of resolved) {
    if (r.img!.ratio >= 2 && cur.length === 0) {
      rows.push([r])
      continue
    }
    cur.push(r)
    if (cur.length >= pattern[pi % pattern.length]) {
      rows.push(cur)
      cur = []
      pi++
    }
  }
  if (cur.length) rows.push(cur)

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {rows.map((row, ri) => (
        <div key={ri} className={`flex flex-col gap-3 sm:flex-row sm:gap-4 ${ri % 2 === 1 ? 'sm:pl-[6%]' : ri % 3 === 2 ? 'sm:pr-[10%]' : ''}`}>
          {row.map(({ p, i, img }) => {
            const content = (
              <>
                <ResolvedPhoto
                  img={img!}
                  alt={p.alt}
                  sizes={`(min-width: 640px) ${Math.round(100 / row.length)}vw, 100vw`}
                  imgClassName="transition-transform duration-[1.4s] ease-snap group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/70 to-transparent p-4 pt-12 opacity-100 transition-opacity duration-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                  <span className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-paper">
                    <span className="text-volt">{String(i + 1).padStart(2, '0')}</span>
                    {p.label && <> — {p.label}</>}
                  </span>
                  {p.collection && <ArrowUpRight aria-hidden className="size-5 text-volt" />}
                </span>
              </>
            )
            return (
              <motion.div key={i} className="group relative min-w-0" style={{ flex: `${img!.ratio} 1 0%` }}>
                {p.collection ? (
                  <Link to={`/portfolio/${p.collection}`} className="relative block overflow-hidden" aria-label={`${p.alt} — view collection`}>
                    {content}
                  </Link>
                ) : onOpen ? (
                  <button type="button" onClick={() => onOpen(i)} className="relative block w-full overflow-hidden text-left" aria-label={`Open photo: ${p.alt}`}>
                    {content}
                  </button>
                ) : (
                  <div className="relative overflow-hidden">{content}</div>
                )}
              </motion.div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
