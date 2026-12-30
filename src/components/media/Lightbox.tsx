import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, Camera } from 'lucide-react'
import { resolveImage } from '../../lib/images.ts'
import { trapFocus, useScrollLock } from '../../lib/hooks.ts'
import { PlaceholderSlate } from './Photo.tsx'

export interface LightboxItem {
  src: string
  alt: string
  caption?: string
}

interface Props {
  items: LightboxItem[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  title?: string
  bookHref?: string
}

export default function Lightbox({ items, index, onIndex, onClose, title, bookHref }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const [dir, setDir] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [drag, setDrag] = useState(0)
  const pointer = useRef<{ x: number; y: number; px: number; py: number; t: number; moved: boolean } | null>(null)
  const lastTap = useRef(0)
  useScrollLock(true)

  const count = items.length
  const indexRef = useRef(index)
  useEffect(() => {
    indexRef.current = index
  }, [index])
  const go = useCallback(
    (delta: number) => {
      if (count < 2) return
      setDir(delta)
      setZoom(false)
      setPan({ x: 0, y: 0 })
      const next = (indexRef.current + delta + count) % count
      indexRef.current = next
      onIndex(next)
    },
    [count, onIndex],
  )

  useEffect(() => {
    returnFocus.current = document.activeElement as HTMLElement
    ref.current?.querySelector<HTMLElement>('[data-close]')?.focus()
    return () => returnFocus.current?.focus?.()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') setZoom(true)
      else if (e.key === '-') {
        setZoom(false)
        setPan({ x: 0, y: 0 })
      }
      trapFocus(e, ref.current)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [go, onClose])

  // Preload neighbours for instant navigation
  useEffect(() => {
    for (const d of [1, -1]) {
      const n = resolveImage(items[(index + d + count) % count]?.src)
      if (n?.kind === 'photo') {
        const im = new Image()
        im.sizes = '100vw'
        im.srcset = n.srcSet
      }
    }
  }, [index, items, count])

  const item = items[index]
  const img = resolveImage(item?.src)
  if (!item || !img) return null

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button,a')) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    pointer.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, t: Date.now(), moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const p = pointer.current
    if (!p) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) p.moved = true
    if (zoom) setPan({ x: p.px + dx, y: p.py + dy })
    else setDrag(dx)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const p = pointer.current
    pointer.current = null
    setDrag(0)
    if (!p) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    if (!zoom && p.moved) {
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
      else if (dy > 110 && Math.abs(dy) > Math.abs(dx)) onClose()
      return
    }
    if (!p.moved && img.kind === 'photo') {
      // double-tap / double-click to zoom
      const now = Date.now()
      if (now - lastTap.current < 300) {
        setZoom((z) => !z)
        setPan({ x: 0, y: 0 })
        lastTap.current = 0
      } else lastTap.current = now
    }
  }

  return createPortal(
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} — photo viewer` : 'Photo viewer'}
      className="fixed inset-0 z-[120] flex flex-col bg-[#070707]/[0.97] text-paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-paper/70" aria-live="polite">
          <span className="text-volt">{String(index + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
          {title && <span className="ml-4 hidden text-paper/50 sm:inline">{title}</span>}
        </p>
        <div className="flex items-center gap-1">
          {img.kind === 'photo' && (
            <button
              type="button"
              onClick={() => {
                setZoom((z) => !z)
                setPan({ x: 0, y: 0 })
              }}
              className="grid size-11 place-items-center text-paper/80 hover:text-volt"
              aria-label={zoom ? 'Zoom out' : 'Zoom in'}
              aria-pressed={zoom}
            >
              {zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
            </button>
          )}
          <button type="button" data-close onClick={onClose} className="grid size-11 place-items-center text-paper hover:text-volt" aria-label="Close viewer">
            <X className="size-7" />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div
        className={`relative flex flex-1 touch-none select-none items-center justify-center overflow-hidden px-2 sm:px-20 ${zoom ? 'cursor-grab active:cursor-grabbing' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointer.current = null
          setDrag(0)
        }}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={index}
            custom={dir}
            className="relative flex h-full w-full items-center justify-center"
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: drag }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: drag ? 0 : 0.35, ease: [0.2, 0.9, 0.1, 1] }}
          >
            {img.kind === 'photo' ? (
              <img
                src={img.full}
                srcSet={img.srcSet}
                sizes="100vw"
                alt={item.alt}
                width={Math.round(img.ratio * 1000)}
                height={1000}
                draggable={false}
                className="max-h-[calc(100svh-8.5rem)] w-auto max-w-full object-contain transition-transform duration-300 ease-snap"
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom ? 2.2 : 1})` }}
              />
            ) : (
              <div className="relative max-h-[calc(100svh-8.5rem)] w-full max-w-5xl" style={{ aspectRatio: String(img.ratio) }}>
                <PlaceholderSlate label={img.label} ratio={img.ratio} missing={img.missing} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 hidden size-14 -translate-y-1/2 place-items-center border border-paper/20 bg-ink/40 text-paper backdrop-blur transition-colors hover:border-volt hover:text-volt sm:grid"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-7" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 hidden size-14 -translate-y-1/2 place-items-center border border-paper/20 bg-ink/40 text-paper backdrop-blur transition-colors hover:border-volt hover:text-volt sm:grid"
              aria-label="Next photo"
            >
              <ChevronRight className="size-7" />
            </button>
          </>
        )}
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 flex min-h-16 flex-col gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-paper/70">{item.caption ?? <span className="sm:hidden">Swipe to browse</span>}</p>
        <div className="flex items-center gap-2">
          {count > 1 && (
            <div className="flex sm:hidden">
              <button type="button" onClick={() => go(-1)} className="grid size-11 place-items-center" aria-label="Previous photo">
                <ChevronLeft className="size-6" />
              </button>
              <button type="button" onClick={() => go(1)} className="grid size-11 place-items-center" aria-label="Next photo">
                <ChevronRight className="size-6" />
              </button>
            </div>
          )}
          {bookHref && (
            <Link
              to={bookHref}
              onClick={onClose}
              className="ml-auto inline-flex h-11 items-center gap-2 bg-volt px-4 font-display text-sm font-bold uppercase tracking-[0.14em] text-ink hover:bg-paper"
            >
              <Camera aria-hidden className="size-4" /> Book similar coverage
            </Link>
          )}
        </div>
      </div>
    </motion.div>,
    document.body,
  )
}
