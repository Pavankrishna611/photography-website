import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LampGlyph } from './LampGlyph'
import { lampCount, servicesCopy } from '../content/services'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const LAMPS = Array.from({ length: lampCount }, (_, i) => i)

/**
 * Chapter 07 — the doorway from the golden hour into the lamp hall.
 *
 * A tall section that pins one full-screen picture while the visitor scrolls:
 *   1. The warm golden-hour light of the Pre-Wedding chapter drains away.
 *   2. A dark, traditional hall appears: deep maroon, teak black, one arch.
 *   3. Seven brass lamps light up one by one on the polished floor, with
 *      soft reflections below them.
 *   4. The Photography Services chapter follows.
 *
 * Drawn with CSS gradients and the shared lamp glyph — no images, no WebGL.
 * One scrubbed ScrollTrigger inside a gsap.context. With reduced motion the
 * hall is a plain still: no pin and no animation.
 */
export function ServicesTransition() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reduced) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const warm = root.querySelector<HTMLElement>('.svc-enter__warm')
      const arch = root.querySelector<HTMLElement>('.svc-enter__arch')
      const floor = root.querySelector<HTMLElement>('.svc-enter__floor')
      const label = root.querySelector<HTMLElement>('.svc-enter__label')
      const lamps = gsap.utils.toArray<HTMLElement>('.svc-enter__lamp', root)
      const flames = gsap.utils.toArray<HTMLElement>('.svc-enter__flame', root)
      const mirrors = gsap.utils.toArray<HTMLElement>('.svc-enter__mirror', root)
      if (!warm || !arch || !floor || !label) return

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

      // 1. The golden-hour light drains away.
      tl.fromTo(
        warm,
        { opacity: 1 },
        { opacity: 0, duration: 0.4, ease: 'power1.inOut' },
        0,
      )

      // 2. The dark hall comes forward.
      tl.fromTo(
        arch,
        { opacity: 0, scale: 1.06 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'power1.out' },
        0.04,
      )
      tl.fromTo(floor, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.1)

      // 3. The seven lamps light up one by one, with their reflections.
      if (lamps.length) {
        tl.fromTo(
          lamps,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.24, stagger: 0.055, ease: 'power1.out' },
          0.26,
        )
      }
      if (flames.length) {
        tl.fromTo(
          flames,
          { opacity: 0, scale: 0.3 },
          { opacity: 1, scale: 1, duration: 0.12, stagger: 0.055, ease: 'power1.out' },
          0.34,
        )
      }
      if (mirrors.length) {
        tl.fromTo(
          mirrors,
          { opacity: 0 },
          { opacity: 1, duration: 0.16, stagger: 0.055, ease: 'power1.out' },
          0.38,
        )
      }

      // 4. A small chapter mark, like a title card.
      tl.fromTo(
        label,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.13, ease: 'power1.out' },
        0.42,
      )
      tl.to(label, { opacity: 0, duration: 0.11, ease: 'power1.in' }, 0.87)
    }, root)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={rootRef}
      className={`svc-enter${reduced ? ' is-static' : ''}`}
      aria-label={servicesCopy.transitionLabel}
    >
      <div className="svc-enter__sticky">
        <div className="svc-enter__hall" aria-hidden="true">
          <span className="svc-enter__glow" />
          <span className="svc-enter__arch" />
          <span className="svc-enter__floor" />

          <div className="svc-enter__lamps">
            {LAMPS.map((i) => {
              const step = i - 3
              const style = {
                '--dx': step,
                '--s': 1 - Math.abs(step) * 0.05,
                bottom: `calc(31% + ${(3 - Math.abs(step)) * 12}px)`,
              } as CSSProperties
              return (
                <span key={i} className="svc-enter__slot" style={style}>
                  <span className="svc-enter__lamp">
                    <span className="svc-enter__mirror">
                      <LampGlyph className="svc-enter__glyph" />
                    </span>
                    <span className="svc-enter__body">
                      <LampGlyph className="svc-enter__glyph" />
                      <span className="svc-enter__flame" />
                    </span>
                  </span>
                </span>
              )
            })}
          </div>
        </div>

        {/* The warm golden-hour wash of Chapter 06, at the start of the scroll */}
        <div className="svc-enter__warm" aria-hidden="true" />

        <p className="svc-enter__label">{servicesCopy.transitionLabel}</p>
      </div>
    </section>
  )
}
