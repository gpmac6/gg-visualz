import { useState } from 'react'
import { motion } from 'motion/react'
import { resolveImage, type ResolvedImage } from '../../lib/images.ts'

interface Props {
  src: string
  alt: string
  className?: string
  /** Responsive sizes hint, e.g. "(min-width: 1024px) 50vw, 100vw" */
  sizes?: string
  /** Load immediately (hero / above the fold). */
  priority?: boolean
  /** 'natural' keeps the photo's real shape. 'cover' fills a box (only for backgrounds). */
  fit?: 'natural' | 'cover'
  /** Animate in with a focus-pull reveal when scrolled into view. */
  reveal?: boolean
  imgClassName?: string
}

export default function Photo({ src, alt, className = '', sizes = '100vw', priority, fit = 'natural', reveal = true, imgClassName = '' }: Props) {
  const img = resolveImage(src)
  if (!img) return null
  return <ResolvedPhoto img={img} alt={alt} className={className} sizes={sizes} priority={priority} fit={fit} reveal={reveal} imgClassName={imgClassName} />
}

export function ResolvedPhoto({
  img,
  alt,
  className = '',
  sizes = '100vw',
  priority,
  fit = 'natural',
  reveal = true,
  imgClassName = '',
  corner = false,
}: Omit<Props, 'src'> & { img: ResolvedImage; corner?: boolean }) {
  const [loaded, setLoaded] = useState(false)
  const style = fit === 'natural' ? { aspectRatio: String(img.ratio) } : undefined

  const inner =
    img.kind === 'placeholder' ? (
      <PlaceholderSlate label={img.label} missing={img.missing} ratio={img.ratio} corner={corner} />
    ) : (
      <>
        <img
          src={img.blur}
          alt=""
          aria-hidden
          className={`absolute inset-0 size-full scale-110 object-cover blur-xl transition-opacity duration-700 ${loaded ? 'opacity-0' : 'opacity-100'}`}
        />
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          draggable={false}
          className={`absolute inset-0 size-full object-cover transition-[opacity,filter] duration-700 ${loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'} ${imgClassName}`}
        />
      </>
    )

  if (!reveal) {
    return (
      <div className={`relative overflow-hidden bg-coal ${className}`} style={style}>
        {inner}
      </div>
    )
  }
  return (
    <motion.div
      className={`relative overflow-hidden bg-coal ${className}`}
      style={style}
      initial={{ clipPath: 'inset(12% 0% 12% 0%)', opacity: 0.4 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.1, ease: [0.2, 0.9, 0.1, 1] }}
    >
      {inner}
    </motion.div>
  )
}

/** Clearly-labelled placeholder (preview mode only) — never a fake photo. */
export function PlaceholderSlate({ label, missing, ratio, corner = false }: { label: string; missing?: string; ratio: number; corner?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(135deg,var(--gg-charcoal),#161616_60%)]">
      <svg aria-hidden className="absolute inset-0 size-full opacity-[0.08]" preserveAspectRatio="none" viewBox="0 0 100 100">
        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* crop marks */}
      {['left-3 top-3 border-l-2 border-t-2', 'right-3 top-3 border-r-2 border-t-2', 'left-3 bottom-3 border-l-2 border-b-2', 'right-3 bottom-3 border-r-2 border-b-2'].map((c) => (
        <span key={c} aria-hidden className={`absolute size-4 border-volt/70 ${c}`} />
      ))}
      <div className={corner ? "absolute right-6 top-24 flex flex-col items-end gap-1 text-right" : "absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center"}>
        <span className="eyebrow text-[10px] text-volt">Placeholder · preview only</span>
        <span className={corner ? "display text-lg text-paper/60" : "display text-2xl text-paper/70 sm:text-3xl"}>{label}</span>
        <span className="font-mono text-[10px] text-paper/40">{missing ? `not found: photos/${missing}` : `${ratio > 1 ? 'landscape' : ratio < 1 ? 'portrait' : 'square'} · ${ratio}:1`}</span>
      </div>
    </div>
  )
}
