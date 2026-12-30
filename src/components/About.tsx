import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { AboutTransition } from './AboutTransition'
import { Lightbox } from './Lightbox'
import { aboutCopy, aboutPhilosophy, aboutVisuals } from '../content/about'
import type { AboutVisual } from '../content/about'
import { useReducedMotion } from '../hooks/useReducedMotion'

/** Chapter 08 as a whole: the lamp-to-camera doorway, then the brand story. */
export function AboutChapter() {
  return (
    <>
      <AboutTransition />
      <About />
    </>
  )
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Chapter 08 — About Justin Dev Photography.
 *
 * Normal HTML document flow after the Services chapter. All copy, visuals and
 * principles come from src/content/about.ts.
 *
 * - Heading: BEHIND EVERY FRAME IS A STORY., revealed line by line.
 * - Brand story: JUSTIN DEV PHOTOGRAPHY, with no invented personal details.
 * - Editorial composition: seven placeholder visuals in a wide-screen grid
 *   (single column on phones). Each opens in the full-screen viewer.
 * - Three philosophy principles: EMOTION FIRST, EVERY DETAIL MATTERS,
 *   MEMORIES THAT LAST.
 * - Location block: Rajamahendravaram, Andhra Pradesh; coverage across
 *   Andhra Pradesh & Telangana.
 * - Closing line toward the next chapter: Let's Create Something Beautiful
 *   Together. (No enquiry form is built here.)
 *
 * Elements marked with `data-reveal` fade up when they enter the screen. With
 * reduced motion, or no IntersectionObserver, everything is shown at once.
 */
function About() {
  const reduced = useReducedMotion()

  const rootRef = useRef<HTMLElement>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const triggers = useRef<Map<string, HTMLButtonElement>>(new Map())

  // Reveal each marked block as it enters the screen.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (reduced || typeof IntersectionObserver === 'undefined') {
      for (const item of items) item.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    for (const item of items) io.observe(item)
    return () => io.disconnect()
  }, [reduced])

  const closeViewer = useCallback(() => {
    setActiveIndex(null)
    const trigger = lastTrigger.current
    lastTrigger.current = null
    if (trigger) window.requestAnimationFrame(() => trigger.focus())
  }, [])

  const openVisual = useCallback((visual: AboutVisual) => {
    const index = aboutVisuals.findIndex((item) => item.id === visual.id)
    if (index < 0) return
    lastTrigger.current = triggers.current.get(visual.id) ?? null
    setActiveIndex(index)
  }, [])

  const renderVisual = (visual: AboutVisual) => {
    const style = {
      '--start': visual.layout.start,
      '--span': visual.layout.span,
      '--lift': `${visual.layout.lift}px`,
    } as CSSProperties
    const index = aboutVisuals.findIndex((item) => item.id === visual.id)
    const number = String(index + 1).padStart(2, '0')
    return (
      <article
        key={visual.id}
        className={`abt-shot${visual.main ? ' abt-shot--main' : ''}`}
        data-reveal
        style={style}
      >
        <button
          ref={(node) => {
            if (node) triggers.current.set(visual.id, node)
            else triggers.current.delete(visual.id)
          }}
          type="button"
          className="abt-shot__trigger"
          onClick={() => openVisual(visual)}
          aria-label={`${aboutCopy.editorial.openLabel}: ${visual.title}. ${visual.kicker}.`}
        >
          <span className="abt-shot__media" style={{ aspectRatio: visual.layout.ratio }}>
            <span className="abt-shot__fallback" aria-hidden="true">
              <span>{visual.title}</span>
            </span>
            <img
              src={visual.src}
              alt={visual.alt}
              width={visual.width}
              height={visual.height}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              onError={(event) => {
                const item = event.currentTarget.closest('.abt-shot')
                item?.classList.add('is-fallback')
              }}
            />
            <span className="abt-shot__veil" aria-hidden="true" />
            {visual.isPlaceholder && (
              <span className="abt-shot__tag">{aboutCopy.editorial.placeholderTag}</span>
            )}
            <span className="abt-shot__zoom" aria-hidden="true">
              <ZoomIcon />
            </span>
          </span>
        </button>

        <div className="abt-shot__caption">
          <p className="abt-shot__kicker">
            <span aria-hidden="true">{number}</span>
            <i aria-hidden="true" />
            {visual.kicker}
          </p>
          <h3 className="abt-shot__title">{visual.title}</h3>
          <p className="abt-shot__line">{visual.caption}</p>
        </div>
      </article>
    )
  }

  return (
    <section className="abt" id="about" aria-labelledby="abt-title" ref={rootRef}>
      {/* 1. Section introduction */}
      <header className="abt-intro">
        <span className="abt-intro__light" aria-hidden="true" />
        <div className="abt-intro__inner">
          <p className="abt-intro__eyebrow abt-fade" data-reveal>
            <span className="abt-intro__eyebrow-line" aria-hidden="true" />
            <span>{aboutCopy.eyebrow}</span>
            <span className="abt-intro__eyebrow-line" aria-hidden="true" />
          </p>

          <h2 id="abt-title" className="abt-intro__title">
            <span className="abt-intro__mask" data-reveal>
              <span className="abt-intro__line" style={{ '--d': '140ms' } as CSSProperties}>
                {aboutCopy.titleLines[0]}
              </span>
            </span>{' '}
            <span className="abt-intro__mask" data-reveal>
              <span
                className="abt-intro__line abt-intro__line--gold"
                style={{ '--d': '300ms' } as CSSProperties}
              >
                {aboutCopy.titleLines[1]}
              </span>
            </span>
          </h2>

          <span
            className="abt-intro__rule abt-fade"
            style={{ '--d': '460ms' } as CSSProperties}
            data-reveal
            aria-hidden="true"
          />

          <p
            className="abt-intro__support abt-fade"
            style={{ '--d': '560ms' } as CSSProperties}
            data-reveal
          >
            {aboutCopy.support}
          </p>
        </div>
      </header>

      {/* 2. Brand story */}
      <section className="abt-brand" aria-labelledby="abt-brand-name">
        <div className="abt-brand__inner">
          <div className="abt-brand__head">
            <p className="abt-brand__kicker abt-fade" data-reveal>
              <i aria-hidden="true" />
              {aboutCopy.brandKicker}
            </p>
            <h2 id="abt-brand-name" className="abt-brand__name abt-fade" data-reveal>
              {aboutCopy.brandName}
            </h2>
            <p
              className="abt-brand__quote abt-fade"
              style={{ '--d': '140ms' } as CSSProperties}
              data-reveal
            >
              {aboutCopy.brandQuote}
            </p>
          </div>

          <div className="abt-brand__body">
            {aboutCopy.story.map((paragraph, i) => (
              <p
                key={i}
                className="abt-brand__para abt-fade"
                style={{ '--d': `${i * 140}ms` } as CSSProperties}
                data-reveal
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Visual storytelling */}
      <section className="abt-story" aria-labelledby="abt-story-title">
        <div className="abt-story__head">
          <p className="abt-story__eyebrow abt-fade" data-reveal>
            <span aria-hidden="true">{aboutCopy.chapterLabel}</span>
            <i aria-hidden="true" />
            {aboutCopy.editorial.kicker}
          </p>
          <h2 id="abt-story-title" className="abt-story__title abt-fade" data-reveal>
            {aboutCopy.editorial.eyebrow}
          </h2>
          <p
            className="abt-story__line abt-fade"
            style={{ '--d': '160ms' } as CSSProperties}
            data-reveal
          >
            {aboutCopy.editorial.line}
          </p>
        </div>

        <div className="abt-grid" role="group" aria-label={aboutCopy.editorial.title}>
          {aboutVisuals.map((visual) => renderVisual(visual))}
        </div>

        <footer className="abt-story__foot">
          <span className="abt-story__foot-rule" aria-hidden="true" />
          <p>{aboutCopy.editorial.note}</p>
        </footer>
      </section>

      {/* 4. Photography philosophy */}
      <section className="abt-philosophy" aria-labelledby="abt-philosophy-title">
        <header className="abt-philosophy__head">
          <p className="abt-philosophy__eyebrow abt-fade" data-reveal>
            <span className="abt-intro__eyebrow-line" aria-hidden="true" />
            <span>{aboutCopy.philosophy.eyebrow}</span>
            <span className="abt-intro__eyebrow-line" aria-hidden="true" />
          </p>
          <h2 id="abt-philosophy-title" className="abt-philosophy__title abt-fade" data-reveal>
            {aboutCopy.philosophy.title}
          </h2>
          <span className="abt-philosophy__rule abt-fade" data-reveal aria-hidden="true" />
        </header>

        <ol className="abt-principles">
          {aboutPhilosophy.map((item, i) => (
            <li
              key={item.id}
              className="abt-principle abt-fade"
              style={{ '--d': `${i * 130}ms` } as CSSProperties}
              data-reveal
            >
              <span className="abt-principle__num" aria-hidden="true">
                {item.numeral}
              </span>
              <h3 className="abt-principle__title">{item.title}</h3>
              <p className="abt-principle__text">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Brand location and coverage */}
      <section className="abt-place" aria-labelledby="abt-place-title">
        <div className="abt-place__inner">
          <div className="abt-place__visual" data-reveal aria-hidden="true">
            <svg viewBox="0 0 520 380" focusable="false">
              <defs>
                <linearGradient id="abtRiver" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#e6c98f" stopOpacity="0.15" />
                  <stop offset="0.45" stopColor="#e6c98f" stopOpacity="0.85" />
                  <stop offset="1" stopColor="#c49a54" stopOpacity="0.25" />
                </linearGradient>
                <linearGradient id="abtPin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fbe5b8" />
                  <stop offset="0.5" stopColor="#d9ae68" />
                  <stop offset="1" stopColor="#9a6c30" />
                </linearGradient>
              </defs>

              {/* Soft map rings */}
              <ellipse cx="260" cy="190" rx="232" ry="164" fill="none" stroke="#c49a54" strokeOpacity="0.1" />
              <ellipse cx="260" cy="190" rx="178" ry="122" fill="none" stroke="#c49a54" strokeOpacity="0.12" strokeDasharray="1 7" />
              <ellipse cx="260" cy="190" rx="122" ry="84" fill="none" stroke="#c49a54" strokeOpacity="0.12" />
              <ellipse cx="260" cy="190" rx="66" ry="46" fill="none" stroke="#c49a54" strokeOpacity="0.1" strokeDasharray="1 6" />

              {/* The river: a soft glow and a fine gold line */}
              <path
                d="M 22 96 C 106 112 132 168 180 198 C 230 228 274 216 318 248 C 356 276 388 314 486 336"
                fill="none"
                stroke="#f0a24a"
                strokeOpacity="0.16"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path
                d="M 22 96 C 106 112 132 168 180 198 C 230 228 274 216 318 248 C 356 276 388 314 486 336"
                fill="none"
                stroke="url(#abtRiver)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M 150 122 C 210 142 250 118 300 138 C 344 156 372 148 410 168"
                fill="none"
                stroke="#c49a54"
                strokeOpacity="0.28"
                strokeWidth="1.2"
                strokeDasharray="2 6"
                strokeLinecap="round"
              />

              {/* A temple tower in fine line art */}
              <g
                transform="translate(318 42) scale(0.74)"
                fill="none"
                stroke="#e6c98f"
                strokeOpacity="0.5"
                strokeWidth="1.4"
                strokeLinejoin="round"
              >
                <path d="M 34 196 V 176 H 46 V 156 H 58 V 136 H 70 V 116 H 80 V 96 H 90 V 78 H 96 V 62 L 100 44 L 104 62 V 78 H 110 V 96 H 120 V 116 H 130 V 136 H 142 V 156 H 154 V 176 H 166 V 196 Z" />
                <path d="M 100 44 L 100 28" />
                <circle cx="100" cy="24" r="4" />
                <path d="M 60 196 H 140" />
                <path d="M 92 196 V 168 Q 100 158 108 168 V 196" />
              </g>

              {/* Location pin with a quiet pulse */}
              <circle className="abt-place__ping" cx="214" cy="182" r="20" fill="none" stroke="#e6c98f" strokeWidth="1.2" />
              <circle cx="214" cy="182" r="34" fill="none" stroke="#c49a54" strokeOpacity="0.32" strokeDasharray="2 5" />
              <path
                d="M 214 154 C 198 154 186 166 186 182 C 186 204 214 228 214 228 C 214 228 242 204 242 182 C 242 166 230 154 214 154 Z"
                fill="url(#abtPin)"
              />
              <circle cx="214" cy="182" r="9.5" fill="#140b08" />
              <circle cx="214" cy="182" r="3.6" fill="#fbe5b8" />

              {/* Coverage dots to the right */}
              <g fill="#e6c98f">
                <circle cx="304" cy="152" r="3" opacity="0.7" />
                <circle cx="344" cy="210" r="3" opacity="0.6" />
                <circle cx="402" cy="176" r="2.4" opacity="0.5" />
                <circle cx="372" cy="268" r="2.6" opacity="0.55" />
              </g>
              <g fill="none" stroke="#c49a54" strokeOpacity="0.26" strokeWidth="1" strokeDasharray="2 6">
                <path d="M 246 178 C 268 164 282 156 300 152" />
                <path d="M 244 190 C 282 206 306 212 340 210" />
                <path d="M 252 176 C 306 172 350 172 398 176" />
                <path d="M 238 206 C 282 248 322 266 368 268" />
              </g>
            </svg>
          </div>

          <div className="abt-place__body">
            <p className="abt-place__eyebrow abt-fade" data-reveal>
              {aboutCopy.location.eyebrow}
            </p>
            <h2 id="abt-place-title" className="abt-place__title abt-fade" data-reveal>
              <span className="abt-place__label">{aboutCopy.location.basedLabel}</span>
              {aboutCopy.location.based}
            </h2>
            <span className="abt-place__rule abt-fade" data-reveal aria-hidden="true" />
            <p
              className="abt-place__cover abt-fade"
              style={{ '--d': '140ms' } as CSSProperties}
              data-reveal
            >
              <span className="abt-place__label">{aboutCopy.location.coverLabel}</span>
              {aboutCopy.location.cover}
            </p>
          </div>
        </div>
      </section>

      {/* 6. Closing transition toward Enquiry & Booking */}
      <section className="abt-next" aria-label={aboutCopy.next.eyebrow}>
        <div className="abt-next__glow" aria-hidden="true" />
        <span className="abt-next__rule abt-fade" data-reveal aria-hidden="true" />
        <p className="abt-next__eyebrow abt-fade" data-reveal>
          {aboutCopy.next.eyebrow}
        </p>
        <h2
          className="abt-next__title abt-fade"
          style={{ '--d': '160ms' } as CSSProperties}
          data-reveal
        >
          {aboutCopy.next.title}
        </h2>
        <p
          className="abt-next__line abt-fade"
          style={{ '--d': '300ms' } as CSSProperties}
          data-reveal
        >
          {aboutCopy.next.line}
        </p>
        <p
          className="abt-next__hint abt-fade"
          style={{ '--d': '460ms' } as CSSProperties}
          data-reveal
          aria-hidden="true"
        >
          <span>{aboutCopy.next.hint}</span>
          <i className="abt-next__hint-line" />
        </p>
      </section>

      {activeIndex !== null && (
        <Lightbox
          photos={aboutVisuals}
          index={activeIndex}
          categoryLabel={aboutVisuals[activeIndex].kicker}
          mark={aboutCopy.viewerMark}
          onClose={closeViewer}
          onIndex={(index) => {
            lastTrigger.current = triggers.current.get(aboutVisuals[index].id) ?? lastTrigger.current
            setActiveIndex(index)
          }}
        />
      )}
    </section>
  )
}
