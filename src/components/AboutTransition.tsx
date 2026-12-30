import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LampGlyph } from './LampGlyph'
import { aboutCopy } from '../content/about'
import { lampCount } from '../content/services'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const LAMPS = Array.from({ length: lampCount }, (_, i) => i)
/** The centre lamp — the one flame that stays lit. */
const KEEP = Math.floor(lampCount / 2)

/**
 * Chapter 08 — the doorway from the seven lamps into the philosophy.
 *
 * A tall section that pins one full-screen picture while the visitor scrolls:
 *   1. The lamp hall is dark. Six of the seven lamps fade into the background.
 *   2. The centre lamp stays lit — one warm brass flame.
 *   3. A low golden light grows. A professional camera rises from the dark
 *      floor line with a soft reflection below it, framed by a fine arch.
 *   4. The kept lamp settles beside the camera, still burning.
 *   5. The About chapter follows.
 *
 * Drawn with CSS gradients plus two inline SVGs (the shared lamp glyph and the
 * camera) — no image files and no WebGL. One scrubbed ScrollTrigger inside a
 * gsap.context. With reduced motion the scene is a plain still: no pin and no
 * animation.
 */
export function AboutTransition() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reduced) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const arch = root.querySelector<HTMLElement>('.abt-enter__arch')
      const backlight = root.querySelector<HTMLElement>('.abt-enter__backlight')
      const spark = root.querySelector<HTMLElement>('.abt-enter__spark')
      const floor = root.querySelector<HTMLElement>('.abt-enter__floor')
      const camera = root.querySelector<HTMLElement>('.abt-enter__camera')
      const keep = root.querySelector<HTMLElement>('.abt-enter__slot--keep')
      const keepFlame = root.querySelector<HTMLElement>('.abt-enter__slot--keep .abt-enter__flame')
      const label = root.querySelector<HTMLElement>('.abt-enter__label')
      const fadeSlots = gsap.utils.toArray<HTMLElement>(
        '.abt-enter__slot:not(.abt-enter__slot--keep)',
        root,
      )
      if (!arch || !backlight || !floor || !camera || !keep || !label) return

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      // 1. Six lamps fade into the background.
      if (fadeSlots.length) {
        tl.to(
          fadeSlots,
          {
            opacity: 0.1,
            y: 16,
            filter: 'blur(3px)',
            duration: 0.26,
            stagger: 0.018,
            ease: 'power1.inOut',
          },
          0.02,
        )
      }

      // 2. The kept lamp slides to the left of the camera; its flame stays bright.
      tl.to(
        keep,
        { xPercent: -270, yPercent: 8, scale: 0.84, duration: 0.48, ease: 'power1.inOut' },
        0.14,
      )
      if (keepFlame) {
        tl.to(keepFlame, { scale: 1.22, duration: 0.34, ease: 'power1.out' }, 0.16)
      }

      // 3. The hall gains a fine arch, a low golden light and a polished floor.
      tl.fromTo(
        arch,
        { opacity: 0, scale: 1.08 },
        { opacity: 0.9, scale: 1, duration: 0.44, ease: 'power1.out' },
        0.18,
      )
      tl.fromTo(floor, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.16)
      tl.fromTo(
        backlight,
        { opacity: 0, scale: 0.62 },
        { opacity: 1, scale: 1, duration: 0.48, ease: 'power1.out' },
        0.22,
      )
      if (spark) {
        tl.fromTo(
          spark,
          { opacity: 0, scaleX: 0.2 },
          { opacity: 0.9, scaleX: 1, duration: 0.36, ease: 'power1.out' },
          0.3,
        )
        tl.to(spark, { opacity: 0.55, duration: 0.3, ease: 'sine.inOut' }, 0.7)
      }

      // 4. The camera rises from the floor line, with its reflection.
      tl.fromTo(
        camera,
        { opacity: 0, y: 104, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 0.44, ease: 'power2.out' },
        0.24,
      )
      // A slow push toward the camera as the chapter hands over.
      tl.to(camera, { scale: 1.035, duration: 0.36, ease: 'sine.inOut' }, 0.64)
      tl.to(backlight, { scale: 1.14, duration: 0.32, ease: 'sine.inOut' }, 0.68)

      // 5. A small chapter mark, like a title card.
      tl.fromTo(
        label,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.1, ease: 'power1.out' },
        0.62,
      )
      tl.to(label, { opacity: 0, duration: 0.1, ease: 'power1.in' }, 0.88)

      // Hold the last frame until the section ends (keeps the timeline length at 1).
      tl.to({}, { duration: 0.001 }, 1)
    }, root)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={rootRef}
      className={`abt-enter${reduced ? ' is-static' : ''}`}
      aria-label={aboutCopy.transitionLabel}
    >
      <div className="abt-enter__sticky">
        <div className="abt-enter__hall" aria-hidden="true">
          <span className="abt-enter__arch" />
          <span className="abt-enter__backlight" />
          <span className="abt-enter__spark" />
          <span className="abt-enter__floor" />

          {/* The camera: inline SVG with a soft mirror reflection below it */}
          <div className="abt-enter__camera">
            <svg
              className="abt-enter__camera-svg"
              viewBox="0 0 440 420"
              focusable="false"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="abtBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2c1b12" />
                  <stop offset="0.55" stopColor="#17100c" />
                  <stop offset="1" stopColor="#0b0705" />
                </linearGradient>
                <linearGradient id="abtGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#f6e0b4" />
                  <stop offset="0.45" stopColor="#c49a54" />
                  <stop offset="1" stopColor="#6a4620" />
                </linearGradient>
                <radialGradient id="abtGlass" cx="0.4" cy="0.34" r="0.78">
                  <stop offset="0" stopColor="#ffdba4" />
                  <stop offset="0.2" stopColor="#c67a38" />
                  <stop offset="0.46" stopColor="#482117" />
                  <stop offset="0.76" stopColor="#150d0a" />
                  <stop offset="1" stopColor="#090605" />
                </radialGradient>
                <linearGradient id="abtReflFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                  <stop offset="0.55" stopColor="#fff" stopOpacity="0.14" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id="abtReflMask" maskUnits="userSpaceOnUse" x="0" y="268" width="440" height="150">
                  <rect x="0" y="268" width="440" height="150" fill="url(#abtReflFade)" />
                </mask>
              </defs>

              <g id="abtCam">
                {/* Top dials and shutter button */}
                <rect x="112" y="58" width="26" height="14" rx="3" fill="#2a1a12" stroke="url(#abtGold)" strokeOpacity="0.55" />
                <rect x="300" y="58" width="26" height="14" rx="3" fill="#2a1a12" stroke="url(#abtGold)" strokeOpacity="0.55" />
                <rect x="86" y="64" width="18" height="10" rx="4" fill="url(#abtGold)" opacity="0.85" />
                {/* Viewfinder hump and hot shoe */}
                <path
                  d="M178 100 L188 66 Q190 58 198 58 H246 Q254 58 256 66 L266 100 Z"
                  fill="url(#abtBody)"
                  stroke="url(#abtGold)"
                  strokeOpacity="0.7"
                  strokeWidth="1.4"
                />
                <rect x="205" y="52" width="32" height="7" rx="2" fill="url(#abtGold)" opacity="0.8" />
                {/* Body and gold top plate */}
                <rect
                  x="70"
                  y="100"
                  width="300"
                  height="162"
                  rx="18"
                  fill="url(#abtBody)"
                  stroke="url(#abtGold)"
                  strokeOpacity="0.75"
                  strokeWidth="1.6"
                />
                <path
                  d="M88 100 H352 Q370 100 370 118 V128 H70 V118 Q70 100 88 100 Z"
                  fill="url(#abtGold)"
                  opacity="0.88"
                />
                {/* Grip and small amber lamp */}
                <rect x="82" y="136" width="50" height="112" rx="12" fill="#0e0907" stroke="#e6c98f" strokeOpacity="0.22" />
                <circle cx="336" cy="162" r="3.4" fill="#f08a3c" />
                {/* Lens barrel */}
                <circle cx="228" cy="188" r="66" fill="#120c09" stroke="url(#abtGold)" strokeWidth="3" />
                <circle cx="228" cy="188" r="56" fill="#0b0705" stroke="#e6c98f" strokeOpacity="0.35" strokeWidth="1.2" />
                <circle
                  cx="228"
                  cy="188"
                  r="50"
                  fill="none"
                  stroke="#c49a54"
                  strokeOpacity="0.5"
                  strokeWidth="5"
                  strokeDasharray="2 7"
                />
                <circle cx="228" cy="188" r="42" fill="#1a110c" stroke="#e6c98f" strokeOpacity="0.28" />
                {/* Lens glass */}
                <circle cx="228" cy="188" r="34" fill="url(#abtGlass)" />
                <circle cx="228" cy="188" r="22" fill="none" stroke="#ffd696" strokeOpacity="0.16" />
                <circle cx="228" cy="188" r="11" fill="#160e0a" stroke="#ffd696" strokeOpacity="0.25" />
                <circle cx="222" cy="182" r="3.4" fill="#ffe2b4" opacity="0.55" />
                <ellipse cx="211" cy="168" rx="14" ry="6.4" transform="rotate(-32 211 168)" fill="#fff1d6" opacity="0.38" />
                <ellipse cx="243" cy="202" rx="5" ry="3" transform="rotate(-32 243 202)" fill="#ffbe78" opacity="0.55" />
              </g>

              {/* Mirror reflection on the polished floor */}
              <g mask="url(#abtReflMask)" opacity="0.5">
                <use href="#abtCam" transform="translate(0 536) scale(1 -1)" />
              </g>
            </svg>
          </div>

          {/* The seven lamps: six fade away, the centre one stays lit */}
          <div className="abt-enter__lamps">
            {LAMPS.map((i) => {
              const step = i - KEEP
              const keep = i === KEEP
              const style = {
                '--dx': step,
                '--s': 1 - Math.abs(step) * 0.05,
                bottom: `calc(31% + ${(3 - Math.abs(step)) * 12}px)`,
              } as CSSProperties
              return (
                <span
                  key={i}
                  className={`abt-enter__slot${keep ? ' abt-enter__slot--keep' : ''}`}
                  style={style}
                >
                  <span className="abt-enter__lamp">
                    <span className="abt-enter__mirror">
                      <LampGlyph className="abt-enter__glyph" />
                    </span>
                    <span className="abt-enter__body">
                      <LampGlyph className="abt-enter__glyph" />
                      <span className="abt-enter__flame" />
                    </span>
                  </span>
                </span>
              )
            })}
          </div>
        </div>

        <p className="abt-enter__label">{aboutCopy.transitionLabel}</p>
      </div>
    </section>
  )
}
