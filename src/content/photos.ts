/**
 * Chapter 03 — Floating photographs.
 *
 * EVERY IMAGE HERE IS A PLACEHOLDER.
 * They are temporary, AI-generated images for layout preview only.
 * They are NOT photographs of real weddings, couples or projects by
 * Justin Dev Photography. No real client is named or implied.
 *
 * To replace one:
 *   1. Put the real photo in /public/media/placeholder/ with the same file name
 *      (or edit `src` below).
 *   2. Update `width` and `height` to the pixel size of the new file.
 *   3. Update `alt` and `caption`.
 *   4. Set `isPlaceholder: false`.
 * Keep `size` at the same aspect ratio as the new photo (width / height),
 * so nothing is cropped. Nothing else needs to change.
 */
export type PhotoFrame = {
  id: string
  src: string
  alt: string
  caption: string
  category: 'bride' | 'groom' | 'couple' | 'ceremony' | 'candid' | 'details' | 'cinematic'
  isPlaceholder: boolean
  /** Pixel size of the image file. */
  width: number
  height: number
  /** World size of the print face in metres: [width, height]. Same aspect as the image. */
  size: [number, number]
  /** Final centre position above the water: [x, y, z]. */
  position: [number, number, number]
  /** Small turn toward the centre aisle, in radians. */
  yaw: number
  /** Scroll progress (0 → 1) at which this frame starts to rise from the water. */
  emergeAt: number
  /** Shown on wide screens only (keeps the phone scene light). */
  desktopOnly?: boolean
  /** The final, largest frame of the sequence. */
  featured?: boolean
}

export const placeholderNotice =
  'PLACEHOLDER — temporary AI-generated image for layout preview. Not a Justin Dev Photography project.'

/**
 * Gallery wall in front of the mandap, designed against the final camera
 * position (desktop: [0, 1.3, -19.0] looking at [0, 1.42, -25.2], fov 39).
 * At the end of the scroll all seven prints are fully in view, in two loose
 * columns around the featured centre frame. Nearer frames are physically
 * smaller, so every print looks right and the depth layers slide as the
 * camera glides forward.
 */
export const photoFrames: PhotoFrame[] = [
  {
    id: 'bride',
    src: '/media/placeholder/bride.jpg',
    alt: 'Placeholder portrait of a South Indian bride in a maroon silk saree with gold temple jewellery. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — bride portrait · replace with a real photo',
    category: 'bride',
    isPlaceholder: true,
    width: 880,
    height: 1184,
    size: [0.806, 1.085],
    position: [-2.579, 0.616, -24.6],
    yaw: 0.2,
    emergeAt: 0.813,
    desktopOnly: true,
  },
  {
    id: 'groom',
    src: '/media/placeholder/groom.jpg',
    alt: 'Placeholder portrait of a South Indian groom in an ivory silk kurta with a gold chain. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — groom portrait · replace with a real photo',
    category: 'groom',
    isPlaceholder: true,
    width: 880,
    height: 1184,
    size: [0.64, 0.861],
    position: [1.34, 0.814, -24.0],
    yaw: -0.18,
    emergeAt: 0.824,
  },
  {
    id: 'couple-mandap',
    src: '/media/placeholder/couple-mandap.jpg',
    alt: 'Placeholder image of an Indian bride and groom standing under a carved wooden mandap with marigold garlands. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — couple portrait · replace with a real photo',
    category: 'couple',
    isPlaceholder: true,
    width: 1024,
    height: 683,
    size: [1.144, 0.763],
    position: [-2.038, 1.656, -23.9],
    yaw: 0.24,
    emergeAt: 0.8,
    desktopOnly: true,
  },
  {
    id: 'ceremony',
    src: '/media/placeholder/ritual.jpg',
    alt: 'Placeholder detail of a South Indian wedding ritual: mehndi-decorated hands holding a small brass oil lamp beside the groom’s hand. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — wedding ritual · replace with a real photo',
    category: 'ceremony',
    isPlaceholder: true,
    width: 1024,
    height: 683,
    size: [1.21, 0.807],
    position: [1.829, 1.8, -25.0],
    yaw: -0.24,
    emergeAt: 0.838,
    desktopOnly: true,
  },
  {
    id: 'candid',
    src: '/media/placeholder/candid.jpg',
    alt: 'Placeholder candid image of an Indian couple laughing together under warm marigold lights. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — couple candid · replace with a real photo',
    category: 'candid',
    isPlaceholder: true,
    width: 880,
    height: 1184,
    size: [0.636, 0.856],
    position: [-1.567, 0.776, -24.2],
    yaw: 0.14,
    emergeAt: 0.848,
  },
  {
    id: 'floral',
    src: '/media/placeholder/floral.jpg',
    alt: 'Placeholder detail of marigold garlands and brass oil lamps on a carved teak mandap. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — mandap floral detail · replace with a real photo',
    category: 'details',
    isPlaceholder: true,
    width: 1024,
    height: 683,
    size: [1.331, 0.887],
    position: [2.924, 0.822, -25.6],
    yaw: -0.26,
    emergeAt: 0.86,
    desktopOnly: true,
  },
  {
    id: 'hero-couple',
    src: '/media/placeholder/hero-couple.jpg',
    alt: 'Placeholder cinematic portrait of a South Indian bride and groom in golden-hour light with marigold garlands and brass lamps behind them. Temporary image, not a Justin Dev Photography project.',
    caption: 'Placeholder — cinematic couple portrait · replace with a real photo',
    category: 'cinematic',
    isPlaceholder: true,
    width: 1024,
    height: 683,
    size: [2.038, 1.359],
    position: [0, 1.403, -25.4],
    yaw: 0,
    emergeAt: 0.79,
    featured: true,
  },
]
