/**
 * Chapter 05 — The Cinematic Wedding Films Experience.
 *
 * EVERY FILM HERE IS A PLACEHOLDER.
 * The files in /public/media/films/ are temporary, muted-style preview clips
 * made from the placeholder photographs: a slow pan or zoom with a soft low
 * tone. They are NOT films of real weddings, couples or projects by Justin Dev
 * Photography. No real client, venue, couple or event is named or implied.
 *
 * All media lives in this one file, apart from the UI components, so a future
 * admin dashboard can add, replace or delete films without touching code:
 *   - one film = one object in a category's `films` array
 *   - `id` is a stable, unique key (can become a database id)
 *   - `category` is the link to the collection (can become a foreign key)
 *   - `src` and `poster` are plain URLs (can point to a CDN / media storage)
 *   - `isPlaceholder` marks temporary media; set it to `false` for real work
 *   - `captionsSrc` is ready for a WebVTT captions file (optional)
 *
 * To replace a placeholder with a real film:
 *   1. Upload the film and its poster image (for example to storage or /public).
 *   2. Set `src` to the video URL and `poster` to the poster image URL.
 *   3. Set `width` and `height` to the pixel size of the video.
 *   4. Set `durationSeconds` to the length of the film.
 *   5. Update `title` and `description`.
 *   6. Set `isPlaceholder: false`.
 * To add a film, copy one object. To delete a film, remove its object.
 * The player reads everything from these fields — no media is hardcoded in
 * any component.
 *
 * Placeholder files:
 *   - /public/media/films/{id}.mp4           (H.264 + AAC, 1280×720, 8 s)
 *   - /public/media/films/posters/{id}.jpg    (1280×720 poster still)
 */
import { portfolioCategories } from './portfolio'

export type FilmCategoryId =
  | 'wedding-highlights'
  | 'cinematic-wedding-films'
  | 'pre-wedding-films'
  | 'couple-stories'
  | 'traditional-wedding-moments'

export type Film = {
  /** Stable unique key. */
  id: string
  title: string
  category: FilmCategoryId
  description: string
  /** Video file URL (local file or full CDN / storage URL). */
  src: string
  /** Poster image URL, shown before play and while the film loads. */
  poster: string
  /** Pixel size of the video file. Sets the player aspect ratio. */
  width: number
  height: number
  /** Approximate length in seconds, shown before the metadata loads. */
  durationSeconds: number
  /** `true` = temporary placeholder media, not client work. */
  isPlaceholder: boolean
  /** Optional WebVTT captions URL. */
  captionsSrc?: string | null
  /** Optional YouTube URL for this film (shown as a button below the main player). */
  youtubeUrl?: string
}

export type FilmCategory = {
  id: FilmCategoryId
  label: string
  /** One short editorial line for the collection. */
  line: string
  films: Film[]
}

export const filmsCopy = {
  chapterLabel: '05',
  chapterName: 'Films',
  eyebrow: 'Chapter 05 — Films',
  /* The heading is shown in capitals: "MORE THAN PHOTOGRAPHS. STORIES IN MOTION." */
  titleLines: ['More Than Photographs.', 'Stories in Motion.'],
  support:
    'Every celebration has a rhythm. Every emotion has a story. Relive your most beautiful moments through cinematic wedding films.',
  hint: 'Enter the cinema',
  transitionLabel: 'Chapter 05 — Films',
  tabsLabel: 'Film collections',
  slotsLabel: 'Films in this collection',
  nowShowing: 'Now showing',
  playLabel: 'Play film',
  resumeLabel: 'Resume film',
  pauseLabel: 'Pause film',
  muteLabel: 'Mute film',
  unmuteLabel: 'Unmute film',
  seekLabel: 'Seek film',
  volumeLabel: 'Film volume',
  fullscreenLabel: 'Full screen',
  exitFullscreenLabel: 'Exit full screen',
  loading: 'Loading film…',
  unavailable: 'Film unavailable',
  placeholderBadge: 'Placeholder film',
  placeholderMark: 'Placeholder',
  placeholderMeta: 'Placeholder film',
  viewerMark: 'Placeholder film — not client work',
  youtubeLabel: 'Watch on YouTube',
  youtubeFallbackNote: 'Sample link — replace with real YouTube URL in src/content/films.ts',
  /** Replace with the real YouTube channel URL (or set `youtubeUrl` on each film). */
  youtubeFallbackUrl: 'https://www.youtube.com/',
  note: 'Placeholder films — temporary media, not client work',
} as const

export function formatFilmTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

const clip = (id: string): Pick<Film, 'src' | 'poster' | 'width' | 'height' | 'durationSeconds'> => ({
  src: `/media/films/${id}.mp4`,
  poster: `/media/films/posters/${id}.jpg`,
  width: 1280,
  height: 720,
  durationSeconds: 8,
})

export const filmCategories: FilmCategory[] = [
  {
    id: 'wedding-highlights',
    label: 'Wedding Highlights',
    line: 'The Day, Told in Light',
    films: [
      {
        id: 'hl-1',
        title: 'A Golden Beginning',
        category: 'wedding-highlights',
        description:
          'A full wedding day in a few short minutes: the first lamp, the mandap, and the walk into a new life.',
        ...clip('hl-1'),
        isPlaceholder: true,
      },
      {
        id: 'hl-2',
        title: 'Together, at Last',
        category: 'wedding-highlights',
        description:
          'Quiet glances and loud celebration, gathered into one warm highlight film.',
        ...clip('hl-2'),
        isPlaceholder: true,
      },
    ],
  },
  {
    id: 'cinematic-wedding-films',
    label: 'Cinematic Wedding Films',
    line: 'Weddings, Like Cinema',
    films: [
      {
        id: 'cf-1',
        title: 'Blessings in Gold',
        category: 'cinematic-wedding-films',
        description:
          'Brass lamps, marigold garlands and a family’s blessings, filmed slowly and with care.',
        ...clip('cf-1'),
        isPlaceholder: true,
      },
      {
        id: 'cf-2',
        title: 'The Ceremony',
        category: 'cinematic-wedding-films',
        description:
          'A filmic look at an evening celebration: the stage, the lights and the people around it.',
        ...clip('cf-2'),
        isPlaceholder: true,
      },
    ],
  },
  {
    id: 'pre-wedding-films',
    label: 'Pre-Wedding Films',
    line: 'Before the Vows',
    films: [
      {
        id: 'pf-1',
        title: 'Before the Vows',
        category: 'pre-wedding-films',
        description:
          'Old stone corridors and quiet courtyards, just before the wedding day begins.',
        ...clip('pf-1'),
        isPlaceholder: true,
      },
      {
        id: 'pf-2',
        title: 'Close to You',
        category: 'pre-wedding-films',
        description:
          'A soft pre-wedding film about small gestures and the calm before the celebration.',
        ...clip('pf-2'),
        isPlaceholder: true,
      },
    ],
  },
  {
    id: 'couple-stories',
    label: 'Couple Stories',
    line: 'Two Lives, One Story',
    films: [
      {
        id: 'cs-1',
        title: 'Side by Side',
        category: 'couple-stories',
        description:
          'A couple portrait film in a garden: simple, warm and never staged.',
        ...clip('cs-1'),
        isPlaceholder: true,
      },
      {
        id: 'cs-2',
        title: 'A Promise',
        category: 'couple-stories',
        description:
          'The moment two hands meet, and two families come together.',
        ...clip('cs-2'),
        isPlaceholder: true,
      },
    ],
  },
  {
    id: 'traditional-wedding-moments',
    label: 'Traditional Wedding Moments',
    line: 'Rituals in Gold and Fire',
    films: [
      {
        id: 'tm-1',
        title: 'Garlands and Gold',
        category: 'traditional-wedding-moments',
        description:
          'Red and gold wedding clothes, fresh flower garlands and the warmth of tradition.',
        ...clip('tm-1'),
        isPlaceholder: true,
      },
      {
        id: 'tm-2',
        title: 'The Evening Stage',
        category: 'traditional-wedding-moments',
        description:
          'Reception lights, silk and smiles as the night begins.',
        ...clip('tm-2'),
        isPlaceholder: true,
      },
    ],
  },
]

/** Every film in one flat list. */
export const allFilms: Film[] = filmCategories.flatMap((cat) => cat.films)

/** The film used on the poster of the gallery-to-film transition. */
export const featureFilm: Film = allFilms[0]

/** Gallery photographs that step back into the dark during the transition. */
const ghostIds = ['ws-1', 'ws-2', 'pw-1', 'cp-4', 'rc-1', 'ws-3']
export const filmTransitionGhosts = portfolioCategories
  .flatMap((cat) => cat.photos)
  .filter((photo) => ghostIds.includes(photo.id))
  .map((photo) => ({
    id: photo.id,
    src: photo.src,
    width: photo.width,
    height: photo.height,
  }))
