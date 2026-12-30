import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, LoaderCircle, Pencil } from 'lucide-react'
import { services, getService } from '../../lib/content.ts'
import { sports } from '../../config/sports.ts'
import { Checkbox, SelectField, TextArea, TextField } from './fields.tsx'
import { isEmail, isPhone, sendForm, todayISO, type FormPayload } from './submit.ts'
import BookingSuccess from './BookingSuccess.tsx'
import type { Service } from '../../lib/types.ts'

const initial = {
  service: '',
  sport: '',
  sportOther: '',
  date: '',
  flexible: false,
  flexibleNotes: '',
  startTime: '',
  venue: '',
  location: '',
  team: '',
  opponent: '',
  duration: '',
  athleteName: '',
  jersey: '',
  athleteDetails: '',
  eventName: '',
  eventDays: '',
  orgName: '',
  eventCount: '',
  athleteCount: '',
  customDescription: '',
  name: '',
  email: '',
  phone: '',
  relationship: '',
  budget: '',
  notes: '',
  consent: false,
}
export type BookingValues = typeof initial
type Errors = Partial<Record<keyof BookingValues, string>>

const STEPS = ['Coverage', 'Game details', 'Contact', 'Review'] as const

const durations = ['Not sure yet', 'About 1 hour', '1–2 hours', 'Half day', 'Full day', 'Multiple days']
const relationships = ['Athlete (18+)', 'Parent / guardian', 'Coach', 'Team manager', 'School / athletic department', 'League / organization', 'Other']

function needs(form: Service['form'] | undefined) {
  return {
    team: form === 'athlete' || form === 'game' || form === 'team' || form === 'tournament',
    opponent: form === 'athlete' || form === 'game' || form === 'team',
    athlete: form === 'athlete',
    tournament: form === 'tournament',
    org: form === 'organization',
    portraits: form === 'portraits',
    custom: form === 'custom',
  }
}

export function sportName(v: BookingValues) {
  if (v.sport === 'other-custom') return v.sportOther || 'Other'
  return sports.find((s) => s.id === v.sport)?.label ?? v.sport
}

function validate(step: number, v: BookingValues): Errors {
  const e: Errors = {}
  const service = getService(v.service)
  const n = needs(service?.form)
  if (step === 0) {
    if (!service) e.service = 'Choose the type of coverage you need.'
    if (!v.sport) e.sport = 'Choose a sport.'
    if (v.sport === 'other-custom' && !v.sportOther.trim()) e.sportOther = 'Tell me which sport.'
  }
  if (step === 1) {
    if (!v.flexible) {
      if (!v.date) e.date = 'Choose a date, or tick “My date is flexible”.'
      else if (v.date < todayISO()) e.date = 'That date has already passed.'
    } else if (v.date && v.date < todayISO()) e.date = 'That date has already passed.'
    if (!v.location.trim()) e.location = 'Add a city, town, or venue address.'
    if (n.athlete) {
      if (!v.team.trim()) e.team = 'Add the athlete’s team so I can find them.'
      if (!v.jersey.trim() && !v.athleteDetails.trim()) e.jersey = 'Add a jersey number or a detail that helps me spot your athlete.'
    }
    if (n.tournament && !v.eventName.trim()) e.eventName = 'Add the tournament or event name.'
    if (n.org && !v.orgName.trim()) e.orgName = 'Add the school or organization name.'
    if (n.custom && !v.customDescription.trim()) e.customDescription = 'Tell me a little about what you have in mind.'
  }
  if (step === 2) {
    if (v.name.trim().length < 2) e.name = 'Add your full name.'
    if (!isEmail(v.email)) e.email = 'Enter a valid email address, like name@example.com.'
    if (!isPhone(v.phone)) e.phone = 'Enter a valid phone number, or leave it blank.'
    if (!v.consent) e.consent = 'Please confirm to continue.'
  }
  return e
}

function summary(v: BookingValues): [string, string][] {
  const service = getService(v.service)
  const n = needs(service?.form)
  const rows: [string, string | undefined][] = [
    ['Service', service?.title],
    ['Sport', sportName(v)],
    ['Requested date', v.date ? new Date(v.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) : undefined],
    ['Date flexibility', v.flexible ? `Flexible${v.flexibleNotes ? ` — ${v.flexibleNotes}` : ''}` : undefined],
    ['Start time', v.startTime ? new Date(`2000-01-01T${v.startTime}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : undefined],
    ['Venue', v.venue],
    ['Location', v.location],
    ['Team', n.team || n.portraits ? v.team : undefined],
    ['Opponent', n.opponent ? v.opponent : undefined],
    ['Athlete name', n.athlete ? v.athleteName : undefined],
    ['Jersey number', n.athlete ? v.jersey : undefined],
    ['How to spot the athlete', n.athlete ? v.athleteDetails : undefined],
    ['Tournament / event', n.tournament ? v.eventName : undefined],
    ['Number of days', n.tournament ? v.eventDays : undefined],
    ['Organization', n.org ? v.orgName : undefined],
    ['Games / events', n.org ? v.eventCount : undefined],
    ['Number of athletes', n.portraits ? v.athleteCount : undefined],
    ['Request', n.custom ? v.customDescription : undefined],
    ['Coverage duration', v.duration],
    ['Name', v.name],
    ['Email', v.email],
    ['Phone', v.phone],
    ['Relationship', v.relationship],
    ['Estimated budget', v.budget],
    ['Additional details', v.notes],
  ]
  return rows.filter(([, val]) => val && String(val).trim()) as [string, string][]
}

const FINGERPRINT_KEY = 'gg-last-booking'

export default function BookingWizard() {
  const [params] = useSearchParams()
  const [v, setV] = useState<BookingValues>(() => {
    const s = params.get('service')
    const sp = params.get('sport')
    return {
      ...initial,
      service: getService(s) ? s! : '',
      sport: sports.some((x) => x.id === sp) ? sp! : '',
    }
  })
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [submitError, setSubmitError] = useState('')
  const [dupeWarning, setDupeWarning] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const startedAt = useRef(Date.now())
  const headingRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const firstRender = useRef(true)

  const service = getService(v.service)
  const n = needs(service?.form)
  const set = <K extends keyof BookingValues>(k: K, val: BookingValues[K]) => {
    setV((prev) => ({ ...prev, [k]: val }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
    setDupeWarning(false)
  }

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus({ preventScroll: true })
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step])

  const go = (next: number) => {
    if (next > step) {
      for (let s = step; s < next; s++) {
        const e = validate(s, v)
        if (Object.keys(e).length) {
          setErrors(e)
          if (s !== step) {
            setDir(-1)
            setStep(s)
          }
          requestAnimationFrame(() => {
            const first = Object.keys(e)[0]
            const el = document.getElementById(first === 'service' ? 'service-group' : first)
            el?.focus()
          })
          return
        }
      }
    }
    setErrors({})
    setDir(next > step ? 1 : -1)
    setStep(next)
  }

  const payload = useMemo((): FormPayload => {
    const subject = `GG Visualz — New Booking Request — ${sportName(v)} — ${v.name.trim()}`
    const consent = 'Confirmed 18+ or parent/guardian; agreed to Privacy Policy'
    const rows = summary(v)
    const s = Object.fromEntries(rows) as Record<string, string | undefined>

    // Plain label → value version, for the Formspree backup.
    const formspree: Record<string, string> = { _subject: subject, email: v.email.trim() /* Formspree's reply-to */ }
    for (const [k, val] of rows) formspree[k === 'Name' ? 'Customer name' : k === 'Email' ? 'Customer email' : k] = val
    const now = new Date()
    formspree['Submitted at'] = `${now.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'long' })} (${now.toISOString()})`
    formspree['Consent'] = consent

    // Variables for the branded EmailJS template (email-templates/booking.html).
    const detailKeys = ['Team', 'Opponent', 'Athlete name', 'Jersey number', 'How to spot the athlete', 'Tournament / event', 'Number of days', 'Organization', 'Games / events', 'Number of athletes', 'Request']
    const email: Record<string, string> = {
      subject,
      reply_to: v.email.trim(),
      service: s['Service'] ?? '',
      sport: s['Sport'] ?? '',
      date: s['Requested date'] ?? '',
      date_flex: s['Date flexibility'] ?? 'Exact date',
      start_time: s['Start time'] ?? '',
      venue: s['Venue'] ?? '',
      location: s['Location'] ?? '',
      duration: s['Coverage duration'] ?? '',
      details: detailKeys.filter((k) => s[k]).map((k) => `${k}: ${s[k]}`).join('\n'),
      customer_name: v.name.trim(),
      first_name: v.name.trim().split(/\s+/)[0] ?? '',
      customer_email: v.email.trim(),
      customer_phone: v.phone,
      relationship: v.relationship,
      budget: v.budget,
      notes: v.notes,
      consent: `Consent: ${consent}.`,
    }
    return { email, formspree }
  }, [v])

  const submit = async (force = false) => {
    if (status === 'sending') return
    for (const s of [0, 1, 2]) {
      const e = validate(s, v)
      if (Object.keys(e).length) {
        setErrors(e)
        setDir(-1)
        setStep(s)
        return
      }
    }
    // Spam protection: hidden field + minimum time on page
    if (honeypot) {
      setSubmitError('Your request could not be sent.')
      setStatus('error')
      return
    }
    if (Date.now() - startedAt.current < 4000) {
      setSubmitError('That was fast! Please review your details and press send again.')
      setStatus('error')
      return
    }
    const fingerprint = JSON.stringify({ ...v, consent: undefined })
    if (!force && sessionStorage.getItem(FINGERPRINT_KEY) === fingerprint) {
      setDupeWarning(true)
      return
    }
    setStatus('sending')
    setSubmitError('')
    const res = await sendForm('booking', payload)
    if (res.ok) {
      try {
        sessionStorage.setItem(FINGERPRINT_KEY, fingerprint)
      } catch {
        /* storage unavailable */
      }
      setStatus('sent')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setSubmitError(res.message)
      setStatus('error')
    }
  }

  if (status === 'sent') return <BookingSuccess rows={summary(v)} />

  const sportOptions = [
    ...sports.filter((s) => s.id !== 'other').map((s) => ({ value: s.id, label: s.label })),
    { value: 'other-custom', label: 'Other sport' },
  ]

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (step < 3) go(step + 1)
        else submit()
      }}
      className="scroll-mt-24"
      aria-label="Booking request"
    >
      {/* Progress */}
      <ol className="mb-10 grid grid-cols-4 gap-2" aria-label="Booking progress">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? 'step' : undefined}>
            <button
              type="button"
              disabled={i > step}
              onClick={() => i < step && go(i)}
              className="group w-full text-left disabled:cursor-default"
              aria-label={`Step ${i + 1}: ${label}${i < step ? ' (completed — edit)' : i === step ? ' (current)' : ''}`}
            >
              <span className="relative block h-1 overflow-hidden bg-paper/15">
                <motion.span className="absolute inset-y-0 left-0 bg-volt" initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.5, ease: [0.2, 0.9, 0.1, 1] }} />
              </span>
              <span className={`eyebrow mt-3 block text-[10px] sm:text-[11px] ${i === step ? 'text-paper' : i < step ? 'text-paper/70 group-hover:text-volt' : 'text-paper/35'}`}>
                <span className="text-volt">0{i + 1}</span> <span className="hidden sm:inline">{label}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* Honeypot — hidden from people, tempting for bots */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="_gotcha">Leave this field empty</label>
        <input id="_gotcha" name="_gotcha" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      <div className="relative min-h-[28rem]">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: [0.2, 0.9, 0.1, 1] }}
          >
            <h2 ref={headingRef} tabIndex={-1} className="display-italic mb-8 text-4xl outline-none sm:text-5xl">
              {step === 0 && 'Choose your coverage'}
              {step === 1 && 'Game details'}
              {step === 2 && 'Your contact info'}
              {step === 3 && 'Review your request'}
            </h2>

            {step === 0 && (
              <div className="space-y-10">
                <fieldset>
                  <legend className="eyebrow mb-4 text-[11px] text-paper/70">
                    Coverage type <span className="text-volt">*</span>
                  </legend>
                  <div id="service-group" tabIndex={-1} role="radiogroup" aria-invalid={errors.service ? true : undefined} aria-describedby={errors.service ? 'service-error' : undefined} className="border-t border-paper/15 outline-none">
                    {services.map((s) => {
                      const on = v.service === s.id
                      return (
                        <label key={s.id} className={`group flex cursor-pointer items-center gap-4 border-b border-paper/15 px-1 py-4 transition-colors ${on ? 'bg-volt/[0.07]' : 'hover:bg-paper/[0.03]'}`}>
                          <input type="radio" name="service" value={s.id} checked={on} onChange={() => set('service', s.id)} className="peer sr-only" />
                          <span aria-hidden className={`grid size-5 shrink-0 place-items-center border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-volt ${on ? 'border-volt' : 'border-paper/40'}`}>
                            {on && <span className="size-2.5 bg-volt" />}
                          </span>
                          <span className="flex-1">
                            <span className={`block font-display text-xl font-bold uppercase tracking-wide sm:text-2xl ${on ? 'text-volt' : ''}`}>{s.title}</span>
                            <span className="block text-sm text-paper/60">{s.short}</span>
                          </span>
                          {s.startingPrice && <span className="hidden text-sm text-paper/60 sm:block">{s.startingPrice}</span>}
                        </label>
                      )
                    })}
                  </div>
                  {errors.service && (
                    <p id="service-error" role="alert" className="mt-2 text-sm text-[#ff8a7d]">
                      {errors.service}
                    </p>
                  )}
                </fieldset>
                <div className="grid gap-8 sm:grid-cols-2">
                  <SelectField id="sport" label="Sport" required value={v.sport} onChange={(x) => set('sport', x)} options={sportOptions} error={errors.sport} />
                  {v.sport === 'other-custom' && <TextField id="sportOther" label="Which sport?" required value={v.sportOther} onChange={(x) => set('sportOther', x)} error={errors.sportOther} />}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-8 sm:grid-cols-2">
                <div className="space-y-4">
                  <TextField id="date" type="date" label="Requested date" required={!v.flexible} min={todayISO()} value={v.date} onChange={(x) => set('date', x)} error={errors.date} />
                  <Checkbox id="flexible" checked={v.flexible} onChange={(x) => set('flexible', x)}>
                    My date is flexible
                  </Checkbox>
                </div>
                <TextField id="startTime" type="time" label={n.portraits ? 'Preferred time' : 'Game / event start time'} value={v.startTime} onChange={(x) => set('startTime', x)} />
                {v.flexible && (
                  <TextField id="flexibleNotes" label="Possible dates or timing" className="sm:col-span-2" placeholder="e.g. any Saturday in April" value={v.flexibleNotes} onChange={(x) => set('flexibleNotes', x)} />
                )}
                <TextField id="venue" label={n.portraits ? 'Preferred location' : 'Venue or field name'} autoComplete="off" value={v.venue} onChange={(x) => set('venue', x)} />
                <TextField id="location" label="General location or address" required autoComplete="off" placeholder="City, town, or venue address" value={v.location} onChange={(x) => set('location', x)} error={errors.location} />

                {n.team && <TextField id="team" label={n.athlete ? 'Athlete’s team' : 'Team name'} required={n.athlete} value={v.team} onChange={(x) => set('team', x)} error={errors.team} />}
                {n.opponent && <TextField id="opponent" label="Opposing team" value={v.opponent} onChange={(x) => set('opponent', x)} hint="If applicable" />}

                {n.athlete && (
                  <>
                    <TextField
                      id="jersey"
                      label="Jersey number"
                      inputMode="numeric"
                      value={v.jersey}
                      onChange={(x) => set('jersey', x)}
                      error={errors.jersey}
                      hint="Usually all I need to find your athlete."
                    />
                    <TextField id="athleteName" label="Athlete first name" autoComplete="off" value={v.athleteName} onChange={(x) => set('athleteName', x)} hint="Only if helpful — a first name is plenty." />
                    <TextField
                      id="athleteDetails"
                      label="Other ways to spot them"
                      className="sm:col-span-2"
                      placeholder="e.g. position, uniform color, cleats"
                      value={v.athleteDetails}
                      onChange={(x) => set('athleteDetails', x)}
                    />
                  </>
                )}

                {n.tournament && (
                  <>
                    <TextField id="eventName" label="Tournament or event name" required value={v.eventName} onChange={(x) => set('eventName', x)} error={errors.eventName} />
                    <SelectField id="eventDays" label="Number of days" value={v.eventDays} onChange={(x) => set('eventDays', x)} options={['1 day', '2 days', '3 days', '4+ days'].map((d) => ({ value: d, label: d }))} />
                  </>
                )}

                {n.org && (
                  <>
                    <TextField id="orgName" label="School or organization" required autoComplete="organization" value={v.orgName} onChange={(x) => set('orgName', x)} error={errors.orgName} />
                    <TextField id="eventCount" label="How many games or events?" inputMode="numeric" value={v.eventCount} onChange={(x) => set('eventCount', x)} />
                  </>
                )}

                {n.portraits && (
                  <>
                    <TextField id="team" label="Team (if any)" value={v.team} onChange={(x) => set('team', x)} />
                    <TextField id="athleteCount" label="Number of athletes" inputMode="numeric" value={v.athleteCount} onChange={(x) => set('athleteCount', x)} />
                  </>
                )}

                {n.custom && (
                  <TextArea
                    id="customDescription"
                    label="What do you have in mind?"
                    required
                    className="sm:col-span-2"
                    value={v.customDescription}
                    onChange={(x) => set('customDescription', x)}
                    error={errors.customDescription}
                  />
                )}

                <SelectField id="duration" label="Estimated coverage duration" value={v.duration} onChange={(x) => set('duration', x)} options={durations.map((d) => ({ value: d, label: d }))} />
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-8 sm:grid-cols-2">
                <TextField id="name" label="Your full name" required autoComplete="name" value={v.name} onChange={(x) => set('name', x)} error={errors.name} />
                <TextField id="email" type="email" label="Email" required autoComplete="email" inputMode="email" value={v.email} onChange={(x) => set('email', x)} error={errors.email} />
                <TextField id="phone" type="tel" label="Phone" autoComplete="tel" inputMode="tel" value={v.phone} onChange={(x) => set('phone', x)} error={errors.phone} />
                <SelectField id="relationship" label="Your relationship to the athlete or team" value={v.relationship} onChange={(x) => set('relationship', x)} options={relationships.map((r) => ({ value: r, label: r }))} />
                <TextField id="budget" label="Estimated budget" placeholder="e.g. $150" value={v.budget} onChange={(x) => set('budget', x)} />
                <div className="hidden sm:block" />
                <TextArea id="notes" label="Anything else I should know?" className="sm:col-span-2" rows={3} value={v.notes} onChange={(x) => set('notes', x)} />
                <div className="sm:col-span-2">
                  <Checkbox id="consent" checked={v.consent} onChange={(x) => set('consent', x)} error={errors.consent}>
                    I'm 18 or older (or a parent/guardian submitting for a minor), and I agree to the{' '}
                    <Link to="/privacy" target="_blank" className="text-volt underline underline-offset-4">
                      Privacy Policy
                    </Link>
                    . I understand this is a request, not a confirmed booking.
                  </Checkbox>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <dl className="divide-y divide-paper/10 border-y border-paper/15">
                  {summary(v).map(([k, val]) => (
                    <div key={k} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-6">
                      <dt className="eyebrow pt-1 text-[11px] text-mute">{k}</dt>
                      <dd className="whitespace-pre-line break-words text-paper/90">{val}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  {['Coverage', 'Game details', 'Contact'].map((label, i) => (
                    <button key={label} type="button" onClick={() => go(i)} className="eyebrow inline-flex min-h-11 items-center gap-2 text-[11px] text-paper/70 hover:text-volt">
                      <Pencil aria-hidden className="size-3.5" /> Edit {label}
                    </button>
                  ))}
                </div>
                <p className="mt-6 border-l-2 border-volt pl-4 text-sm leading-relaxed text-paper/70">
                  Sending this request doesn't reserve the date. I'll reply personally to confirm availability, pricing, and details.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {dupeWarning && (
        <div role="alert" className="mt-8 border border-volt/40 bg-volt/[0.06] p-4 text-sm text-paper/85">
          It looks like you've already sent this exact request. Send it again anyway?
          <div className="mt-3 flex gap-4">
            <button type="button" onClick={() => submit(true)} className="eyebrow text-volt underline underline-offset-4">
              Yes, send again
            </button>
            <button type="button" onClick={() => setDupeWarning(false)} className="eyebrow text-paper/70">
              Cancel
            </button>
          </div>
        </div>
      )}

      {status === 'error' && submitError && (
        <div role="alert" className="mt-8 border border-[#ff8a7d]/50 bg-[#ff8a7d]/[0.08] p-4 text-sm text-paper/90">
          <strong className="font-semibold text-[#ff8a7d]">Your request was not sent.</strong> {submitError}
        </div>
      )}

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-paper/15 pt-6">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="eyebrow inline-flex min-h-12 items-center gap-2 text-paper/80 hover:text-volt">
            <ArrowLeft aria-hidden className="size-4" /> Back
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={status === 'sending'}
          aria-busy={status === 'sending'}
          className="group inline-flex min-h-14 items-center gap-3 bg-volt px-7 font-display text-base font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-70"
        >
          {status === 'sending' ? (
            <>
              <LoaderCircle aria-hidden className="size-5 animate-spin" /> Sending…
            </>
          ) : step < 3 ? (
            <>
              Next <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
            </>
          ) : (
            <>
              Send request <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
