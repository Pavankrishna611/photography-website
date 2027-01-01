import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import {
  buildWhatsAppLink,
  buildWhatsAppMessage,
  emptyEnquiry,
  enquiryCopy,
  eventTypeLabel,
  eventTypes,
  formatEventDate,
  isValidEventDate,
  isValidPhone,
  submitEnquiry,
} from '../content/enquiry'
import type { EnquiryDetails } from '../content/enquiry'
import { useLiveContent } from '../lib/contentStore'
import { useReducedMotion } from '../hooks/useReducedMotion'
import FoldText from './FoldText'
import SpotlightCard from './SpotlightCard'

/** Chapter 09 — Enquiry & Booking. */
export function EnquiryChapter() {
  return <Enquiry />
}

type FieldKey = keyof EnquiryDetails
type FieldErrors = Partial<Record<FieldKey, string>>
type Status = 'idle' | 'sending' | 'ready' | 'sent' | 'error'
type CopyState = 'idle' | 'ok' | 'fail'

const FIELD_ORDER: FieldKey[] = ['name', 'phone', 'eventType', 'eventDate', 'location', 'message']

/** Name and phone are required. A chosen date must not be in the past. */
function validate(values: EnquiryDetails): FieldErrors {
  const errors: FieldErrors = {}
  if (values.name.trim().length < 2) {
    errors.name = enquiryCopy.errors.name
  }
  if (!values.phone.trim()) {
    errors.phone = enquiryCopy.errors.phoneRequired
  } else if (!isValidPhone(values.phone)) {
    errors.phone = enquiryCopy.errors.phone
  }
  if (values.eventDate && !isValidEventDate(values.eventDate)) {
    errors.eventDate = enquiryCopy.errors.date
  }
  return errors
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
      <path
        d="M5 12h13M12.5 6.2L18.3 12l-5.8 5.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        d="M12 3.6a8.2 8.2 0 0 0-7 12.5L4 20.4l4.5-1a8.2 8.2 0 1 0 3.5-15.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 8.6c.2-.4.4-.4.6-.4h.4c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6.4.7 1.1 1.4 1.9 1.8.3.2.5.1.6 0l.5-.6c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .5-.2 1.2-.6 1.5-.4.3-.9.4-1.5.4-1 0-2.6-.5-4.1-1.9-1.4-1.3-2.1-2.8-2.2-3.8 0-.6.1-1.1.3-1.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
      <path
        d="M5 12.5l4.2 4.2L19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Chapter 09 — Enquiry & Booking.
 *
 * - Heading: YOUR STORY DESERVES TO BE CAPTURED.
 * - Enquiry form: Full Name*, Phone Number*, Event Type, Event Date,
 *   Event Location, Additional Message. All labels, options and messages
 *   come from src/content/enquiry.ts.
 * - No backend is connected: the form validates the details and then shows a
 *   "ready" confirmation that clearly says nothing has been sent or stored.
 *   It also shows the WhatsApp message with the entered details, ready to
 *   send once a number is configured.
 * - WhatsApp button: active only when `enquiryContact.whatsappNumber` holds a
 *   real number. With the placeholder it stays disabled and no link is made.
 * - Contact card: brand, location and coverage only. No invented phone,
 *   email, address, social links or hours.
 */
function Enquiry() {
  const reduced = useReducedMotion()
  const { settings } = useLiveContent()
  const rootRef = useRef<HTMLElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const confirmRef = useRef<HTMLDivElement>(null)

  const [values, setValues] = useState<EnquiryDetails>(emptyEnquiry)
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [attempted, setAttempted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [serverError, setServerError] = useState<string | null>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  const errors = useMemo(() => validate(values), [values])
  const today = useMemo(() => {
    // Keep the date field's minimum on today's date.
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')}`
  }, [])

  const waMessage = useMemo(
    () => buildWhatsAppMessage(values, settings.brandName),
    [values, settings.brandName],
  )
  const waLink = useMemo(
    () => buildWhatsAppLink(settings.whatsappNumber, waMessage),
    [settings.whatsappNumber, waMessage],
  )
  const waNumberMissing = waLink === null

  // Fade each marked block up as it enters the screen. Shown at once with
  // reduced motion or no IntersectionObserver.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (reduced || typeof IntersectionObserver === 'undefined') {
      for (const item of items) item.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    )
    for (const item of items) io.observe(item)
    return () => io.disconnect()
  }, [reduced])

  // Bring the confirmation panel into view and move focus to it.
  useEffect(() => {
    if (status !== 'ready' && status !== 'sent' && status !== 'error') return
    const panel = confirmRef.current
    if (!panel) return
    panel.focus({ preventScroll: true })
    panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  }, [status, reduced])

  // Reset the "Copied" note after a moment.
  useEffect(() => {
    if (copyState !== 'ok') return
    const timer = window.setTimeout(() => setCopyState('idle'), 2600)
    return () => window.clearTimeout(timer)
  }, [copyState])

  const showError = useCallback(
    (key: FieldKey) => (touched[key] || attempted ? errors[key] : undefined),
    [touched, attempted, errors],
  )

  const setField = useCallback(
    (key: FieldKey, value: string) => {
      setValues((current) => ({ ...current, [key]: value }))
      if (status !== 'idle') setStatus('idle')
      setServerError(null)
      if (copyState !== 'idle') setCopyState('idle')
    },
    [status, copyState],
  )

  const blurField = useCallback((key: FieldKey) => {
    setTouched((current) => ({ ...current, [key]: true }))
  }, [])

  const onFieldChange = useCallback(
    (key: FieldKey) => (value: string) => setField(key, value),
    [setField],
  )

  const resetForm = useCallback(() => {
    setValues(emptyEnquiry)
    setTouched({})
    setAttempted(false)
    setStatus('idle')
    setServerError(null)
    setCopyState('idle')
  }, [])

  const onSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (status === 'sending') return
      setAttempted(true)
      const found = validate(values)
      const firstKey = FIELD_ORDER.find((key) => found[key])
      if (firstKey) {
        const field = formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)
        field?.focus()
        return
      }
      setStatus('sending')
      setServerError(null)
      const result = await submitEnquiry(values)
      if (result.ok) {
        setCopyState('idle')
        setStatus(result.mode === 'server' ? 'sent' : 'ready')
      } else {
        setServerError(result.error ?? null)
        setStatus('error')
      }
    },
    [status, values],
  )

  const copyDetails = useCallback(async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        setCopyState('fail')
        return
      }
      await navigator.clipboard.writeText(waMessage)
      setCopyState('ok')
    } catch {
      setCopyState('fail')
    }
  }, [waMessage])

  const nextFocus = useCallback(() => {
    // After "Edit Details", put the cursor back in the first field.
    window.requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus()
    })
  }, [])

  const editDetails = useCallback(() => {
    setStatus('idle')
    setAttempted(false)
    setTouched({})
    setCopyState('idle')
    nextFocus()
  }, [nextFocus])

  const eventDateLabel = formatEventDate(values.eventDate)
  const eventTypeText = eventTypeLabel(values.eventType)
  const prepared = status === 'ready' || status === 'sent' || status === 'error'

  const waButton = (noteId: string) => {
    const className = 'enq-wa__cta'
    if (waLink) {
      return (
        <a className={className} href={waLink} target="_blank" rel="noopener noreferrer">
          <span>{enquiryCopy.whatsappCta}</span>
          <WhatsAppIcon />
        </a>
      )
    }
    return (
      <button type="button" className={`${className} is-pending`} disabled aria-describedby={noteId}>
        <span>{enquiryCopy.whatsappCta}</span>
        <WhatsAppIcon />
      </button>
    )
  }

  return (
    <section className="enq" id="enquiry" aria-labelledby="enq-title" ref={rootRef}>
      {/* 1. Section introduction */}
      <header className="enq-intro">
        <div className="enq-intro__inner">
          <h2 id="enq-title" className="enq-intro__title">
            <span className="enq-intro__line-fold">
              <FoldText
                text={enquiryCopy.titleLines[0]}
                foldStyle="paper"
                splitBy="char"
                hinge="top"
                trigger="scroll"
                foldAngle={92}
                duration={0.65}
                stagger={0.04}
                staggerFrom="start"
                ease="power3.out"
                hoverRefold={true}
                refoldRadius={140}
                refoldAngle={45}
                perspective={700}
                creaseShading={0.55}
                fontSize="inherit"
                fontWeight="inherit"
              />
            </span>{' '}
            <span className="enq-intro__line-fold enq-intro__line--gold">
              <FoldText
                text={enquiryCopy.titleLines[1]}
                foldStyle="paper"
                splitBy="char"
                hinge="top"
                trigger="scroll"
                foldAngle={92}
                duration={0.65}
                stagger={0.04}
                staggerFrom="start"
                ease="power3.out"
                hoverRefold={true}
                refoldRadius={140}
                refoldAngle={45}
                perspective={700}
                creaseShading={0.55}
                fontSize="inherit"
                fontWeight="inherit"
              />
            </span>
          </h2>

          <span
            className="enq-intro__rule enq-fade"
            style={{ '--d': '460ms' } as CSSProperties}
            data-reveal
            aria-hidden="true"
          />

          <p className="enq-intro__support">
            <FoldText
              text={enquiryCopy.support}
              foldStyle="paper"
              splitBy="word"
              hinge="top"
              trigger="scroll"
              foldAngle={92}
              duration={0.65}
              stagger={0.045}
              staggerFrom="start"
              ease="power3.out"
              hoverRefold={true}
              refoldRadius={140}
              refoldAngle={45}
              perspective={700}
              creaseShading={0.55}
              fontSize="inherit"
              fontWeight="inherit"
            />
          </p>
        </div>
      </header>

      {/* 2. Enquiry form + contact + WhatsApp */}
      <div className="enq-body">
        <div className="enq-body__inner">
          {/* ---------- Form / confirmation column ---------- */}
          <div className="enq-main" data-reveal>
            <SpotlightCard
              className="enq-spot enq-spot--form"
              theme="dark"
              spotlightColor="#e6c98f"
              intensity={0.14}
              spotlightSize={320}
              softness={0.72}
              shape="circle"
              borderGlow={0.72}
              proximity={90}
              smoothing={0.3}
              grain={0.05}
              flare
            >
            {!prepared && (
              <form
                ref={formRef}
                className="enq-form"
                noValidate
                onSubmit={onSubmit}
                aria-labelledby="enq-form-title"
              >
                <div className="enq-form__head">
                  <p className="enq-form__kicker">
                    <i aria-hidden="true" />
                    {enquiryCopy.formKicker}
                  </p>
                  <h3 id="enq-form-title" className="enq-form__title">
                    {enquiryCopy.formTitle}
                  </h3>
                  <p className="enq-form__note">{enquiryCopy.formNote}</p>
                </div>

                <div className="enq-fields">
                  {/* Full Name */}
                  <div className="enq-field">
                    <label className="enq-field__label" htmlFor="enq-name">
                      {enquiryCopy.labels.name}{' '}
                      <span className="enq-field__req" aria-hidden="true">
                        {enquiryCopy.requiredMark}
                      </span>
                    </label>
                    <input
                      id="enq-name"
                      name="name"
                      type="text"
                      className={`enq-field__input${showError('name') ? ' is-invalid' : ''}`}
                      value={values.name}
                      onChange={(event) => onFieldChange('name')(event.target.value)}
                      onBlur={() => blurField('name')}
                      placeholder={enquiryCopy.placeholders.name}
                      autoComplete="name"
                      maxLength={80}
                      required
                      aria-required="true"
                      aria-invalid={showError('name') ? true : undefined}
                      aria-describedby={showError('name') ? 'enq-name-error' : undefined}
                    />
                    <p className="enq-field__error" id="enq-name-error" role={showError('name') ? 'alert' : undefined}>
                      {showError('name') ?? ''}
                    </p>
                  </div>

                  {/* Phone Number */}
                  <div className="enq-field">
                    <label className="enq-field__label" htmlFor="enq-phone">
                      {enquiryCopy.labels.phone}{' '}
                      <span className="enq-field__req" aria-hidden="true">
                        {enquiryCopy.requiredMark}
                      </span>
                    </label>
                    <input
                      id="enq-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      className={`enq-field__input${showError('phone') ? ' is-invalid' : ''}`}
                      value={values.phone}
                      onChange={(event) => onFieldChange('phone')(event.target.value)}
                      onBlur={() => blurField('phone')}
                      placeholder={enquiryCopy.placeholders.phone}
                      autoComplete="tel"
                      maxLength={20}
                      required
                      aria-required="true"
                      aria-invalid={showError('phone') ? true : undefined}
                      aria-describedby={showError('phone') ? 'enq-phone-error' : undefined}
                    />
                    <p className="enq-field__error" id="enq-phone-error" role={showError('phone') ? 'alert' : undefined}>
                      {showError('phone') ?? ''}
                    </p>
                  </div>

                  {/* Event Type */}
                  <div className="enq-field">
                    <label className="enq-field__label" htmlFor="enq-event-type">
                      {enquiryCopy.labels.eventType}{' '}
                      <span className="enq-field__optional">{enquiryCopy.optional}</span>
                    </label>
                    <select
                      id="enq-event-type"
                      name="eventType"
                      className="enq-field__input enq-field__select"
                      value={values.eventType}
                      onChange={(event) => onFieldChange('eventType')(event.target.value)}
                    >
                      <option value="">{enquiryCopy.placeholders.eventType}</option>
                      {eventTypes.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <p className="enq-field__error" aria-hidden="true">
                      {''}
                    </p>
                  </div>

                  {/* Event Date */}
                  <div className="enq-field">
                    <label className="enq-field__label" htmlFor="enq-event-date">
                      {enquiryCopy.labels.eventDate}{' '}
                      <span className="enq-field__optional">{enquiryCopy.optional}</span>
                    </label>
                    <input
                      id="enq-event-date"
                      name="eventDate"
                      type="date"
                      className={`enq-field__input enq-field__date${showError('eventDate') ? ' is-invalid' : ''}`}
                      value={values.eventDate}
                      min={today}
                      onChange={(event) => onFieldChange('eventDate')(event.target.value)}
                      onBlur={() => blurField('eventDate')}
                      aria-invalid={showError('eventDate') ? true : undefined}
                      aria-describedby={showError('eventDate') ? 'enq-date-error' : undefined}
                    />
                    <p className="enq-field__error" id="enq-date-error" role={showError('eventDate') ? 'alert' : undefined}>
                      {showError('eventDate') ?? ''}
                    </p>
                  </div>

                  {/* Event Location */}
                  <div className="enq-field enq-field--full">
                    <label className="enq-field__label" htmlFor="enq-location">
                      {enquiryCopy.labels.location}{' '}
                      <span className="enq-field__optional">{enquiryCopy.optional}</span>
                    </label>
                    <input
                      id="enq-location"
                      name="location"
                      type="text"
                      className="enq-field__input"
                      value={values.location}
                      onChange={(event) => onFieldChange('location')(event.target.value)}
                      placeholder={enquiryCopy.placeholders.location}
                      autoComplete="address-level2"
                      maxLength={100}
                    />
                    <p className="enq-field__error" aria-hidden="true">
                      {''}
                    </p>
                  </div>

                  {/* Additional Message */}
                  <div className="enq-field enq-field--full">
                    <label className="enq-field__label" htmlFor="enq-message">
                      {enquiryCopy.labels.message}{' '}
                      <span className="enq-field__optional">{enquiryCopy.optional}</span>
                    </label>
                    <textarea
                      id="enq-message"
                      name="message"
                      className="enq-field__input enq-field__textarea"
                      value={values.message}
                      onChange={(event) => onFieldChange('message')(event.target.value)}
                      placeholder={enquiryCopy.placeholders.message}
                      rows={4}
                      maxLength={1200}
                    />
                    <p className="enq-field__error" aria-hidden="true">
                      {''}
                    </p>
                  </div>
                </div>

                <div className="enq-form__foot">
                  <button
                    type="submit"
                    className="enq-submit"
                    disabled={status === 'sending'}
                    aria-busy={status === 'sending' ? true : undefined}
                  >
                    <span>{status === 'sending' ? 'Checking your details…' : enquiryCopy.submitLabel}</span>
                    <ArrowIcon />
                  </button>
                  <p className="enq-form__submit-note">{enquiryCopy.submitNote}</p>
                </div>
              </form>
            )}

            {/* ---------- Confirmation state ---------- */}
            {prepared && (
              <div
                ref={confirmRef}
                className={`enq-ready${status === 'error' ? ' is-error' : ''}`}
                role="status"
                aria-live="polite"
                tabIndex={-1}
              >
                <div className="enq-ready__mark" aria-hidden="true">
                  {status === 'error' ? (
                    <svg viewBox="0 0 24 24" width="20" height="20" focusable="false">
                      <path
                        d="M12 7v6M12 16.6v.4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                  ) : (
                    <CheckIcon />
                  )}
                </div>

                <p className="enq-ready__kicker">{enquiryCopy.ready.kicker}</p>
                <h3 className="enq-ready__title">
                  {status === 'sent'
                    ? enquiryCopy.ready.sentTitle
                    : status === 'error'
                      ? enquiryCopy.ready.errorTitle
                      : enquiryCopy.ready.title}
                </h3>
                <p className="enq-ready__line">
                  {status === 'sent'
                    ? enquiryCopy.ready.sentLine
                    : status === 'error'
                      ? enquiryCopy.ready.errorLine
                      : enquiryCopy.ready.line}
                </p>

                {status === 'ready' && (
                  <>
                    <dl className="enq-ready__summary" aria-label={enquiryCopy.ready.summaryLabel}>
                      <div>
                        <dt>{enquiryCopy.labels.name}</dt>
                        <dd>{values.name.trim()}</dd>
                      </div>
                      <div>
                        <dt>{enquiryCopy.labels.phone}</dt>
                        <dd>{values.phone.trim()}</dd>
                      </div>
                      {eventTypeText && (
                        <div>
                          <dt>{enquiryCopy.labels.eventType}</dt>
                          <dd>{eventTypeText}</dd>
                        </div>
                      )}
                      {eventDateLabel && (
                        <div>
                          <dt>{enquiryCopy.labels.eventDate}</dt>
                          <dd>{eventDateLabel}</dd>
                        </div>
                      )}
                      {values.location.trim() && (
                        <div>
                          <dt>{enquiryCopy.labels.location}</dt>
                          <dd>{values.location.trim()}</dd>
                        </div>
                      )}
                      {values.message.trim() && (
                        <div className="enq-ready__summary-full">
                          <dt>{enquiryCopy.labels.message}</dt>
                          <dd>{values.message.trim()}</dd>
                        </div>
                      )}
                    </dl>

                    <div className="enq-ready__preview-box">
                      <p className="enq-ready__preview-label">{enquiryCopy.ready.previewLabel}</p>
                      <pre className="enq-ready__preview">{waMessage}</pre>
                    </div>

                    <div className="enq-ready__wa">
                      {waButton('enq-wa-pending-confirm')}
                      {waNumberMissing && (
                        <p className="enq-wa__note" id="enq-wa-pending-confirm">
                          {enquiryCopy.whatsappPendingNote}
                          <span className="enq-wa__placeholder">
                            {enquiryCopy.whatsappPlaceholderLabel}: {settings.whatsappNumber}
                          </span>
                        </p>
                      )}
                    </div>
                  </>
                )}

                {status === 'error' && serverError && (
                  <p className="enq-ready__server">{serverError}</p>
                )}

                <div className="enq-ready__actions">
                  {status !== 'sent' && (
                    <button type="button" className="enq-ghost" onClick={copyDetails}>
                      <span>{copyState === 'ok' ? enquiryCopy.ready.copiedLabel : enquiryCopy.ready.copyLabel}</span>
                      {copyState === 'ok' && <CheckIcon />}
                    </button>
                  )}
                  <button type="button" className="enq-ghost" onClick={status === 'sent' ? resetForm : editDetails}>
                    <span>                      {status === 'sent' ? enquiryCopy.ready.newLabel : enquiryCopy.ready.editLabel}</span>
                  </button>
                </div>
                {copyState === 'fail' && (
                  <p className="enq-ready__copy-note" role="alert">
                    {enquiryCopy.ready.copyFailedLabel}
                  </p>
                )}
              </div>
            )}
            </SpotlightCard>
          </div>

          {/* ---------- Contact + WhatsApp column ---------- */}
          <aside className="enq-aside">
            <section className="enq-card-wrap" aria-labelledby="enq-contact-name" data-reveal>
              <SpotlightCard
                className="enq-spot enq-card enq-contact"
                theme="dark"
                spotlightColor="#e6c98f"
                intensity={0.18}
                spotlightSize={260}
                softness={0.7}
                shape="circle"
                borderGlow={0.75}
                proximity={90}
                smoothing={0.3}
                grain={0.05}
                flare
              >
                <p className="enq-card__kicker">
                  <i aria-hidden="true" />
                  {enquiryCopy.contactKicker}
                </p>
                <h3 id="enq-contact-name" className="enq-contact__name">
                  {settings.brandName}
                </h3>
                <span className="enq-contact__rule" aria-hidden="true" />
                <dl className="enq-contact__list">
                  <div>
                    <dt>{enquiryCopy.contactLabels.location}</dt>
                    <dd>{settings.location}</dd>
                  </div>
                  <div>
                    <dt>{enquiryCopy.contactLabels.coverage}</dt>
                    <dd>{settings.coverage}</dd>
                  </div>
                </dl>
              </SpotlightCard>
            </section>

            <section className="enq-card-wrap" aria-labelledby="enq-wa-title" data-reveal>
              <SpotlightCard
                className="enq-spot enq-card enq-wa"
                theme="dark"
                spotlightColor="#e6c98f"
                intensity={0.18}
                spotlightSize={260}
                softness={0.7}
                shape="circle"
                borderGlow={0.75}
                proximity={90}
                smoothing={0.3}
                grain={0.05}
                flare
              >
                <p className="enq-card__kicker">
                  <i aria-hidden="true" />
                  {enquiryCopy.whatsappKicker}
                </p>
                <h3 id="enq-wa-title" className="enq-wa__title">
                  {enquiryCopy.whatsappTitle}
                </h3>
                <p className="enq-wa__line">{enquiryCopy.whatsappLine}</p>
                {waButton('enq-wa-pending-aside')}
                {waNumberMissing && (
                  <p className="enq-wa__note" id="enq-wa-pending-aside">
                    {enquiryCopy.whatsappPendingNote}
                    <span className="enq-wa__placeholder">
                      {enquiryCopy.whatsappPlaceholderLabel}: {settings.whatsappNumber}
                    </span>
                  </p>
                )}
              </SpotlightCard>
            </section>
          </aside>
        </div>
      </div>
    </section>
  )
}
