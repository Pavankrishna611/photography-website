/**
 * Chapter 04 — The Grand Wedding Portfolio Gallery.
 *
 * EVERY IMAGE HERE IS A PLACEHOLDER.
 * They are temporary images for layout preview only. They are NOT photographs
 * of real weddings, couples or projects by Justin Dev Photography. No real
 * client, venue, couple or event is named or implied.
 *
 * Sources of the temporary files in /public/media/portfolio/:
 *   - ws-1…ws-4, pw-1…pw-3, cp-1 : AI-generated placeholder images.
 *   - cp-2…cp-4, en-1…en-3, wr-1…wr-4, rc-1…rc-3 : free stock photos from
 *     Pexels (https://www.pexels.com/license/), used only as temporary
 *     placeholders: 32878577, 30458567, 30155164, 39080849, 37438502,
 *     32379184, 29226160, 30169491, 29226154, 32309613, 33088102, 30902343,
 *     36248920.
 * All 21 files are different photographs and are stored locally.
 *
 * To replace one with real work:
 *   1. Put the real photo in /public/media/portfolio/ with the same file name
 *      (or edit `src` below).
 *   2. Update `width` and `height` to the pixel size of the new file.
 *   3. Update `alt` and `title`.
 *   4. Set `isPlaceholder: false` on the photo.
 * The frame uses the file's own aspect ratio, so faces and bodies are never
 * stretched or cropped. `layout` only moves the photo on the wide-screen grid.
 */
export type PortfolioCategoryId =
  | 'wedding-stories'
  | 'pre-wedding'
  | 'couple-portraits'
  | 'engagements'
  | 'wedding-rituals'
  | 'receptions'

export type PortfolioPhoto = {
  id: string
  src: string
  /** Pixel size of the image file. */
  width: number
  height: number
  /** Short, minimal label shown under the photo and in the viewer. */
  title: string
  category: PortfolioCategoryId
  alt: string
  isPlaceholder: boolean
  /**
   * Wide-screen editorial placement on a 12-column grid.
   * `start` = first column (1–12), `span` = columns used, `lift` = downward
   * offset in pixels. Phones and small tablets ignore this and stack photos.
   */
  layout: { start: number; span: number; lift: number }
}

export type PortfolioCategory = {
  id: PortfolioCategoryId
  label: string
  /** One short line for the category. */
  line: string
  photos: PortfolioPhoto[]
}

export const portfolio = {
  chapterLabel: '04',
  chapterName: 'Portfolio',
  eyebrow: 'Chapter 04 — Portfolio',
  /* The heading is shown in capitals: "STORIES, FRAME BY FRAME." */
  titleLines: ['Stories,', 'Frame by Frame.'],
  support: 'Every celebration has a story. Every photograph preserves a moment.',
  hint: 'Explore the collection',
  note: 'Placeholder imagery — not client work',
  viewerMark: 'Placeholder image — not client work',
  placeholderNotice:
    'PLACEHOLDER — temporary image for layout preview. Not a Justin Dev Photography project.',
  tabsLabel: 'Portfolio categories',
} as const

const altNote = ' Placeholder image — not a Justin Dev Photography project.'
const grid = (start: number, span: number, lift = 0) => ({ start, span, lift })

export const portfolioCategories: PortfolioCategory[] = [
  {
    id: 'wedding-stories',
    label: 'Wedding Stories',
    line: 'The Art of Togetherness',
    photos: [
      {
        id: 'ws-1',
        src: '/media/portfolio/ws-1.jpg',
        width: 1000,
        height: 743,
        title: 'Under the Mandap',
        category: 'wedding-stories',
        alt:
          'A South Indian bride and groom in silk wedding clothes stand under a wooden mandap with marigold garlands and brass lamps.' +
          altNote,
        isPlaceholder: true,
        layout: grid(1, 7),
      },
      {
        id: 'ws-2',
        src: '/media/portfolio/ws-2.jpg',
        width: 880,
        height: 1184,
        title: 'The Vow',
        category: 'wedding-stories',
        alt:
          'A South Indian bride and groom sit close together during a wedding ritual beside a small brass lamp flame.' +
          altNote,
        isPlaceholder: true,
        layout: grid(9, 4, 96),
      },
      {
        id: 'ws-3',
        src: '/media/portfolio/ws-3.jpg',
        width: 880,
        height: 1184,
        title: 'A Walk in Gold',
        category: 'wedding-stories',
        alt:
          'A South Indian bride and groom walk together as flower petals and garlands fall around them in golden light.' +
          altNote,
        isPlaceholder: true,
        layout: grid(2, 4, 0),
      },
      {
        id: 'ws-4',
        src: '/media/portfolio/ws-4.jpg',
        width: 1000,
        height: 743,
        title: 'With Every Blessing',
        category: 'wedding-stories',
        alt:
          'An older South Indian couple perform an aarti with brass lamps and marigold flowers at a wedding celebration.' +
          altNote,
        isPlaceholder: true,
        layout: grid(7, 5, 150),
      },
    ],
  },
  {
    id: 'pre-wedding',
    label: 'Pre-Wedding',
    line: 'Before the Vows',
    photos: [
      {
        id: 'pw-1',
        src: '/media/portfolio/pw-1.jpg',
        width: 880,
        height: 1184,
        title: 'Golden Hour',
        category: 'pre-wedding',
        alt:
          'An Indian couple stand close beside a calm river at golden hour, the woman in white with a mustard dupatta, the man in a golden kurta.' +
          altNote,
        isPlaceholder: true,
        layout: grid(1, 5, 0),
      },
      {
        id: 'pw-2',
        src: '/media/portfolio/pw-2.jpg',
        width: 1000,
        height: 743,
        title: 'The Courtyard',
        category: 'pre-wedding',
        alt:
          'An Indian couple in traditional clothes walk through an old South Indian palace courtyard with carved stone pillars.' +
          altNote,
        isPlaceholder: true,
        layout: grid(7, 6, 120),
      },
      {
        id: 'pw-3',
        src: '/media/portfolio/pw-3.jpg',
        width: 880,
        height: 1184,
        title: 'Quiet Laughter',
        category: 'pre-wedding',
        alt:
          'An Indian couple laugh together outdoors at dusk with warm string lights blurred behind them.' +
          altNote,
        isPlaceholder: true,
        layout: grid(4, 5, 0),
      },
    ],
  },
  {
    id: 'couple-portraits',
    label: 'Couple Portraits',
    line: 'Celebrating Every Moment',
    photos: [
      {
        id: 'cp-1',
        src: '/media/portfolio/cp-1.jpg',
        width: 1000,
        height: 1000,
        title: 'Together',
        category: 'couple-portraits',
        alt:
          'A close editorial portrait of a South Indian bride and groom leaning their heads together and smiling.' +
          altNote,
        isPlaceholder: true,
        layout: grid(1, 5, 0),
      },
      {
        id: 'cp-2',
        src: '/media/portfolio/cp-2.jpg',
        width: 1000,
        height: 667,
        title: 'Side by Side',
        category: 'couple-portraits',
        alt:
          'An Indian couple pose together in a garden, the woman in a coral-red silk saree and the man in a black suit with a bow tie.' +
          altNote,
        isPlaceholder: true,
        layout: grid(7, 6, 110),
      },
      {
        id: 'cp-3',
        src: '/media/portfolio/cp-3.jpg',
        width: 1000,
        height: 667,
        title: 'Close to You',
        category: 'couple-portraits',
        alt:
          'A man in a black suit and a woman in a red embroidered saree stand close with their eyes closed and foreheads touching.' +
          altNote,
        isPlaceholder: true,
        layout: grid(2, 6, 0),
      },
      {
        id: 'cp-4',
        src: '/media/portfolio/cp-4.jpg',
        width: 1000,
        height: 1503,
        title: 'Under the Lights',
        category: 'couple-portraits',
        alt:
          'An Indian couple sit close together in lilac and pink traditional outfits, their heads leaning together under soft lights.' +
          altNote,
        isPlaceholder: true,
        layout: grid(9, 4, 70),
      },
    ],
  },
  {
    id: 'engagements',
    label: 'Engagements',
    line: 'A Promise, Sealed in Gold',
    photos: [
      {
        id: 'en-1',
        src: '/media/portfolio/en-1.jpg',
        width: 1000,
        height: 667,
        title: 'The Ring',
        category: 'engagements',
        alt:
          'Close-up of a couple’s hands as they exchange gold rings at an engagement, with marigold garlands behind them.' +
          altNote,
        isPlaceholder: true,
        layout: grid(1, 7, 0),
      },
      {
        id: 'en-2',
        src: '/media/portfolio/en-2.jpg',
        width: 1000,
        height: 1250,
        title: 'A Promise',
        category: 'engagements',
        alt:
          'An engaged Indian couple stand close together outdoors with eyes closed, the woman in a mustard-yellow lehenga and the man in a dark green bandhgala.' +
          altNote,
        isPlaceholder: true,
        layout: grid(9, 4, 96),
      },
      {
        id: 'en-3',
        src: '/media/portfolio/en-3.jpg',
        width: 1000,
        height: 1503,
        title: 'With Garlands',
        category: 'engagements',
        alt:
          'A close portrait of a couple in traditional wedding attire: the bride in a red embroidered lehenga and the groom in a cream sherwani with a red turban.' +
          altNote,
        isPlaceholder: true,
        layout: grid(4, 5, 0),
      },
    ],
  },
  {
    id: 'wedding-rituals',
    label: 'Wedding Rituals',
    line: 'Sacred Vows, Timeless Light',
    photos: [
      {
        id: 'wr-1',
        src: '/media/portfolio/wr-1.jpg',
        width: 1000,
        height: 1333,
        title: 'Haldi',
        category: 'wedding-rituals',
        alt:
          'Close-up of a South Asian bride in yellow with turmeric on her face and hands during her haldi ceremony.' +
          altNote,
        isPlaceholder: true,
        layout: grid(1, 4, 0),
      },
      {
        id: 'wr-2',
        src: '/media/portfolio/wr-2.jpg',
        width: 1000,
        height: 1334,
        title: 'Sacred Fire',
        category: 'wedding-rituals',
        alt:
          'Close-up of a couple’s hands during a traditional Indian wedding ceremony beside a sacred fire.' +
          altNote,
        isPlaceholder: true,
        layout: grid(6, 5, 90),
      },
      {
        id: 'wr-3',
        src: '/media/portfolio/wr-3.jpg',
        width: 1000,
        height: 1333,
        title: 'The Blessing',
        category: 'wedding-rituals',
        alt:
          'An elder sprinkles flower petals over a seated bride in a yellow saree with a white flower garland.' +
          altNote,
        isPlaceholder: true,
        layout: grid(2, 4, 0),
      },
      {
        id: 'wr-4',
        src: '/media/portfolio/wr-4.jpg',
        width: 1000,
        height: 668,
        title: 'Garlands and Gold',
        category: 'wedding-rituals',
        alt:
          'A South Indian bride and groom in red and gold wedding attire stand together with flower garlands against a warm backdrop.' +
          altNote,
        isPlaceholder: true,
        layout: grid(7, 5, 110),
      },
    ],
  },
  {
    id: 'receptions',
    label: 'Receptions',
    line: 'Memories That Last Forever',
    photos: [
      {
        id: 'rc-1',
        src: '/media/portfolio/rc-1.jpg',
        width: 1000,
        height: 668,
        title: 'The Evening Stage',
        category: 'receptions',
        alt:
          'A South Indian bride and groom in traditional attire sit together at their evening wedding reception.' +
          altNote,
        isPlaceholder: true,
        layout: grid(2, 7, 0),
      },
      {
        id: 'rc-2',
        src: '/media/portfolio/rc-2.jpg',
        width: 1000,
        height: 1500,
        title: 'Evening Glow',
        category: 'receptions',
        alt:
          'A couple embrace at an evening reception, the woman in a teal embellished lehenga, surrounded by warm lights.' +
          altNote,
        isPlaceholder: true,
        layout: grid(9, 4, 90),
      },
      {
        id: 'rc-3',
        src: '/media/portfolio/rc-3.jpg',
        width: 1000,
        height: 667,
        title: 'The Celebration',
        category: 'receptions',
        alt:
          'A newlywed South Indian couple stand together at a night celebration: the bride in a red lehenga and the groom in a cream sherwani and turban.' +
          altNote,
        isPlaceholder: true,
        layout: grid(4, 6, 20),
      },
    ],
  },
]

/** First image shown on arrival — preloaded from index.html. */
export const firstPortfolioPhoto = portfolioCategories[0].photos[0]
