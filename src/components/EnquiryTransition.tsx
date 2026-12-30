import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LampGlyph } from './LampGlyph'
import { enquiryCopy } from '../content/enquiry'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Chapter 09 — the doorway from the About story into the enquiry space.
 *
 * A tall section that pins one full-screen picture while the visitor scrolls:
 *   1. The warm dark of the About closing block carries on (no jump).
 *   2. An arched, intimate wedding alcove warms up: marigold garlands settle
 *      across the top, a polished floor and a fine arch appear.
 *   3. One large brass lamp lights in the centre, with its reflection below.
 *      Two smaller lamps join it at the sides.
 *   4. The golden light blooms, the lamp moves a little closer, and the
 *      Enquiry & Booking chapter follows.
 *
 * Drawn with CSS gradients, the shared lamp glyph and one inline SVG garland —
 * no image files and no WebGL. One scrubbed ScrollTrigger inside a
 * gsap.context. With reduced motion the scene is a plain still: no pin and no
 * animation.
 */
export function EnquiryTransition() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reduced) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const arch = root.querySelector<HTMLElement>('.enq-enter__arch')
      const warm = root.querySelector<HTMLElement>('.enq-enter__warm')
      const toran = root.querySelector<HTMLElement>('.enq-enter__toran')
      const floor = root.querySelector<HTMLElement>('.enq-enter__floor')
      const halo = root.querySelector<HTMLElement>('.enq-enter__halo')
      const gleam = root.querySelector<HTMLElement>('.enq-enter__gleam')
      const lamp = root.querySelector<HTMLElement>('.enq-enter__lamp--main')
      const flame = root.querySelector<HTMLElement>('.enq-enter__lamp--main .enq-enter__flame')
      const sides = gsap.utils.toArray<HTMLElement>('.enq-enter__lamp--side', root)
      const label = root.querySelector<HTMLElement>('.enq-enter__label')
      if (!arch || !warm || !floor || !halo || !lamp || !label) return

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

      // 1. The alcove warms up.
      tl.fromTo(
        arch,
        { opacity: 0, scale: 1.07 },
        { opacity: 0.9, scale: 1, duration: 0.42, ease: 'power1.out' },
        0.02,
      )
      tl.fromTo(floor, { opacity: 0 }, { opacity: 1, duration: 0.32 }, 0.02)
      tl.fromTo(warm, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.inOut' }, 0.04)
      if (toran) {
        tl.fromTo(
          toran,
          { opacity: 0, y: -22 },
          { opacity: 0.92, y: 0, duration: 0.42, ease: 'power1.out' },
          0.1,
        )
      }
      if (gleam) {
        tl.fromTo(
          gleam,
          { opacity: 0, scaleX: 0.25 },
          { opacity: 0.85, scaleX: 1, duration: 0.36, ease: 'power1.out' },
          0.14,
        )
      }

      // 2. The main brass lamp rises in and lights up with its reflection.
      tl.fromTo(
        lamp,
        { opacity: 0, y: 46, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.44, ease: 'power2.out' },
        0.08,
      )
      if (flame) {
        tl.fromTo(
          flame,
          { opacity: 0, scale: 0.3 },
          { opacity: 1, scale: 1, duration: 0.22, ease: 'power1.out' },
          0.3,
        )
      }
      tl.fromTo(
        halo,
        { opacity: 0, scale: 0.66 },
        { opacity: 0.95, scale: 1, duration: 0.46, ease: 'power1.out' },
        0.2,
      )

      // 3. Two smaller lamps join at the sides.
      if (sides.length) {
        tl.fromTo(
          sides,
          { opacity: 0, y: 26 },
          { opacity: 0.72, y: 0, duration: 0.3, stagger: 0.05, ease: 'power1.out' },
          0.44,
        )
      }

      // 4. A slow push as the chapter hands over.
      tl.to(lamp, { scale: 1.045, duration: 0.34, ease: 'sine.inOut' }, 0.64)
      tl.to(halo, { scale: 1.12, opacity: 1, duration: 0.34, ease: 'sine.inOut' }, 0.64)

      // 5. A small chapter mark, like a title card.
      tl.fromTo(
        label,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.1, ease: 'power1.out' },
        0.6,
      )
      tl.to(label, { opacity: 0, duration: 0.1, ease: 'power1.in' }, 0.88)

      // Hold the last frame until the section ends (timeline length = 1).
      tl.to({}, { duration: 0.001 }, 1)
    }, root)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={rootRef}
      className={`enq-enter${reduced ? ' is-static' : ''}`}
      aria-label={enquiryCopy.transitionLabel}
    >
      <div className="enq-enter__sticky">
        <div className="enq-enter__hall" aria-hidden="true">
          <span className="enq-enter__warm" />
          <span className="enq-enter__arch" />

          {/* Hanging marigold garlands across the arch */}
          <div className="enq-enter__toran-wrap">
          <svg
            className="enq-enter__toran"
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            focusable="false"
            aria-hidden="true"
          >
            <g fill="none" strokeLinecap="round">
              {/* Ropes */}
              <g stroke="#c49a54" strokeOpacity="0.32" strokeWidth="1">
                <path d="M -20 0 Q 130 122 280 0" />
                <path d="M 180 0 Q 420 146 660 0" />
                <path d="M 560 0 Q 760 132 960 0" />
                <path d="M 880 0 Q 1040 118 1220 0" />
                <path d="M 320 0 Q 470 96 620 0" />
                <path d="M 620 0 Q 800 96 980 0" />
              </g>
              {/* Marigold beads */}
              <g stroke="#d9822b" strokeWidth="8" strokeDasharray="0.5 13" opacity="0.85">
                <path d="M -20 0 Q 130 122 280 0" />
                <path d="M 180 0 Q 420 146 660 0" />
                <path d="M 560 0 Q 760 132 960 0" />
                <path d="M 880 0 Q 1040 118 1220 0" />
                <path d="M 320 0 Q 470 96 620 0" />
                <path d="M 620 0 Q 800 96 980 0" />
              </g>
              {/* Ivory buds between the marigolds */}
              <g stroke="#f3eadb" strokeWidth="4" strokeDasharray="0.5 17" strokeDashoffset="6" opacity="0.5">
                <path d="M 180 0 Q 420 146 660 0" />
                <path d="M 560 0 Q 760 132 960 0" />
                <path d="M 320 0 Q 470 96 620 0" />
              </g>
            </g>
          </svg>
          </div>

          <span className="enq-enter__floor" />
          <span className="enq-enter__halo" />
          <span className="enq-enter__gleam" />

          {/* Two small side lamps */}
          <span className="enq-enter__lamp enq-enter__lamp--side enq-enter__lamp--left">
            <span className="enq-enter__mirror">
              <LampGlyph className="enq-enter__glyph" />
            </span>
            <span className="enq-enter__body">
              <LampGlyph className="enq-enter__glyph" />
              <span className="enq-enter__flame">
                <span className="enq-enter__flame-core" />
              </span>
            </span>
          </span>
          <span className="enq-enter__lamp enq-enter__lamp--side enq-enter__lamp--right">
            <span className="enq-enter__mirror">
              <LampGlyph className="enq-enter__glyph" />
            </span>
            <span className="enq-enter__body">
              <LampGlyph className="enq-enter__glyph" />
              <span className="enq-enter__flame">
                <span className="enq-enter__flame-core" />
              </span>
            </span>
          </span>

          {/* The main brass lamp */}
          <span className="enq-enter__lamp enq-enter__lamp--main">
            <span className="enq-enter__mirror">
              <LampGlyph className="enq-enter__glyph" />
            </span>
            <span className="enq-enter__body">
              <LampGlyph className="enq-enter__glyph" />
              <span className="enq-enter__flame">
                <span className="enq-enter__flame-core" />
              </span>
            </span>
          </span>
        </div>

        <p className="enq-enter__label">{enquiryCopy.transitionLabel}</p>
      </div>
    </section>
  )
}
