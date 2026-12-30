import { site } from '../../config/site.ts'
import { emailjsReady, formsReady, formspreeReady } from '../../lib/content.ts'
import { asset } from '../../lib/images.ts'

export type SubmitResult = { ok: true } | { ok: false; message: string }
export type FormKind = 'booking' | 'contact'

/**
 * What a form sends:
 *  - `email`: variables for the branded EmailJS template (see /email-templates).
 *  - `formspree`: the same details as plain label → value pairs, used if EmailJS fails.
 */
export type FormPayload = {
  email: Record<string, string>
  formspree: Record<string, string>
}

const directEmail = site.contact.email ? ` You can also email ${site.contact.email} directly.` : ''
const TIMEOUT_MS = 20000

/** Blank optional fields show as a dash in the email instead of an empty gap. */
const dash = (params: Record<string, string>) =>
  Object.fromEntries(Object.entries(params).map(([k, v]) => [k, v && v.trim() ? v.trim() : '—']))

async function post(url: string, body: unknown, headers: Record<string, string>) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

function networkMessage(err: unknown) {
  const aborted = err instanceof DOMException && err.name === 'AbortError'
  return (aborted ? 'The request timed out. Check your connection and try again.' : "Couldn't reach the server. Check your connection and try again.") + directEmail
}

async function sendViaEmailJS(kind: FormKind, params: Record<string, string>): Promise<SubmitResult> {
  const cfg = site.forms.emailjs
  try {
    const res = await post(
      'https://api.emailjs.com/api/v1.0/email/send',
      {
        service_id: cfg.serviceId.trim(),
        template_id: (kind === 'booking' ? cfg.bookingTemplateId : cfg.contactTemplateId).trim(),
        user_id: cfg.publicKey.trim(),
        template_params: {
          ...dash(params),
          logo_url: new URL(asset('branding/email-wordmark.png'), window.location.origin).href,
          submitted_at: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZoneName: 'short' }),
        },
      },
      {},
    )
    if (res.ok) return { ok: true }
    const text = await res.text().catch(() => '')
    if (res.status === 429) return { ok: false, message: 'Too many requests right now. Please wait a minute and try again.' + directEmail }
    return { ok: false, message: (text && text.length < 200 ? text : 'Something went wrong sending your request. Please try again.') + directEmail }
  } catch (err) {
    return { ok: false, message: networkMessage(err) }
  }
}

async function sendViaFormspree(fields: Record<string, string>): Promise<SubmitResult> {
  try {
    const res = await post(`https://formspree.io/f/${encodeURIComponent(site.forms.formspreeId.trim())}`, fields, { Accept: 'application/json' })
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
    return { ok: false, message: message + directEmail }
  } catch (err) {
    return { ok: false, message: networkMessage(err) }
  }
}

/**
 * Sends a form to the GG Visualz inbox. Nothing is stored on this website.
 * EmailJS first (branded email); if it fails, Formspree as a backup.
 * Only a success response counts as success. Anything else shows an error.
 */
export async function sendForm(kind: FormKind, payload: FormPayload): Promise<SubmitResult> {
  if (!formsReady) {
    return { ok: false, message: `Online requests aren't switched on yet.${directEmail || ' Please try again soon or reach out through the Contact page.'}` }
  }
  if (emailjsReady) {
    const first = await sendViaEmailJS(kind, payload.email)
    if (first.ok || !formspreeReady) return first
  }
  return sendViaFormspree(payload.formspree)
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPhone = (v: string) => !v.trim() || /^[+()\d\s.-]{7,20}$/.test(v.trim())
export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
