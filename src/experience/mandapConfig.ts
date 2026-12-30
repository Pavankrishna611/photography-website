/** Shared constants for the mandap world (world units = metres). */
export const MANDAP_Z = -31
export const DECK_Y = 0.85
/**
 * Scroll progress (raw 0 → 1) after which the mandap appears. It is already
 * standing when the warm veil clears, so the camera never faces empty water.
 */
export const MANDAP_SHOW_FROM = 0.315
/** Scroll progress after which the first lamp is hidden (under the light veil). */
export const LAMP_HIDE_FROM = 0.335
