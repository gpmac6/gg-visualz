import { useEffect, useState, useSyncExternalStore } from 'react'
import { site } from '../config/site.ts'

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const useReducedMotionPref = () => useMediaQuery('(prefers-reduced-motion: reduce)')

function setMeta(selector: string, attr: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector)
  if (!el) return
  el.setAttribute(attr, value)
}

/** Updates the browser tab title and description for each page. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    const full = title ? `${title} — ${site.brand.name}` : site.seo.title
    document.title = full
    setMeta('meta[name="description"]', 'content', description || site.seo.description)
    setMeta('meta[property="og:title"]', 'content', full)
    setMeta('meta[property="og:description"]', 'content', description || site.seo.description)
  }, [title, description])
}

export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return scrolled
}

/** Lock page scroll (menus, lightbox). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const { overflow, paddingRight } = document.body.style
    const sb = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (sb > 0) document.body.style.paddingRight = `${sb}px`
    document.documentElement.dataset.locked = 'true'
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      delete document.documentElement.dataset.locked
    }
  }, [locked])
}

/** Keeps keyboard focus inside a dialog while it is open. */
export function trapFocus(e: KeyboardEvent, container: HTMLElement | null) {
  if (e.key !== 'Tab' || !container) return
  const items = container.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
  )
  if (!items.length) return
  const first = items[0]
  const last = items[items.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}
