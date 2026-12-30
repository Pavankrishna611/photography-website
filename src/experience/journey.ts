/**
 * Shared scroll → camera link.
 * ScrollTrigger writes `target`. The camera rig eases `value` toward it each frame.
 * Plain mutable object: no React re-renders in the frame loop.
 *
 * The raw scroll progress (0 → 1) runs through two parts of the same track:
 *   0 → JOURNEY_END      Chapters 01–03: lamp, mandap, floating photographs.
 *   JOURNEY_END → 1      The camera passes through the central photograph into
 *                        the portfolio gallery, which then scrolls in over the
 *                        warm doorway (the last screen of the track already
 *                        carries the gallery heading in from below).
 */
export const journey = {
  /** Raw scroll progress 0 → 1 set by ScrollTrigger. */
  target: 0,
  /** Smoothed progress used by the camera and the 3D scene. */
  value: 0,
}

/** Raw scroll progress where the 3D journey ends and the pass-through begins. */
export const JOURNEY_END = 0.76

/**
 * Raw scroll progress where the camera has completely passed through the
 * central photograph. The pass-through is compressed into this window so the
 * warm doorway never lingers on an empty glow.
 */
export const PASS_END = 0.92

/**
 * Camera progress (0 → 1.4) for a raw scroll position.
 * 0 → 1 is the journey through the three worlds; 1 → 1.4 is the pass-through.
 */
export function cameraProgress(raw: number): number {
  if (raw <= JOURNEY_END) return Math.max(raw, 0) / JOURNEY_END
  const pass = THREE_CLAMP((raw - JOURNEY_END) / (PASS_END - JOURNEY_END), 0, 1)
  return 1 + pass * 0.4
}

/** Pass-through progress (0 → 1) for a raw scroll position. */
export function passProgress(raw: number): number {
  if (raw <= JOURNEY_END) return 0
  return THREE_CLAMP((raw - JOURNEY_END) / (PASS_END - JOURNEY_END), 0, 1)
}

function THREE_CLAMP(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
