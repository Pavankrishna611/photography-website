import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  featureFilm,
  filmCategories,
  filmTransitionGhosts,
  filmsCopy,
  formatFilmTime,
} from '../content/films'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const FEATURE_CATEGORY = filmCategories.find((cat) => cat.id === featureFilm.category)?.label ?? ''

/**
 * Chapter 05 — the doorway from the gallery into the cinema.
 *
 * A tall section that holds one full-screen picture while the visitor scrolls:
 *   1. The surrounding gallery photographs blur back into the dark.
 *   2. One selected photograph comes forward in a paper print mount, lit by a
 *      warm cinema spotlight.
 *   3. The paper mount dissolves; black letterbox bars close in and the
 *      picture starts to move — the photograph becomes a film frame.
 *   4. The camera drifts towards the frame, then pushes into the screen as the
 *      spotlight dims and the page turns to the dark cinema.
 *   5. The film title and chapter mark settle under the frame before leaving.
 *
 * The frames are the real gallery photos; the big frame is the poster of the
 * first film. One scrubbed ScrollTrigger inside a gsap.context. With reduced
 * motion it is a plain still: no pin and no animation.
 */
export function FilmTransition() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reduced) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const ghosts = gsap.utils.toArray<HTMLElement>('.film-enter__ghost', root)
      const frame = root.querySelector<HTMLElement>('.film-enter__frame')
      const photo = root.querySelector<HTMLElement>('.film-enter__img')
      const print = root.querySelector<HTMLElement>('.film-enter__print')
      const bars = root.querySelector<HTMLElement>('.film-enter__bars')
      const spot = root.querySelector<HTMLElement>('.film-enter__spot')
      const dark = root.querySelector<HTMLElement>('.film-enter__dark')
      const label = root.querySelector<HTMLElement>('.film-enter__label')
      const title = root.querySelector<HTMLElement>('.film-enter__title')
      const meta = root.querySelector<HTMLElement>('.film-enter__meta')
      if (!frame || !photo || !print || !bars || !spot || !dark || !label || !title || !meta) return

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

      // 1. The surrounding gallery photographs step back into the dark.
      tl.fromTo(
        ghosts,
        { opacity: 1, scale: 1, y: 0, filter: 'blur(0px) brightness(0.9)' },
        {
          opacity: 0,
          scale: 0.9,
          y: -22,
          filter: 'blur(16px) brightness(0.4)',
          duration: 0.3,
          stagger: 0.018,
          ease: 'power1.in',
        },
        0,
      )

      // 2. One selected photograph comes forward in its paper mount, and the
      //    cinema spotlight reveals the space around it.
      tl.fromTo(
        frame,
        { opacity: 0, scale: 0.6, rotation: -1.6 },
        { opacity: 1, scale: 0.78, rotation: 0, duration: 0.24, ease: 'power1.out' },
        0,
      )
      tl.fromTo(spot, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power1.out' }, 0.06)

      // 3. The print mount dissolves. Letterbox bars close in and the picture
      //    begins to move inside its frame.
      tl.to(print, { opacity: 0, duration: 0.15, ease: 'power1.inOut' }, 0.32)
      tl.fromTo(
        bars,
        { opacity: 0, scaleY: 1.5 },
        { opacity: 1, scaleY: 1, duration: 0.16, ease: 'power1.out' },
        0.33,
      )
      tl.fromTo(photo, { scale: 1.0 }, { scale: 1.12, duration: 0.95, ease: 'sine.inOut' }, 0.12)

      // 4. A gentle drift towards the frame, then the camera pushes into it.
      tl.to(frame, { scale: 0.86, duration: 0.2, ease: 'power1.inOut' }, 0.48)
      tl.to(frame, { scale: 1.9, duration: 0.3, ease: 'power2.in' }, 0.66)

      // 5. The spotlight dims and the picture fades into the dark cinema.
      tl.to(spot, { opacity: 0, duration: 0.24 }, 0.66)
      tl.to(dark, { opacity: 1, duration: 0.26 }, 0.72)
      tl.to(frame, { opacity: 0, duration: 0.1 }, 0.87)

      // The chapter mark and the film title settle under the frame.
      tl.fromTo(label, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power1.out' }, 0.34)
      tl.fromTo(title, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power1.out' }, 0.41)
      tl.fromTo(meta, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'power1.out' }, 0.48)
      tl.to([label, title, meta], { opacity: 0, duration: 0.1, ease: 'power1.in' }, 0.68)
    }, root)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={rootRef}
      className={`film-enter${reduced ? ' is-static' : ''}`}
      aria-label={filmsCopy.transitionLabel}
    >
      <div className="film-enter__sticky">
        <div className="film-enter__spot" aria-hidden="true" />

        <div className="film-enter__ghosts" aria-hidden="true">
          {filmTransitionGhosts.map((photo, i) => (
            <span
              key={photo.id}
              className="film-enter__ghost"
              data-slot={i}
              style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
            >
              <img src={photo.src} alt="" loading="lazy" decoding="async" draggable={false} />
            </span>
          ))}
        </div>

        <div className="film-enter__frame">
          <span className="film-enter__print" aria-hidden="true" />
          <span className="film-enter__photo">
            <img
              className="film-enter__img"
              src={featureFilm.poster}
              alt=""
              width={featureFilm.width}
              height={featureFilm.height}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </span>
          <span className="film-enter__edge" aria-hidden="true" />
          <span className="film-enter__bars" aria-hidden="true" />
        </div>

        <div className="film-enter__dark" aria-hidden="true" />

        <div className="film-enter__caption">
          <p className="film-enter__label">{filmsCopy.transitionLabel}</p>
          <p className="film-enter__title">{featureFilm.title}</p>
          <p className="film-enter__meta">
            <span>{FEATURE_CATEGORY}</span>
            <i aria-hidden="true" />
            <span>{formatFilmTime(featureFilm.durationSeconds)}</span>
            {featureFilm.isPlaceholder && (
              <>
                <i aria-hidden="true" />
                <span>{filmsCopy.placeholderMeta}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
