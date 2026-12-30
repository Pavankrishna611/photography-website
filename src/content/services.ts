/**
 * Chapter 07 — The Seven Brass Lamps: Photography Services.
 *
 * ALL SEVEN SERVICE TITLES AND DESCRIPTIONS LIVE IN THIS FILE.
 * The visual components read everything from here — no service text is
 * hardcoded in a component. A future admin dashboard can add, edit, reorder
 * or remove a service by changing the `photographyServices` list (or by
 * loading the same shape from a database / CMS).
 *
 * One service = one object:
 *   - `id`          stable unique key (can become a database id)
 *   - `order`       position in the list and lamp number (1–7)
 *   - `title`       service name, shown in the panel, the rail and the lamp
 *   - `description` one or two short lines, shown on hover / tap
 *   - `detail`      longer note for the "Explore Service" panel.
 *                   `null` shows the short placeholder line instead.
 *   - `image`       optional image URL for the detail panel (local file or
 *                   CDN / storage URL). `null` shows a brass lamp glyph.
 *   - `imageAlt`    alt text for that image
 *   - `isPlaceholder` marks sample content, not final client copy
 *
 * No prices, packages, discounts or guarantees are stored or shown here.
 */
export type ServiceId =
  | 'wedding-photography'
  | 'cinematic-wedding-films'
  | 'pre-wedding-shoots'
  | 'engagement-photography'
  | 'reception-photography'
  | 'couple-portraits'
  | 'birthday-special-events'

export type Service = {
  /** Stable unique key. */
  id: ServiceId
  /** Lamp number and display order (1–7). */
  order: number
  title: string
  description: string
  /** Longer note for the Explore Service panel. `null` = not written yet. */
  detail: string | null
  /** Optional image URL for the detail panel. `null` = no image yet. */
  image: string | null
  imageAlt: string
  /** `true` = sample entry, not final client copy. */
  isPlaceholder: boolean
}

export const servicesCopy = {
  chapterLabel: '07',
  chapterName: 'Photography Services',
  eyebrow: 'Chapter 07 — Photography Services',
  /* Shown in capitals: "EVERY MOMENT. EVERY EMOTION. EVERY FRAME." */
  titleLines: ['Every Moment.', 'Every Emotion.', 'Every Frame.'],
  support:
    'From the first celebration to the final farewell, we capture the moments that become your forever memories.',
  transitionLabel: 'Chapter 07 — Photography Services',
  lampsLabel: 'Seven Lamps, Seven Services',
  stageLabel: 'Seven antique brass lamps — each lamp is one photography service',
  hoverHint: 'Point to a lamp to see its service',
  tapHint: 'Tap a lamp to see its service',
  fallbackHint: 'Choose a lamp',
  railLabel: 'Photography services',
  panelKicker: 'Service',
  exploreLabel: 'Explore Service',
  closeLabel: 'Close details',
  detailKicker: 'Explore Service',
  detailPlaceholder: 'Full details for this service will be added soon.',
  note: 'Seven lamps. Seven stories.',
} as const

export const photographyServices: Service[] = [
  {
    id: 'wedding-photography',
    order: 1,
    title: 'Wedding Photography',
    description: 'Beautifully captured wedding rituals, emotions and celebrations.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
  {
    id: 'cinematic-wedding-films',
    order: 2,
    title: 'Cinematic Wedding Films',
    description: 'Wedding stories captured through cinematic filmmaking.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
  {
    id: 'pre-wedding-shoots',
    order: 3,
    title: 'Pre-Wedding Shoots',
    description: 'Romantic and creative couple photography.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
  {
    id: 'engagement-photography',
    order: 4,
    title: 'Engagement Photography',
    description: 'Preserving the excitement of your special beginning.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
  {
    id: 'reception-photography',
    order: 5,
    title: 'Reception Photography',
    description: 'Capturing elegant celebrations and unforgettable moments.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
  {
    id: 'couple-portraits',
    order: 6,
    title: 'Couple Portraits',
    description: 'Natural, expressive portraits of two people together.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
  {
    id: 'birthday-special-events',
    order: 7,
    title: 'Birthday & Special Events',
    description: 'Memories from birthdays, family gatherings and special occasions.',
    detail: null,
    image: null,
    imageAlt: '',
    isPlaceholder: true,
  },
]

/** Seven lamps: the count is taken from the service list. */
export const lampCount = photographyServices.length
