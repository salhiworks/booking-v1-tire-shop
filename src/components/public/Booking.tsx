import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Loader2, Phone, RotateCw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useBusiness, useBusinessIdentity } from '@/hooks/useBusiness'
import { useBookingIntent } from '@/hooks/useBookingIntent'
import { businessNow, businessToday, dateKey } from '@/lib/businessTime'
import { openDays, slotsForDay, type Slot } from '@/lib/availability'
import { isOverlap, readableError } from '@/lib/dbErrors'
import { formatClock, formatDateKey, minutesOf, toDbTime } from '@/lib/time'
import { formatFee } from '@/lib/serviceFacts'
import { telHref } from '@/lib/links'
import { scrollThenFocus } from '@/lib/scrollFocus'
import { NOTES_MAX, validateDetails, type DetailErrors, type CustomerDetails } from '@/lib/validation'
import { SITE } from '@/config'
import { ServiceName } from '@/components/ServiceName'
import type { Service } from '@/types/database'
import { DayStrip, type DayOption } from './booking/DayStrip'
import { SetupNotice } from './booking/SetupNotice'

type Step = 1 | 2 | 3 | 'done'

const STEPS: { n: 1 | 2 | 3; label: string }[] = [
  { n: 1, label: 'Appointment' },
  { n: 2, label: 'Time' },
  { n: 3, label: 'Details' },
]

const EMPTY: CustomerDetails = { full_name: '', email: '', phone: '', notes: '' }

interface Receipt {
  service: Service
  date: string
  start: Date
  end: Date
  name: string
  email: string
  phone: string
}

export function Booking() {
  const { setup, services, hours, blocked, busy, settings, timeZone, reload, reloadBusy } = useBusiness()
  const { name: businessName, phone: businessPhone } = useBusinessIdentity()
  const { intent } = useBookingIntent()

  const [step, setStep] = useState<Step>(1)
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [startMin, setStartMin] = useState<number | null>(null)
  const [details, setDetails] = useState<CustomerDetails>(EMPTY)
  const [errors, setErrors] = useState<DetailErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  // Set only by the visitor's own step changes (Continue, Back, Request): bring the new step into view.
  const scrollToStep = useRef(false)

  const service = services.find((s) => s.id === serviceId) ?? null

  // Bookable days and their free times, on the business's clock.
  const days: DayOption[] = useMemo(() => {
    if (!timeZone || !service || busy.status !== 'ready') return []
    const now = businessNow(timeZone)
    return openDays(hours, blocked, businessToday(timeZone), SITE.bookableDays)
      .filter((d) => dateKey(d) <= busy.to)
      .map((d) => ({
        day: d,
        key: dateKey(d),
        free: slotsForDay({ day: d, service, hours, blocked, busy: busy.slots, settings, now }).length,
      }))
  }, [timeZone, service, busy, hours, blocked, settings])

  const slots: Slot[] = useMemo(() => {
    if (!timeZone || !service || !day || busy.status !== 'ready') return []
    const d = days.find((x) => x.key === day)
    if (!d) return []
    return slotsForDay({ day: d.day, service, hours, blocked, busy: busy.slots, settings, now: businessNow(timeZone) })
  }, [timeZone, service, day, days, busy, hours, blocked, settings])

  const slot = slots.find((s) => minutesOf(s.start) === startMin) ?? null

  // Pick the first day with free times once the times are known (or when the appointment changes).
  useEffect(() => {
    if (step !== 2 || !days.length) return
    const current = days.find((d) => d.key === day)
    if (!current || current.free === 0) {
      const first = days.find((d) => d.free > 0)
      setDay(first ? first.key : null)
    }
  }, [step, days, day])

  // A chosen time that is no longer free is dropped (for example after the busy times refresh).
  useEffect(() => {
    if (startMin !== null && busy.status === 'ready' && day && !slot && days.length) setStartMin(null)
  }, [startMin, busy.status, day, slot, days.length])

  // "Book" on an appointment elsewhere on the page.
  useEffect(() => {
    if (!intent) return
    setNotice(null)
    setReceipt(null)
    let next: Step = serviceId ? step : 1
    if (intent.serviceId && services.some((s) => s.id === intent.serviceId)) {
      setServiceId(intent.serviceId)
      setDay(intent.date ?? null)
      setStartMin(intent.startMinutes ?? null)
      next = intent.startMinutes !== undefined ? 3 : 2
    }
    // A "Book" press is the visitor's own action: bring the step card (date heading and first times)
    // into view, then focus the step heading. If the step stays the same, do it now.
    if (next === step) {
      scrollThenFocus(cardRef.current, headingRef.current)
    } else {
      moveFocus.current = true
      scrollToStep.current = true
      setStep(next)
    }
    // Only react to a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent?.nonce])

  // Move focus to the new step's heading so keyboard and screen-reader users follow along. When the
  // visitor changed the step themselves, first scroll the step card to the top of the screen (below the
  // sticky header, via scroll-margin), so the new step is in view on phones too. Never on first load.
  useEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false
      if (scrollToStep.current) {
        scrollToStep.current = false
        scrollThenFocus(cardRef.current, headingRef.current)
      } else {
        headingRef.current?.focus({ preventScroll: true })
      }
    }
  }, [step])

  const go = (s: Step) => {
    moveFocus.current = true
    scrollToStep.current = true
    setStep(s)
  }

  const chooseService = (id: string) => {
    if (id !== serviceId) {
      setServiceId(id)
      setStartMin(null)
    }
    setNotice(null)
    go(2)
  }

  const update = (field: keyof CustomerDetails) => (e: { target: { value: string } }) => {
    const value = e.target.value
    setDetails((d) => ({ ...d, [field]: value }))
    if (errors[field]) setErrors((x) => ({ ...x, [field]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!service || !day || !slot || submitting) return
    const found = validateDetails(details)
    setErrors(found)
    const firstBad = (['full_name', 'email', 'phone', 'notes'] as const).find((k) => found[k])
    if (firstBad) {
      // Focus the first field to fix. If it or its label is hidden (under the sticky header or below
      // the fold), scroll it into view first: the input's scroll-margin clears the header and leaves
      // room for its label, so the field is never obscured (WCAG 2.4.11 Focus Not Obscured).
      const field = document.getElementById(`bk-${firstBad}`)
      const label = document.querySelector<HTMLElement>(`label[for="bk-${firstBad}"]`)
      if (field) {
        const top = (label ?? field).getBoundingClientRect().top
        const bottom = field.getBoundingClientRect().bottom
        const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
        if (top < header + 8 || bottom > window.innerHeight) scrollThenFocus(field)
        else field.focus({ preventScroll: true })
      }
      return
    }
    setSubmitting(true)
    setNotice(null)
    const start = minutesOf(slot.start)
    // Insert only — visitors may send a request but never read bookings back.
    const { error } = await supabase.from('appointments').insert({
      full_name: details.full_name.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
      service_id: service.id,
      appointment_date: day,
      start_time: toDbTime(start),
      end_time: toDbTime(start + service.duration_minutes),
      status: 'pending',
      notes: details.notes.trim() || null,
    })
    setSubmitting(false)
    if (error) {
      if (isOverlap(error)) {
        setNotice('That time was just booked. Please choose another time.')
        setStartMin(null)
        reloadBusy()
        go(2)
      } else {
        setNotice(readableError(error))
      }
      return
    }
    setReceipt({
      service,
      date: day,
      start: slot.start,
      end: slot.end,
      name: details.full_name.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
    })
    reloadBusy()
    go('done')
  }

  const startOver = () => {
    setReceipt(null)
    setDetails(EMPTY)
    setErrors({})
    setServiceId(null)
    setDay(null)
    setStartMin(null)
    setNotice(null)
    go(1)
  }

  const price = service ? formatFee(service.price) : null

  return (
    <section id="book" aria-labelledby="book-title" className="bk-section scroll-mt-24">
      <div className="wrap bk-pad">
        <div className="max-w-2xl">
          <h2 id="book-title" tabIndex={-1} className="bk-title outline-none">
            Book an appointment
          </h2>
          <p className="bk-intro">
            Three short steps. Your request stays pending until the shop confirms it.
          </p>
        </div>

        {setup === 'loading' ? (
          <div className="panel mt-10 p-6 sm:p-8" aria-busy="true">
            <span className="sr-only" role="status">
              Loading the booking form…
            </span>
            <div className="skeleton h-5 w-48" />
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="skeleton h-[76px]" />
              ))}
            </div>
          </div>
        ) : setup !== 'ready' ? (
          <SetupNotice state={setup} phone={businessPhone} onRetry={reload} />
        ) : services.length === 0 ? (
          <div className="panel mt-10 p-6 sm:p-8">
            <p className="text-[17px]">No appointments are open for online booking right now.</p>
            {businessPhone && (
              <a href={telHref(businessPhone)} className="btn-primary mt-5">
                <Phone size={17} aria-hidden="true" /> Call {businessPhone}
              </a>
            )}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div ref={cardRef} className="bk-card scroll-mt-[76px] lg:col-span-8">
              {step !== 'done' && (
                <ol className="bk-steps" aria-label="Booking steps">
                  {STEPS.map(({ n, label }) => {
                    const current = step === n
                    const complete = typeof step === 'number' && n < step
                    const inner = (
                      <>
                        <span
                          className={`bk-step-no tnum ${complete ? 'is-done' : ''}`}
                          aria-hidden="true"
                        >
                          {complete ? <Check size={14} strokeWidth={3} /> : n}
                        </span>
                        <span className={`text-[14px] ${current ? 'font-semibold text-ink' : 'text-ink-muted'}`}>
                          {label}
                          {current && <span className="sr-only"> (current step)</span>}
                          {complete && <span className="sr-only"> (done, go back to change)</span>}
                        </span>
                      </>
                    )
                    return (
                      <li
                        key={n}
                        aria-current={current ? 'step' : undefined}
                        className={`bk-step ${current ? 'is-current' : ''}`}
                      >
                        {complete ? (
                          <button
                            type="button"
                            onClick={() => go(n)}
                            className="bk-step-in w-full text-left"
                          >
                            {inner}
                          </button>
                        ) : (
                          <div className="bk-step-in">{inner}</div>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}

              {notice && step !== 'done' && (
                <div role="alert" className="mb-6 flex gap-3 border border-danger/30 bg-danger-soft px-4 py-3 text-[15px] text-danger">
                  <AlertCircle size={19} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <p className="font-semibold">{notice}</p>
                </div>
              )}

              <div key={String(step)} className="animate-fade">
                {step === 1 && (
                  <fieldset>
                    <legend className="contents">
                      <h3 ref={headingRef} tabIndex={-1} className="bk-step-title outline-none">
                        Which appointment would you like?
                      </h3>
                    </legend>
                    <div className="bk-choices">
                      {services.map((s, i) => {
                        const on = s.id === serviceId
                        const p = formatFee(s.price)
                        return (
                          <button
                            key={s.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => chooseService(s.id)}
                            className={`bk-choice ${on ? 'is-selected' : ''}`}
                          >
                            <span className="tnum pt-0.5 text-[15px] text-ink-muted" aria-hidden="true">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className="min-w-0">
                              <span className="block break-words text-[17px] font-semibold leading-snug text-ink">
                                <ServiceName name={s.name} />
                              </span>
                              <span className="tnum mt-1 block text-[14px] text-ink-muted">
                                <span className="whitespace-nowrap">{s.duration_minutes} min</span>
                                {p ? <span className="whitespace-nowrap"> · {p}</span> : null}
                              </span>
                            </span>
                            {/* A single choice, so a radio-style mark: a ring, filled with a dot when chosen. */}
                            <span
                              aria-hidden="true"
                              className={`bk-radio ${on ? 'is-on' : ''}`}
                            >
                              
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                )}

                {step === 2 && service && (
                  <div>
                    <h3 ref={headingRef} tabIndex={-1} className="bk-step-title outline-none">
                      Choose a date and time
                    </h3>
                    <p className="mt-1 text-[14px] sm:text-[15px] text-ink-muted">
                      <ServiceName name={service.name} /> · <span className="tnum whitespace-nowrap">{service.duration_minutes}&nbsp;min</span>. Times are the business’s local
                      time.
                    </p>
                    <div className="mt-5 sm:mt-6">
                      {busy.status === 'error' ? (
                        <div role="alert" className="border border-danger/30 bg-danger-soft p-4 text-danger">
                          <p className="font-semibold">We couldn’t load the available times. Please try again.</p>
                          <button type="button" onClick={reloadBusy} className="btn-secondary mt-3">
                            <RotateCw size={16} aria-hidden="true" /> Try again
                          </button>
                        </div>
                      ) : busy.status !== 'ready' ? (
                        <div aria-busy="true">
                          <span className="sr-only" role="status">
                            Loading available times…
                          </span>
                          <div className="flex gap-2 overflow-hidden">
                            {Array.from({ length: 7 }, (_, i) => (
                              <div key={i} className="skeleton h-[80px] w-[66px] shrink-0" />
                            ))}
                          </div>
                          <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {Array.from({ length: 8 }, (_, i) => (
                              <div key={i} className="skeleton h-12" />
                            ))}
                          </div>
                        </div>
                      ) : days.every((d) => d.free === 0) ? (
                        <div className="bg-band p-5">
                          <p className="font-semibold">There are no free times for this appointment in the next few weeks.</p>
                          <p className="mt-1 text-ink-muted">Please choose another appointment, or call and we’ll help.</p>
                        </div>
                      ) : (
                        <>
                          <DayStrip days={days} selected={day} onSelect={(k) => { setDay(k); setStartMin(null) }} />
                          <TimeGrid slots={slots} selected={startMin} onSelect={setStartMin} dayLabel={day ? formatDateKey(day) : ''} />
                        </>
                      )}
                    </div>
                    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <button type="button" onClick={() => go(1)} className="btn-quiet self-start">
                        <ArrowLeft size={17} aria-hidden="true" /> Change appointment
                      </button>
                      <button type="button" disabled={!slot} onClick={() => { setNotice(null); go(3) }} className="btn-primary h-[52px] px-8">
                        {slot ? `Continue with ${slot.label}` : 'Choose a time to continue'}
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && service && (
                  <form onSubmit={submit} noValidate>
                    <h3 ref={headingRef} tabIndex={-1} className="bk-step-title outline-none">
                      Your details
                    </h3>
                    <p className="mt-1 text-[15px] text-ink-muted">We only use these to confirm your appointment.</p>
                    {!slot && busy.status === 'ready' && (
                      <div role="alert" className="mt-5 border border-warn/30 bg-warn-soft p-4 text-warn">
                        <p className="font-semibold">That time is no longer free. Please choose another time.</p>
                        <button type="button" className="btn-secondary mt-3" onClick={() => go(2)}>
                          Choose another time
                        </button>
                      </div>
                    )}
                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Field id="bk-full_name" label="Full name" error={errors.full_name} className="sm:col-span-2">
                        <input
                          id="bk-full_name"
                          className="input"
                          value={details.full_name}
                          onChange={update('full_name')}
                          autoComplete="name"
                          maxLength={100}
                          aria-invalid={Boolean(errors.full_name)}
                          aria-describedby={errors.full_name ? 'bk-full_name-error' : undefined}
                        />
                      </Field>
                      <Field id="bk-email" label="Email" error={errors.email}>
                        <input
                          id="bk-email"
                          type="email"
                          inputMode="email"
                          className="input"
                          value={details.email}
                          onChange={update('email')}
                          autoComplete="email"
                          maxLength={254}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'bk-email-error' : undefined}
                        />
                      </Field>
                      <Field id="bk-phone" label="Phone" error={errors.phone}>
                        <input
                          id="bk-phone"
                          type="tel"
                          inputMode="tel"
                          className="input tnum"
                          value={details.phone}
                          onChange={update('phone')}
                          autoComplete="tel"
                          maxLength={40}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'bk-phone-error' : undefined}
                        />
                      </Field>
                      <Field
                        id="bk-notes"
                        label="Anything the shop should know? (optional)"
                        error={errors.notes}
                        hint="Helpful to know: year, make and model of the vehicle, and the tire size from the sidewall if you know it. Please don’t include payment details."
                        className="sm:col-span-2"
                      >
                        <textarea
                          id="bk-notes"
                          rows={3}
                          className="input resize-y"
                          value={details.notes}
                          onChange={update('notes')}
                          maxLength={NOTES_MAX}
                          aria-invalid={Boolean(errors.notes)}
                          aria-describedby={`bk-notes-hint${errors.notes ? ' bk-notes-error' : ''}`}
                        />
                      </Field>
                    </div>
                    <div className="mt-6 lg:hidden">
                      <Summary service={service} day={day} slot={slot} price={price} compact />
                    </div>
                    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <button type="button" onClick={() => go(2)} className="btn-quiet self-start">
                        <ArrowLeft size={17} aria-hidden="true" /> Change time
                      </button>
                      <button type="submit" disabled={submitting || !slot} className="btn-primary h-[52px] px-8">
                        {submitting ? (
                          <>
                            <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Sending…
                          </>
                        ) : (
                          'Request appointment'
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {step === 'done' && receipt && (
                  <div role="status">
                    <div className="bk-ok">
                      <CheckCircle2 size={26} aria-hidden="true" />
                    </div>
                    <h3 ref={headingRef} tabIndex={-1} className="bk-step-title mt-5 outline-none">
                      Booking request received
                    </h3>
                    <p className="mt-2 max-w-xl text-[17px] text-ink-muted">
                      Thank you, {receipt.name.split(' ')[0]}. Your appointment is pending until {businessName || 'the shop'}{' '}
                      confirms it. We’ll confirm by email or phone.
                    </p>
                    <dl className="bk-receipt">
                      <SummaryRow label="Appointment" value={<ServiceName name={receipt.service.name} />} />
                      <SummaryRow label="Date" value={formatDateKey(receipt.date)} />
                      <SummaryRow label="Time" value={`${formatClock(receipt.start)} – ${formatClock(receipt.end)}`} mono />
                      <SummaryRow label="Status" value="Pending confirmation" />
                      <SummaryRow label="We’ll contact you at" value={receipt.email} wide />
                    </dl>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <button type="button" onClick={startOver} className="btn-secondary">
                        Make another request
                      </button>
                      {businessPhone && (
                        <a href={telHref(businessPhone)} className="btn-quiet">
                          <Phone size={16} aria-hidden="true" /> Questions? Call {businessPhone}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="hidden lg:col-span-4 lg:block" aria-label="Your appointment">
              <div className="sticky top-24">
                {/* After a request is sent, the summary keeps showing what was requested. */}
                {step === 'done' && receipt ? (
                  <Summary
                    service={receipt.service}
                    day={receipt.date}
                    slot={{ start: receipt.start, end: receipt.end, label: '' }}
                    price={formatFee(receipt.service.price)}
                    sent
                  />
                ) : (
                  <Summary service={service} day={day} slot={slot} price={price} />
                )}
                {businessPhone && (
                  <p className="mt-4 px-1 text-[15px] text-ink-muted">
                    Prefer to arrange it by phone?{' '}
                    <a href={telHref(businessPhone)} className="tnum link inline-flex min-h-[44px] items-center">
                      Call {businessPhone}
                    </a>
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}

function Field({
  id,
  label,
  error,
  hint,
  className = '',
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

function TimeGrid({
  slots,
  selected,
  onSelect,
  dayLabel,
}: {
  slots: Slot[]
  selected: number | null
  onSelect: (m: number) => void
  dayLabel: string
}) {
  const groups = [
    { label: 'Morning', items: slots.filter((s) => s.start.getHours() < 12) },
    { label: 'Afternoon', items: slots.filter((s) => s.start.getHours() >= 12 && s.start.getHours() < 17) },
    { label: 'Evening', items: slots.filter((s) => s.start.getHours() >= 17) },
  ].filter((g) => g.items.length)

  return (
    <div className="mt-6">
      <p className="text-[15px] font-semibold text-ink">
        Time <span className="font-normal text-ink-muted">· {dayLabel}</span>
      </p>
      {slots.length === 0 ? (
        <p className="mt-3 bg-band px-4 py-3 text-ink-muted">No free times on this day. Please choose another date.</p>
      ) : (
        groups.map((g) => (
          <div key={g.label} className="mt-4" role="group" aria-label={`${g.label} times`}>
            <p className="caps mb-2 text-ink-muted">{g.label}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
              {g.items.map((s) => {
                const m = minutesOf(s.start)
                const on = m === selected
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onSelect(m)}
                    className={`bk-time tnum ${on ? 'is-selected' : ''}`}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

function SummaryRow({ label, value, wide = false, mono = false }: { label: string; value: ReactNode; wide?: boolean; mono?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="caps text-ink-muted">{label}</dt>
      <dd className={`mt-0.5 break-words font-semibold text-ink ${mono ? 'tnum' : ''}`}>{value}</dd>
    </div>
  )
}

function Summary({
  service,
  day,
  slot,
  price,
  compact = false,
  sent = false,
}: {
  service: Service | null
  day: string | null
  slot: Slot | null
  price: string | null
  compact?: boolean
  sent?: boolean
}) {
  const rows = [
    { label: 'Appointment', value: service ? <ServiceName name={service.name} /> : null, mono: false },
    { label: 'Date', value: day && service ? formatDateKey(day, compact ? 'short' : 'long') : null, mono: false },
    { label: 'Time', value: slot ? `${formatClock(slot.start)} – ${formatClock(slot.end)}` : null, mono: true },
    { label: 'Length', value: service ? <span className="whitespace-nowrap">{service.duration_minutes} min</span> : null, mono: true },
    { label: 'Price', value: service ? price ?? 'Not listed' : null, mono: Boolean(price) },
  ]
  return (
    <div className="bk-summary">
      <p className="bk-summary-head">{sent ? 'Your request' : 'Your appointment'}</p>
      <dl className="divide-y divide-line">
        {rows
          .filter((r) => !compact || r.value)
          .map((r) => (
            <div
              key={r.label}
              className={compact ? 'grid grid-cols-[5rem_minmax(0,1fr)] gap-3 px-4 py-2.5' : 'flex justify-between gap-4 px-4 py-3'}
            >
              <dt className="text-[14px] text-ink-muted">{r.label}</dt>
              <dd
                className={`min-w-0 break-words text-[15px] ${r.value ? 'font-semibold text-ink' : 'text-ink-muted'} ${
                  r.value && r.mono ? 'tnum' : ''
                } ${compact ? '' : 'text-right'}`}
              >
                {r.value || (
                  <>
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">not chosen yet</span>
                  </>
                )}
              </dd>
            </div>
          ))}
      </dl>
      <p className="bk-summary-foot">
        {sent ? 'Sent. Pending until the shop confirms it.' : 'Pending until the shop confirms it.'}
      </p>
    </div>
  )
}
