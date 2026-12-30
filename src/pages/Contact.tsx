import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, LoaderCircle, Mail, Phone, Check } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.tsx'
import { Checkbox, SelectField, TextArea, TextField } from '../components/booking/fields.tsx'
import { isEmail, sendForm } from '../components/booking/submit.ts'
import { FaqSection } from '../components/home/Sections.tsx'
import { site } from '../config/site.ts'
import { socials } from '../lib/content.ts'
import { usePageMeta } from '../lib/hooks.ts'

const topics = [
  { value: 'general', label: 'General question' },
  { value: 'removal', label: 'Photo removal request' },
  { value: 'licensing', label: 'Photo use / licensing' },
  { value: 'other', label: 'Something else' },
]

function ContactForm() {
  const [params] = useSearchParams()
  const [v, setV] = useState({
    name: '',
    email: '',
    topic: topics.some((t) => t.value === params.get('topic')) ? params.get('topic')! : 'general',
    photoLink: '',
    message: '',
    consent: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const [gotcha, setGotcha] = useState('')
  const started = useRef(Date.now())
  const set = (k: keyof typeof v, val: string | boolean) => {
    setV((p) => ({ ...p, [k]: val }))
    setErrors((e) => ({ ...e, [k]: '' }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const er: Record<string, string> = {}
    if (v.name.trim().length < 2) er.name = 'Add your name.'
    if (!isEmail(v.email)) er.email = 'Enter a valid email address.'
    if (v.message.trim().length < 5) er.message = 'Add a short message.'
    if (!v.consent) er.consent = 'Please confirm to continue.'
    setErrors(er)
    const first = Object.keys(er)[0]
    if (first) {
      document.getElementById(`c-${first}`)?.focus()
      return
    }
    if (gotcha || Date.now() - started.current < 3000) {
      setStatus('error')
      setMsg('Please wait a moment and try again.')
      return
    }
    setStatus('sending')
    const topicLabel = topics.find((t) => t.value === v.topic)?.label ?? v.topic
    const subject = `GG Visualz — ${topicLabel} — ${v.name.trim()}`
    const res = await sendForm('contact', {
      email: {
        subject,
        reply_to: v.email.trim(),
        topic: topicLabel,
        customer_name: v.name.trim(),
        first_name: v.name.trim().split(/\s+/)[0] ?? '',
        customer_email: v.email.trim(),
        photo_links: v.photoLink,
        message: v.message.trim(),
      },
      formspree: {
        _subject: subject,
        email: v.email.trim(),
        Name: v.name.trim(),
        Email: v.email.trim(),
        Topic: topicLabel,
        ...(v.photoLink.trim() ? { 'Photo link(s)': v.photoLink.trim() } : {}),
        Message: v.message.trim(),
        'Submitted at': new Date().toISOString(),
      },
    })
    if (res.ok) setStatus('sent')
    else {
      setStatus('error')
      setMsg(res.message)
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="border border-volt/40 p-8">
        <span className="grid size-12 place-items-center bg-volt text-ink">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <p className="display-italic mt-6 text-4xl">
          Message sent<span className="text-volt">.</span>
        </p>
        <p className="mt-3 text-paper/75">
          Thanks, {v.name.split(' ')[0]}. I'll get back to you by email{v.topic === 'removal' ? ' and review the photo(s) promptly' : ''}.
        </p>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-8 sm:grid-cols-2" aria-label="Contact form">
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-gotcha">Leave empty</label>
        <input id="c-gotcha" tabIndex={-1} autoComplete="off" value={gotcha} onChange={(e) => setGotcha(e.target.value)} />
      </div>
      <TextField id="c-name" label="Name" required autoComplete="name" value={v.name} onChange={(x) => set('name', x)} error={errors.name} />
      <TextField id="c-email" type="email" label="Email" required autoComplete="email" value={v.email} onChange={(x) => set('email', x)} error={errors.email} />
      <SelectField id="c-topic" label="Topic" required value={v.topic} onChange={(x) => set('topic', x || 'general')} options={topics} placeholder="Choose a topic" />
      {v.topic === 'removal' ? (
        <TextField id="c-photoLink" label="Link(s) to the photo" placeholder="Paste the page link" value={v.photoLink} onChange={(x) => set('photoLink', x)} hint="Open the photo in the viewer and copy the address bar." />
      ) : (
        <div className="hidden sm:block" />
      )}
      <TextArea
        id="c-message"
        label="Message"
        required
        className="sm:col-span-2"
        value={v.message}
        onChange={(x) => set('message', x)}
        error={errors.message}
        placeholder={v.topic === 'removal' ? 'Tell me which photo(s) and your connection to the person pictured.' : ''}
      />
      <div className="sm:col-span-2">
        <Checkbox id="c-consent" checked={v.consent} onChange={(x) => set('consent', x)} error={errors.consent}>
          I'm 18 or older (or a parent/guardian), and I agree to the{' '}
          <Link to="/privacy" target="_blank" className="text-volt underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </Checkbox>
      </div>
      {status === 'error' && (
        <p role="alert" className="border border-[#ff8a7d]/50 bg-[#ff8a7d]/[0.08] p-4 text-sm sm:col-span-2">
          <strong className="text-[#ff8a7d]">Your message was not sent.</strong> {msg}
        </p>
      )}
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex min-h-14 items-center gap-3 bg-volt px-7 font-display text-base font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper disabled:opacity-70"
        >
          {status === 'sending' ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : null}
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}

export default function Contact() {
  usePageMeta('Contact', 'Get in touch with GG Visualz sports photography.')
  return (
    <>
      <PageHeader eyebrow="Contact" lines={["Let's talk."]} intro="Questions, ideas, or photo requests — send a message. To request coverage for a game, the booking form is fastest." />
      <section className="container-x grid gap-16 pb-24 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-4">
          <Link to="/book" className="group block bg-volt p-8 text-ink">
            <span className="eyebrow text-ink/70">Booking</span>
            <span className="display-italic mt-3 flex items-center justify-between text-5xl">
              Book a shoot <ArrowUpRight aria-hidden className="size-8 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </span>
          </Link>
          {(site.contact.email || site.contact.phone) && (
            <div className="space-y-4">
              <h2 className="eyebrow text-mute">Direct</h2>
              {site.contact.email && (
                <a href={`mailto:${site.contact.email}`} className="flex items-center gap-3 text-lg hover:text-volt">
                  <Mail aria-hidden className="size-5 text-volt" /> {site.contact.email}
                </a>
              )}
              {site.contact.phone && (
                <a href={`tel:${site.contact.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 text-lg hover:text-volt">
                  <Phone aria-hidden className="size-5 text-volt" /> {site.contact.phone}
                </a>
              )}
            </div>
          )}
          {socials.length > 0 && (
            <div>
              <h2 className="eyebrow mb-4 text-mute">Follow GG Visualz</h2>
              <ul className="space-y-3">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="display inline-flex items-center gap-2 text-3xl hover:text-volt">
                      {s.label} <ArrowUpRight aria-hidden className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="border-t border-paper/15 pt-6 text-sm leading-relaxed text-paper/65">
            <h2 className="eyebrow mb-3 text-mute">Photo removal</h2>
            If you or your child appear in a photo on this site and you'd like it taken down, choose “Photo removal request” and I'll review it promptly.
          </div>
        </div>
        <div className="lg:col-span-8 lg:border-l lg:border-paper/10 lg:pl-16">
          <ContactForm />
        </div>
      </section>
      <FaqSection className="border-t border-paper/10" />
    </>
  )
}
