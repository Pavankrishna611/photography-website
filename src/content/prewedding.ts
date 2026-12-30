/**
 * Chapter 06 — Pre-Wedding & Couple Stories.
 *
 * EVERY IMAGE HERE IS A PLACEHOLDER.
 * They are temporary stock photos for layout preview only. They are NOT
 * photographs of real couples, weddings or projects by Justin Dev Photography.
 * No real client, venue, couple or event is named or implied.
 *
 * Files: /public/media/prewedding/pw-1.jpg … pw-8.jpg
 * Source: free stock photos from Pexels (https://www.pexels.com/license/),
 * used only as temporary placeholders:
 *   pw-1 → 36817136   pw-2 → 32792634   pw-3 → 36967370   pw-4 → 32792654
 *   pw-5 → 32878576   pw-6 → 36806842   pw-7 → 36817144   pw-8 → 36967368
 * All 8 files are different photographs and are stored locally.
 *
 * All media and copy live in this one file, apart from the UI components, so a
 * future admin dashboard can add, replace or delete photos without touching
 * code:
 *   - one photo = one object in `preWeddingPhotos`
 *   - `id` is a stable, unique key (can become a database id)
 *   - `category` is the link to the collection (can become a foreign key)
 *   - `src` is a plain URL (can point to a CDN / media storage)
 *   - `isPlaceholder` marks temporary media; set it to `false` for real work
 *   - `layout` and `parallax` only control the wide-screen editorial grid
 *
 * To replace a placeholder with a real photo:
 *   1. Put the photo in /public/media/prewedding/ with the same file name
 *      (or edit `src` below).
 *   2. Update `width` and `height` to the pixel size of the new file.
 *   3. Update `alt`, `title` and `caption`.
 *   4. Set `isPlaceholder: false` on the photo.
 * The frame uses the file's own aspect ratio, so faces and bodies are never
 * stretched or cropped.
 */
export type PreWeddingCategoryId =
  | 'romantic-portraits'
  | 'traditional'
  | 'riverside'
  | 'sunset-silhouettes'
  | 'candid'
  | 'outdoor-shoots'

export type PreWeddingPhoto = {
  /** Stable unique key. */
  id: string
  src: string
  /** Pixel size of the image file. Sets the frame aspect ratio. */
  width: number
  height: number
  title: string
  caption: string
  category: PreWeddingCategoryId
  alt: string
  /** `true` = temporary placeholder, not client work. */
  isPlaceholder: boolean
  /**
   * Wide-screen editorial placement on a 12-column grid.
   * `start` = first column (1–12), `span` = columns used, `lift` = downward
   * offset in pixels, `parallax` = maximum drift in pixels on scroll.
   * Phones and small tablets stack the photos and ignore this.
   */
  layout: { start: number; span: number; lift: number; parallax: number }
  /** `true` = the one large main photo of the story. */
  main?: boolean
}

export type PreWeddingCategory = {
  id: PreWeddingCategoryId
  label: string
}

export const preWeddingCopy = {
  chapterLabel: '06',
  chapterName: 'Pre-Wedding & Couple Stories',
  eyebrow: 'Chapter 06 — Pre-Wedding & Couple Stories',
  /* The heading is shown in capitals: "A LOVE STORY, BEFORE THE FOREVER." */
  titleLines: ['A Love Story,', 'Before the Forever.'],
  support:
    'Every beautiful journey begins with a moment. We turn those moments into memories that last a lifetime.',
  hint: 'Wander into the story',
  transitionLabel: 'Chapter 06 — Pre-Wedding & Couple Stories',
  storyLabel: 'Pre-wedding and couple story photographs',
  openLabel: 'Open photograph',
  note: 'Placeholder imagery — not client work',
  viewerMark: 'Placeholder image — not client work',
  next: {
    eyebrow: 'Next Chapter',
    title: 'Photography Services',
    line: 'The story continues — with the collections that capture your celebration.',
    hint: 'Continue the journey',
  },
} as const

const altNote = ' Placeholder image — not a Justin Dev Photography project.'
const place = (start: number, span: number, lift: number, parallax: number) => ({
  start,
  span,
  lift,
  parallax,
})

export const preWeddingCategories: PreWeddingCategory[] = [
  { id: 'romantic-portraits', label: 'Romantic Portraits' },
  { id: 'traditional', label: 'Traditional' },
  { id: 'riverside', label: 'Riverside' },
  { id: 'sunset-silhouettes', label: 'Sunset Silhouettes' },
  { id: 'candid', label: 'Candid Moments' },
  { id: 'outdoor-shoots', label: 'Cinematic Outdoor' },
]

export const preWeddingPhotos: PreWeddingPhoto[] = [
  {
    id: 'pw-1',
    src: '/media/prewedding/pw-1.jpg',
    width: 1400,
    height: 933,
    title: 'By the River, at Dusk',
    caption: 'Two silhouettes, one river, and the last light of the day.',
    category: 'sunset-silhouettes',
    alt:
      'A couple sit close together on a riverbank at sunset, seen as dark silhouettes against the orange sky, the river and a small town skyline behind them.' +
      altNote,
    isPlaceholder: true,
    layout: place(2, 8, 0, 24),
    main: true,
  },
  {
    id: 'pw-2',
    src: '/media/prewedding/pw-2.jpg',
    width: 1100,
    height: 734,
    title: 'The River Remembers',
    caption: 'The water keeps moving; this moment stays.',
    category: 'riverside',
    alt:
      'An Indian couple stand beside a calm river at dusk, the woman in a teal embroidered outfit with a sheer dupatta, the man in a maroon blazer.' +
      altNote,
    isPlaceholder: true,
    layout: place(1, 6, 150, 34),
  },
  {
    id: 'pw-3',
    src: '/media/prewedding/pw-3.jpg',
    width: 1100,
    height: 1650,
    title: 'A Quiet Laughter',
    caption: 'A close look at the calm before the celebration.',
    category: 'candid',
    alt:
      'A sunlit close portrait of an Indian couple with their foreheads together, the woman in a lavender saree and the man in an ivory floral kurta.' +
      altNote,
    isPlaceholder: true,
    layout: place(8, 4, 0, 20),
  },
  {
    id: 'pw-4',
    src: '/media/prewedding/pw-4.jpg',
    width: 1100,
    height: 734,
    title: 'Close to You',
    caption: 'The whole river, and only each other.',
    category: 'romantic-portraits',
    alt:
      'An intimate close photograph of an Indian couple beside a river at dusk, the woman in a teal outfit leaning into the man in a maroon blazer.' +
      altNote,
    isPlaceholder: true,
    layout: place(1, 5, 0, 26),
  },
  {
    id: 'pw-5',
    src: '/media/prewedding/pw-5.jpg',
    width: 1100,
    height: 734,
    title: 'The Promised Day',
    caption: 'Red silk and a promise, in a garden of old trees.',
    category: 'traditional',
    alt:
      'An Indian couple pose in a garden with old trees, the woman in a red silk saree and the man in a black suit.' +
      altNote,
    isPlaceholder: true,
    layout: place(7, 5, 160, 38),
  },
  {
    id: 'pw-6',
    src: '/media/prewedding/pw-6.jpg',
    width: 1100,
    height: 1466,
    title: 'The First Promise',
    caption: 'At the river steps, a small ritual with a long meaning.',
    category: 'traditional',
    alt:
      'On stone river steps, an Indian couple in traditional clothes share a small ritual: the woman in a white and gold saree, the man kneeling as he ties an anklet on her foot.' +
      altNote,
    isPlaceholder: true,
    layout: place(3, 4, 0, 22),
  },
  {
    id: 'pw-7',
    src: '/media/prewedding/pw-7.jpg',
    width: 1100,
    height: 734,
    title: 'Evening by the Water',
    caption: 'The sun goes down, and the story goes on.',
    category: 'sunset-silhouettes',
    alt:
      'A couple walk hand in hand along a river at sunset, shown as warm dark silhouettes against the glowing water.' +
      altNote,
    isPlaceholder: true,
    layout: place(8, 5, 170, 30),
  },
  {
    id: 'pw-8',
    src: '/media/prewedding/pw-8.jpg',
    width: 1100,
    height: 1376,
    title: 'Before the Vows',
    caption: 'Foreheads together, a breath before the wedding begins.',
    category: 'outdoor-shoots',
    alt:
      'An Indian couple stand with their foreheads touching in warm sunlight beside an old arched building, the woman in a pink saree and the man in a cream kurta.' +
      altNote,
    isPlaceholder: true,
    layout: place(5, 4, 0, 18),
  },
]

/** The one large main photo; falls back to the first photo. */
export const preWeddingMainPhoto: PreWeddingPhoto =
  preWeddingPhotos.find((photo) => photo.main) ?? preWeddingPhotos[0]

/** The supporting photos shown around the main photo. */
export const preWeddingSupportPhotos: PreWeddingPhoto[] = preWeddingPhotos.filter(
  (photo) => photo.id !== preWeddingMainPhoto.id,
)

/** Photos in viewing order: the main photo first, then the supporting photos. */
export const preWeddingStoryPhotos: PreWeddingPhoto[] = [
  preWeddingMainPhoto,
  ...preWeddingSupportPhotos,
]

export function preWeddingCategoryLabel(id: PreWeddingCategoryId): string {
  return preWeddingCategories.find((cat) => cat.id === id)?.label ?? ''
}

/** Editorial sequence: the main photo, then bands of two. */
export const preWeddingGrid: PreWeddingPhoto[] = [
  preWeddingMainPhoto,
  ...preWeddingSupportPhotos,
]
