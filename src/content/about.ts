/**
 * Chapter 08 — About Justin Dev Photography.
 *
 * EVERY IMAGE HERE IS A PLACEHOLDER.
 * They are temporary images for layout preview only. They are NOT photographs
 * of real celebrations, couples or projects by Justin Dev Photography.
 * No real client, venue, couple or event is named or implied.
 *
 * Files: /public/media/about/ (all stored locally)
 *   about-camera.jpg   — temporary placeholder (AI-generated image)
 *   about-lens.jpg     — temporary placeholder (AI-generated image)
 *
 * All copy and media live in this one file, so a future admin dashboard can
 * edit, replace or reorder content without touching code:
 *   - one visual = one object in `aboutVisuals`
 *   - `id` is a stable key (can become a database id)
 *   - `src` is a plain URL (can point to a CDN / media storage)
 *   - `isPlaceholder` marks temporary media; set it to `false` for real work
 *
 * To replace a placeholder with a real photo:
 *   1. Put the photo in /public/media/about/ with the same file name (or edit
 *      `src` below).
 *   2. Update `width` and `height` to the pixel size of the new file.
 *   3. Update `alt`, `title`, `caption` and `kicker`.
 *   4. Set `isPlaceholder: false`.
 * The frame keeps a fixed aspect ratio (`layout.ratio`) and crops the photo
 * to fit with `object-fit: cover`.
 *
 * No personal biography, years in business, awards, team size, client numbers,
 * studio address or contact details are stored here.
 */
export type AboutVisualId =
  | 'camera'
  | 'lens'
  | 'moments'
  | 'candid'
  | 'ritual'
  | 'details'
  | 'behind-scenes'

export type AboutVisual = {
  /** Stable unique key. */
  id: AboutVisualId
  src: string
  /** Pixel size of the image file. */
  width: number
  height: number
  /** Small group label, shown above the title. */
  kicker: string
  title: string
  /** One short line under the title. */
  caption: string
  alt: string
  /** `true` = temporary placeholder, not Justin Dev Photography work. */
  isPlaceholder: boolean
  /**
   * Wide-screen editorial placement on a 12-column grid.
   * `start` = first column (1–12), `span` = columns used, `lift` = downward
   * offset in pixels, `ratio` = frame aspect ratio (width / height).
   * Phones and small tablets stack the visuals and ignore this.
   */
  layout: { start: number; span: number; lift: number; ratio: string }
  /** `true` = the one large main visual of the composition. */
  main?: boolean
}

export type AboutPrinciple = {
  id: string
  /** Display numeral: 01, 02, 03. */
  numeral: string
  title: string
  text: string
}

export const aboutCopy = {
  chapterLabel: '08',
  chapterName: 'About Justin Dev Photography',
  eyebrow: 'Chapter 08 — About Justin Dev Photography',
  transitionLabel: 'Chapter 08 — About Justin Dev Photography',
  /* The heading is shown in capitals: "BEHIND EVERY FRAME IS A STORY." */
  titleLines: ['Behind Every Frame', 'Is a Story.'],
  support:
    'Photography is more than capturing what we see. It is about preserving what we feel.',
  brandKicker: 'The Brand',
  /* Shown in capitals: "JUSTIN DEV PHOTOGRAPHY" */
  brandName: 'Justin Dev Photography',
  brandQuote: 'The Art Behind Every Frame',
  story: [
    'Every celebration has its own emotions, traditions and unforgettable moments. Our approach is to capture those moments naturally and transform them into timeless photographs and cinematic memories.',
    'From intimate details to grand celebrations, every frame deserves creativity, care and attention.',
  ],
  editorial: {
    kicker: 'The Craft',
    eyebrow: 'Through the Lens',
    title: 'A Closer Look at the Craft',
    line: 'The camera, the details, the people and the quiet seconds in between — all of it belongs to the story.',
    note: 'Placeholder imagery — not Justin Dev Photography client work',
    placeholderTag: 'Placeholder',
    openLabel: 'Open visual',
  },
  philosophy: {
    eyebrow: 'Our Philosophy',
    title: 'The Art Behind Every Frame',
  },
  location: {
    eyebrow: 'Location & Coverage',
    basedLabel: 'Based in',
    based: 'Rajamahendravaram, Andhra Pradesh',
    coverLabel: 'Available across',
    cover: 'Andhra Pradesh & Telangana',
    visualLabel: 'A gold location pin on a stylised river map of Andhra Pradesh',
  },
  viewerMark: 'Placeholder image — not client work',
  next: {
    eyebrow: 'Next Chapter — Enquiry & Booking',
    title: "Let's Create Something Beautiful Together.",
    line: 'Every beautiful celebration begins with a simple conversation.',
    hint: 'Continue the journey',
  },
} as const

const altNote = ' Placeholder image — not a Justin Dev Photography project.'
const place = (start: number, span: number, lift: number, ratio: string) => ({
  start,
  span,
  lift,
  ratio,
})

export const aboutVisuals: AboutVisual[] = [
  {
    id: 'camera',
    src: '/media/about/about-camera.jpg',
    width: 1184,
    height: 880,
    kicker: 'The Craft',
    title: 'The Camera',
    caption: 'The instrument behind every frame.',
    alt:
      'A silver and black professional camera with a large lens rests on a dark teak table in warm golden light, with soft reflections on the polished wood.' +
      altNote,
    isPlaceholder: true,
    layout: place(1, 7, 0, '16 / 11'),
    main: true,
  },
  {
    id: 'lens',
    src: '/media/about/about-lens.jpg',
    width: 1184,
    height: 880,
    kicker: 'The Lens',
    title: 'A Closer Look',
    caption: 'Glass that holds light, and the feeling inside it.',
    alt:
      'A macro close-up of a camera lens front element with a brass ring, its glass reflecting warm amber and soft gold light against a black background.' +
      altNote,
    isPlaceholder: true,
    layout: place(8, 5, 76, '4 / 3'),
  },
]

export const aboutPhilosophy: AboutPrinciple[] = [
  {
    id: 'emotion-first',
    numeral: '01',
    title: 'Emotion First',
    text: 'Preserve genuine expressions and meaningful moments rather than forcing every moment.',
  },
  {
    id: 'every-detail-matters',
    numeral: '02',
    title: 'Every Detail Matters',
    text: 'From wedding rituals to the smallest details, give every meaningful element attention.',
  },
  {
    id: 'memories-that-last',
    numeral: '03',
    title: 'Memories That Last',
    text: 'Create photographs and films that allow people to relive their celebrations for years to come.',
  },
]
