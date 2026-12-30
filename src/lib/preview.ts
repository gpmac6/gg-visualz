/**
 * Preview mode shows clearly-labelled placeholder frames where real photos
 * and details are still missing, so the layout can be reviewed.
 *
 * - Always on while developing locally (npm run dev).
 * - On the live site, add ?preview=1 to any URL. ?preview=0 turns it off.
 * - Public visitors never see placeholders.
 */
const KEY = 'gg-preview'

function compute(): boolean {
  if (import.meta.env.DEV) return true
  if (typeof window === 'undefined') return false
  try {
    const p = new URLSearchParams(window.location.search).get('preview')
    if (p === '1') sessionStorage.setItem(KEY, '1')
    if (p === '0') sessionStorage.removeItem(KEY)
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export const isPreview = compute()
