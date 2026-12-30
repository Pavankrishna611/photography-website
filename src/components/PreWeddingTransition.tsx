import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { preWeddingCopy } from '../content/prewedding'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Chapter 06 — the doorway from the cinema into the golden hour.
 *
 * A tall section that pins one full-screen picture while the visitor scrolls:
 *   1. The last dark of the cinema lifts away.
 *   2. A warm golden-hour riverside scene comes into view (sun, sky, river).
 *   3. The scene settles, and the Pre-Wedding chapter follows.
 *
 * The scene is drawn with CSS gradients and one inline SVG silhouette — no
 * images and no WebGL. One scrubbed ScrollTrigger, created inside a
 * gsap.context so it is removed cleanly. With reduced motion, the scene is a
 * plain still with no pin and no animation.
 */
export function PreWeddingTransition() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reduced) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const scene = root.querySelector<HTMLElement>('.pw-enter__scene')
      const sun = root.querySelector<HTMLElement>('.pw-enter__sun')
      const dark = root.querySelector<HTMLElement>('.pw-enter__dark')
      const label = root.querySelector<HTMLElement>('.pw-enter__label')
      const motes = gsap.utils.toArray<HTMLElement>('.pw-enter__mote', root)
      if (!scene || !sun || !dark || !label) return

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

      // 1. The dark cinema lifts away.
      tl.fromTo(dark, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'power1.inOut' }, 0)

      // 2. The golden-hour scene comes forward and settles.
      tl.fromTo(
        scene,
        { scale: 1.09, filter: 'brightness(0.6) saturate(0.8)' },
        { scale: 1, filter: 'brightness(1) saturate(1)', duration: 1, ease: 'power1.out' },
        0,
      )
      tl.fromTo(
        sun,
        { opacity: 0, scale: 0.72 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'power1.out' },
        0.04,
      )

      if (motes.length) {
        tl.fromTo(
          motes,
          { opacity: 0, y: 24 },
          { opacity: 0.85, y: -22, duration: 0.7, stagger: 0.05, ease: 'sine.out' },
          0.12,
        )
      }

      // A small chapter mark, like a title card.
      tl.fromTo(
        label,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.14, ease: 'power1.out' },
        0.34,
      )
      tl.to(label, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0.84)
    }, root)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={rootRef}
      className={`pw-enter${reduced ? ' is-static' : ''}`}
      aria-label={preWeddingCopy.transitionLabel}
    >
      <div className="pw-enter__sticky">
        <div className="pw-enter__scene" aria-hidden="true">
          <span className="pw-enter__sky" />
          <span className="pw-enter__sun" />
          <svg
            className="pw-enter__bank"
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            focusable="false"
          >
            {/* Treeline, a small temple spire and a slow bank of trees. */}
            <path
              fill="#180a08"
              d="M0 168 C60 150 110 152 150 132 C170 122 178 100 186 82 L192 64 L198 82 C206 100 214 122 234 132 C280 150 330 140 380 148 C430 156 470 128 530 118 C560 112 580 84 600 96 C620 108 640 130 690 138 C760 150 820 132 880 140 C930 146 960 162 1010 160 C1070 158 1120 130 1180 136 C1240 142 1290 160 1340 150 C1380 142 1410 152 1440 158 L1440 240 L0 240 Z"
            />
            {/* A tiered temple tower (vimana) with its small pot finial. */}
            <path
              fill="#180a08"
              d="M566 142 L574 114 L586 114 L592 88 L602 88 L608 58 L613 28 L618 58 L624 88 L634 88 L640 114 L652 114 L660 142 Z"
            />
            <path fill="#180a08" d="M609 30 L613 14 L617 30 Z" />
            {/* A smaller shrine tower further along the bank. */}
            <path
              fill="#180a08"
              d="M868 162 L876 140 L886 140 L892 118 L900 118 L904 96 L908 118 L916 118 L922 140 L932 140 L940 162 Z"
            />
          </svg>
          <span className="pw-enter__river" />
          <span className="pw-enter__glint" />
          <span className="pw-enter__mote" style={{ left: '18%', top: '58%' }} />
          <span className="pw-enter__mote" style={{ left: '31%', top: '44%' }} />
          <span className="pw-enter__mote" style={{ left: '46%', top: '36%' }} />
          <span className="pw-enter__mote" style={{ left: '66%', top: '28%' }} />
          <span className="pw-enter__mote" style={{ left: '74%', top: '50%' }} />
          <span className="pw-enter__mote" style={{ left: '86%', top: '40%' }} />
          <span className="pw-enter__mote" style={{ left: '57%', top: '62%' }} />
        </div>

        <div className="pw-enter__dark" aria-hidden="true" />
        <p className="pw-enter__label">{preWeddingCopy.transitionLabel}</p>
      </div>
    </section>
  )
}
