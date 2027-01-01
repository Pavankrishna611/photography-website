import { isSupabaseConfigured, supabase } from '../lib/supabase'

/**
 * Chapter 09 — Enquiry & Booking.
 *
 * EVERYTHING FOR THIS CHAPTER LIVES IN THIS FILE:
 *   - `enquiryContact`  brand, location, coverage, WhatsApp number, and the
 *                       optional contact fields that are not provided yet.
 *   - `eventTypes`      the Event Type dropdown options.
 *   - `enquiryCopy`     every heading, label, hint and message on screen.
 *   - `enquiryBackend`  the switch for a future backend.
 *
 * A future admin dashboard can edit any of these values (or load the same
 * shapes from a database / CMS) without touching a component.
 *
 * WHAT IS NOT SET YET:
 *   - WhatsApp number: still the placeholder `WHATSAPP_NUMBER_TO_BE_ADDED`.
 *     Until a real number is added, the WhatsApp button stays disabled and
 *     no WhatsApp link is created.
 *   - No backend is connected. The form validates the details and shows a
 *     ready-to-send confirmation, but nothing is sent or stored.
 *   - Phone, email, studio address, social links and business hours are all
 *     `null` / empty. No placeholder contact details are invented or shown.
 */
export type EventTypeOption = {
  /** Stable unique key (can become a database id). */
  id: string
  /** Text shown in the Event Type dropdown. */
  label: string
}

export type EnquiryDetails = {
  name: string
  phone: string
  /** Event type id from `eventTypes`; '' = not chosen. */
  eventType: string
  /** ISO date 'YYYY-MM-DD' from the date field; '' = not chosen. */
  eventDate: string
  location: string
  message: string
}

export type EnquiryBackend = {
  /** Set to `true` and add an `endpoint` to send enquiries to a server. */
  enabled: boolean
  /** Full URL that accepts a JSON POST with an `EnquiryDetails` body. */
  endpoint: string | null
  method: 'POST'
}

export type SocialLink = { id: string; label: string; url: string }

export const enquiryContact = {
  brandName: 'Justin Dev Photography',
  location: 'Rajamahendravaram, Andhra Pradesh',
  coverage: 'Andhra Pradesh & Telangana',
  /**
   * WhatsApp number in international format: country code + number, digits
   * only (for example '919876543210'). Replace the placeholder to activate
   * the WhatsApp button and its pre-filled message.
   */
  whatsappNumber: 'WHATSAPP_NUMBER_TO_BE_ADDED',
  /* Not provided yet. Keep `null` until the real details are confirmed. */
  phone: null as string | null,
  email: null as string | null,
  studioAddress: null as string | null,
  hours: null as string | null,
  social: [] as SocialLink[],
}

/**
 * Future backend hook-up: set `enabled: true` and `endpoint` to a real URL.
 * While it is disabled, the form never pretends that an enquiry was sent.
 */
export const enquiryBackend: EnquiryBackend = {
  enabled: false,
  endpoint: null,
  method: 'POST',
}

export const eventTypes: EventTypeOption[] = [
  { id: 'wedding', label: 'Wedding' },
  { id: 'pre-wedding-shoot', label: 'Pre-Wedding Shoot' },
  { id: 'engagement', label: 'Engagement' },
  { id: 'reception', label: 'Reception' },
  { id: 'couple-photography', label: 'Couple Photography' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'other-special-event', label: 'Other Special Event' },
]

export const enquiryCopy = {
  chapterLabel: '09',
  chapterName: 'Enquiry & Booking',
  eyebrow: 'Chapter 09 — Enquiry & Booking',
  transitionLabel: 'Chapter 09 — Enquiry & Booking',
  /* The heading is shown in capitals: "YOUR STORY DESERVES TO BE CAPTURED." */
  titleLines: ['Your Story Deserves', 'to Be Captured.'],
  support:
    "Planning a wedding, pre-wedding shoot or special celebration? Let's talk about how we can make your moments unforgettable.",

  formKicker: 'Enquiry Form',
  formTitle: 'Tell Us About Your Celebration',
  formNote: 'Fields marked * are required.',
  labels: {
    name: 'Full Name',
    phone: 'Phone Number',
    eventType: 'Event Type',
    eventDate: 'Event Date',
    location: 'Event Location',
    message: 'Additional Message',
  },
  placeholders: {
    name: 'Your full name',
    phone: '98765 43210',
    eventType: 'Select event type',
    location: 'City, town or venue',
    message: 'Your traditions, ideas, guest count, or anything you would like us to know…',
  },
  optional: 'Optional',
  requiredMark: '*',
  submitLabel: 'Prepare My Enquiry',
  submitNote: 'Nothing is sent yet. You can review your details first.',
  errors: {
    name: 'Please enter your full name.',
    phoneRequired: 'Please enter your phone number.',
    phone:
      'Enter a valid phone number with 10 digits. You can add the country code, for example +91 98765 43210.',
    date: 'Please choose today or a future date.',
  },

  contactKicker: 'Contact',
  contactLabels: {
    location: 'Location',
    coverage: 'Coverage',
  },

  whatsappKicker: 'WhatsApp Enquiry',
  whatsappTitle: 'Prefer to chat?',
  whatsappLine: 'Send your enquiry details directly on WhatsApp.',
  whatsappCta: 'Discuss Your Event on WhatsApp',
  whatsappPendingNote: 'WhatsApp booking will be active once the contact number is added.',
  whatsappPlaceholderLabel: 'WhatsApp number placeholder',

  ready: {
    kicker: 'Enquiry Ready',
    title: 'Your enquiry details are ready.',
    line: 'No enquiry has been sent yet. Online sending is not connected at the moment. Keep these details and send them on WhatsApp once it is active.',
    sentTitle: 'Thank you. Your enquiry has been sent.',
    sentLine: 'We will get back to you soon.',
    errorTitle: 'Your enquiry could not be sent.',
    errorLine: 'Please try again in a moment, or send your details on WhatsApp.',
    noBackendNote: 'Online sending is not connected yet.',
    summaryLabel: 'Your details',
    previewLabel: 'WhatsApp message preview',
    copyLabel: 'Copy Enquiry Details',
    copiedLabel: 'Copied to clipboard',
    copyFailedLabel: 'Copy is not available. Select the details above and copy them.',
    editLabel: 'Edit Details',
    newLabel: 'Start a New Enquiry',
  },
} as const

/* ------------------------------------------------------------------ */
/* Helpers — pure functions, also ready for a future backend / admin.  */
/* ------------------------------------------------------------------ */

export const emptyEnquiry: EnquiryDetails = {
  name: '',
  phone: '',
  eventType: '',
  eventDate: '',
  location: '',
  message: '',
}

/** The readable label for an event type id. */
export function eventTypeLabel(id: string): string {
  return eventTypes.find((option) => option.id === id)?.label ?? ''
}

/** Digits only: used for phone checks and WhatsApp links. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Sensible phone check:
 *   - only digits, spaces, +, -, dots and brackets are allowed
 *   - 10 digits: an Indian mobile number (starts with 6–9)
 *   - 11 digits: 0 + 10-digit mobile number
 *   - 12 digits: 91 + 10-digit mobile number
 *   - otherwise 11 to 13 digits are accepted (other country codes)
 */
export function isValidPhone(value: string): boolean {
  const text = value.trim()
  if (!text) return false
  if (!/^\+?[\d\s().-]+$/.test(text)) return false
  const digits = digitsOnly(text)
  if (digits.length === 10) return /^[6-9]/.test(digits)
  if (digits.length === 11 && digits.startsWith('0')) return /^[6-9]/.test(digits.slice(1))
  if (digits.length === 12 && digits.startsWith('91')) return /^[6-9]/.test(digits.slice(2))
  return digits.length >= 11 && digits.length <= 13
}

/** Today's date as 'YYYY-MM-DD' in the visitor's own time zone. */
export function todayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** An empty date is allowed. A chosen date must be valid and not in the past. */
export function isValidEventDate(value: string): boolean {
  if (!value) return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return value >= todayISO()
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** '2027-02-14' → '14 February 2027'. Anything else is returned as it is. */
export function formatEventDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  if (!year || month < 1 || month > 12 || !day) return value
  return `${day} ${MONTHS[month - 1]} ${year}`
}

/**
 * The WhatsApp message. It contains the details the visitor has entered and
 * leaves out the empty fields.
 */
export function buildWhatsAppMessage(
  details: EnquiryDetails,
  brandName: string = enquiryContact.brandName,
): string {
  const lines: string[] = [`Hello ${brandName},`, 'I would like to discuss my celebration.', '']
  if (details.name.trim()) lines.push(`Name: ${details.name.trim()}`)
  if (details.phone.trim()) lines.push(`Phone: ${details.phone.trim()}`)
  const type = eventTypeLabel(details.eventType)
  if (type) lines.push(`Event Type: ${type}`)
  if (details.eventDate) lines.push(`Event Date: ${formatEventDate(details.eventDate)}`)
  if (details.location.trim()) lines.push(`Event Location: ${details.location.trim()}`)
  if (details.message.trim()) lines.push(`Message: ${details.message.trim()}`)
  return lines.join('\n')
}

/**
 * `true` only when a real WhatsApp number has been configured. The placeholder
 * `WHATSAPP_NUMBER_TO_BE_ADDED` and anything shorter than 10 digits return
 * `false`, so no fake link can be created.
 */
export function isWhatsAppConfigured(number: string | null | undefined): boolean {
  if (!number) return false
  const digits = digitsOnly(number)
  return digits.length >= 10 && digits.length <= 15 && !/TO_BE_ADDED/i.test(number)
}

/**
 * Builds the WhatsApp link with the message pre-filled.
 * Returns `null` while the number is missing or is still the placeholder.
 */
export function buildWhatsAppLink(
  number: string | null | undefined,
  message: string,
): string | null {
  if (!isWhatsAppConfigured(number) || !number) return null
  return `https://wa.me/${digitsOnly(number)}?text=${encodeURIComponent(message)}`
}

export type EnquirySubmitResult = {
  ok: boolean
  /** 'local' = no backend connected, nothing left the browser. */
  mode: 'local' | 'server'
  error?: string
}

/**
 * Sends the enquiry to Supabase when configured, otherwise to the optional
 * `enquiryBackend` webhook. When neither is connected, it makes no network
 * request and returns `{ ok: true, mode: 'local' }`, so the form shows the
 * "ready" state and never claims that the enquiry was sent or stored.
 */
export async function submitEnquiry(details: EnquiryDetails): Promise<EnquirySubmitResult> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('enquiries').insert({
        name: details.name.trim(),
        phone: details.phone.trim(),
        event_type: details.eventType,
        event_type_label: eventTypeLabel(details.eventType),
        event_date: details.eventDate || null,
        location: details.location.trim(),
        message: details.message.trim(),
        status: 'new',
        source_page: typeof window !== 'undefined' ? window.location.href : '',
      })
      if (error) {
        return { ok: false, mode: 'server', error: error.message }
      }
      return { ok: true, mode: 'server' }
    } catch (error) {
      return {
        ok: false,
        mode: 'server',
        error: error instanceof Error ? error.message : 'Network error.',
      }
    }
  }

  const { enabled, endpoint, method } = enquiryBackend
  if (!enabled || !endpoint) {
    return { ok: true, mode: 'local' }
  }
  try {
    const response = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: details.name.trim(),
        phone: details.phone.trim(),
        eventType: details.eventType,
        eventTypeLabel: eventTypeLabel(details.eventType),
        eventDate: details.eventDate || null,
        location: details.location.trim(),
        message: details.message.trim(),
        page: typeof window !== 'undefined' ? window.location.href : '',
        submittedAt: new Date().toISOString(),
      }),
    })
    if (!response.ok) {
      return { ok: false, mode: 'server', error: `Server replied with ${response.status}.` }
    }
    return { ok: true, mode: 'server' }
  } catch (error) {
    return {
      ok: false,
      mode: 'server',
      error: error instanceof Error ? error.message : 'Network error.',
    }
  }
}
