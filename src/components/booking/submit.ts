import { site } from '../../config/site.ts'
import { formsReady } from '../../lib/content.ts'

export type SubmitResult = { ok: true } | { ok: false; message: string }

/**
 * Sends a form to Formspree, which emails it to the GG Visualz inbox.
 * Nothing is stored on this website. Only a success response from Formspree
 * counts as success — anything else shows an error.
 */
const fallback = site.contact.email ? ` You can also email ${site.contact.email} directly.` : ''

export async function submitToFormspree(fields: Record<string, string>): Promise<SubmitResult> {
  if (!formsReady) {
    return {
      ok: false,
      message: `Online requests aren't switched on yet.${fallback || ' Please try again soon or reach out through the Contact page.'}`,
    }
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const res = await fetch(`https://formspree.io/f/${encodeURIComponent(site.forms.formspreeId.trim())}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
      signal: controller.signal,
    })
    if (res.ok) return { ok: true }
    let message = 'Something went wrong sending your request. Please try again.'
    try {
      const data = (await res.json()) as { errors?: { message: string }[]; error?: string }
      if (data.errors?.length) message = data.errors.map((e) => e.message).join(' ')
      else if (data.error) message = data.error
    } catch {
      /* ignore */
    }
    if (res.status === 429) message = 'Too many requests right now. Please wait a minute and try again.'
    return { ok: false, message: message + fallback }
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError'
    return {
      ok: false,
      message: (aborted ? 'The request timed out. Check your connection and try again.' : "Couldn't reach the server. Check your connection and try again.") + fallback,
    }
  } finally {
    clearTimeout(timer)
  }
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPhone = (v: string) => !v.trim() || /^[+()\d\s.-]{7,20}$/.test(v.trim())
export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
