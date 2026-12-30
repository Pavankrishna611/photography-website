import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Lightbox } from './Lightbox'
import { portfolio, portfolioCategories } from '../content/portfolio'
import type { PortfolioCategoryId } from '../content/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const FIRST = portfolioCategories[0]

/**
 * Chapter 04 — The Grand Wedding Portfolio Gallery.
 *
 * Normal HTML document flow after the scroll track. In the 3D journey it
 * scrolls in over the warm doorway left by the pass-through photograph; in the
 * static fallback (reduced motion / no WebGL) it simply follows the stills.
 *
 * - One sticky category bar: no page refresh, smooth fade between collections.
 * - Editorial 12-column layout on wide screens; a single calm column on phones.
 * - Photographs reveal softly as they enter the viewport (IntersectionObserver).
 * - Click / tap opens the Lightbox viewer.
 * - All image paths live in src/content/portfolio.ts.
 */
export function Portfolio() {
  const reduced = useReducedMotion()

  const [activeId, setActiveId] = useState<PortfolioCategoryId>(FIRST.id)
  const [shownId, setShownId] = useState<PortfolioCategoryId>(FIRST.id)
  const [leaving, setLeaving] = useState(false)
  const [visible, setVisible] = useState<Record<string, boolean>>({})
  const [heroIn, setHeroIn] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const heroRef = useRef<HTMLElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const swapTimer = useRef<number | null>(null)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)

  const shown = useMemo(
    () => portfolioCategories.find((cat) => cat.id === shownId) ?? FIRST,
    [shownId],
  )
  const shownIndex = portfolioCategories.findIndex((cat) => cat.id === shownId)

  // Clear a pending category swap if the section unmounts.
  useEffect(
    () => () => {
      if (swapTimer.current) window.clearTimeout(swapTimer.current)
    },
    [],
  )

  // Reveal the gallery heading when the first screen scrolls into view.
  useEffect(() => {
    const el = heroRef.current
    if (!el || reduced) return
    if (typeof IntersectionObserver === 'undefined') {
      setHeroIn(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHeroIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Reveal each photograph softly when it enters the viewport.
  useEffect(() => {
    if (reduced) return
    const grid = gridRef.current
    if (!grid) return
    const items = Array.from(grid.querySelectorAll<HTMLElement>('.portfolio__item'))
    if (!items.length) return

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(Object.fromEntries(shown.photos.map((photo) => [photo.id, true])))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        const added: string[] = []
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const id = (entry.target as HTMLElement).dataset.id
          if (id) added.push(id)
          io.unobserve(entry.target)
        }
        if (added.length) {
          setVisible((prev) => {
            const next = { ...prev }
            for (const id of added) next[id] = true
            return next
          })
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [shown, reduced])

  // Warm the first two photos of a category before it is chosen.
  const prefetch = useCallback((id: PortfolioCategoryId) => {
    const cat = portfolioCategories.find((item) => item.id === id)
    if (!cat) return
    for (const photo of cat.photos.slice(0, 2)) {
      const img = new Image()
      img.src = photo.src
    }
  }, [])

  const selectCategory = useCallback(
    (id: PortfolioCategoryId) => {
      if (id === activeId) return
      setActiveId(id)
      setLightboxIndex(null)

      // Reduced motion: swap at once, with no fade.
      if (reduced) {
        setShownId(id)
        setLeaving(false)
        setVisible({})
        window.requestAnimationFrame(() => ScrollTrigger.refresh())
        return
      }

      // Fade the old collection out, swap, then let the new one reveal.
      setLeaving(true)
      if (swapTimer.current) window.clearTimeout(swapTimer.current)
      swapTimer.current = window.setTimeout(() => {
        swapTimer.current = null
        setShownId(id)
        setLeaving(false)
        setVisible({})

        // Each collection has its own height. Refresh the scroll-triggered
        // transitions that follow, so they stay on their real positions.
        window.requestAnimationFrame(() => ScrollTrigger.refresh())

        // If the visitor is deep in the grid, bring the new collection up.
        const grid = gridRef.current
        const tabs = tabsRef.current
        if (grid) {
          const top =
            grid.getBoundingClientRect().top + window.scrollY - (tabs?.offsetHeight ?? 0) - 56
          if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' })
        }
      }, 210)
    },
    [activeId, reduced],
  )

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const total = portfolioCategories.length
    let nextIndex = -1
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % total
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + total) % total
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = total - 1
    if (nextIndex < 0) return

    event.preventDefault()
    const nextCat = portfolioCategories[nextIndex]
    prefetch(nextCat.id)
    selectCategory(nextCat.id)
    requestAnimationFrame(() =>
      document.getElementById(`portfolio-tab-${nextCat.id}`)?.focus(),
    )
  }

  const openLightbox = useCallback((index: number) => {
    const active = document.activeElement
    lastTrigger.current = active instanceof HTMLButtonElement ? active : null
    setLightboxIndex(index)
  }, [])

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
    requestAnimationFrame(() => lastTrigger.current?.focus())
  }, [])

  return (
    <section className="portfolio" id="portfolio" aria-labelledby="portfolio-title">
      <header
        ref={heroRef}
        className={`portfolio__hero${heroIn || reduced ? ' is-in' : ''}`}
      >
        <p className="portfolio__eyebrow reveal" style={{ '--d': '0ms' } as CSSProperties}>
          <span className="portfolio__eyebrow-line" aria-hidden="true" />
          <span>{portfolio.eyebrow}</span>
          <span className="portfolio__eyebrow-line" aria-hidden="true" />
        </p>

        <h2 id="portfolio-title" className="portfolio__title">
          <span
            className="portfolio__title-line reveal"
            style={{ '--d': '140ms' } as CSSProperties}
          >
            {portfolio.titleLines[0]}
          </span>{' '}
          <span
            className="portfolio__title-line portfolio__title-line--italic reveal"
            style={{ '--d': '300ms' } as CSSProperties}
          >
            {portfolio.titleLines[1]}
          </span>
        </h2>

        <span
          className="portfolio__rule reveal"
          style={{ '--d': '440ms' } as CSSProperties}
          aria-hidden="true"
        />

        <p className="portfolio__support reveal" style={{ '--d': '540ms' } as CSSProperties}>
          {portfolio.support}
        </p>

        <p className="portfolio__hint reveal" style={{ '--d': '720ms' } as CSSProperties} aria-hidden="true">
          <span>{portfolio.hint}</span>
          <i className="portfolio__hint-line" />
        </p>
      </header>

      <div className="portfolio__tabs" ref={tabsRef}>
        <div className="portfolio__tablist" role="tablist" aria-label={portfolio.tabsLabel}>
          {portfolioCategories.map((cat, i) => {
            const active = cat.id === activeId
            return (
              <button
                key={cat.id}
                id={`portfolio-tab-${cat.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="portfolio-panel"
                tabIndex={active ? 0 : -1}
                className={`portfolio__tab${active ? ' is-active' : ''}`}
                onClick={() => selectCategory(cat.id)}
                onPointerEnter={() => {
                  if (cat.id !== activeId) prefetch(cat.id)
                }}
                onKeyDown={(event) => onTabKeyDown(event, i)}
              >
                <span className="portfolio__tab-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      <div
        id="portfolio-panel"
        className={`portfolio__panel${leaving ? ' is-leaving' : ''}`}
        role="tabpanel"
        aria-labelledby={`portfolio-tab-${activeId}`}
      >
        <div className="portfolio__chapter">
          <p className="portfolio__chapter-label">
            <span>{String(shownIndex + 1).padStart(2, '0')}</span>
            <i aria-hidden="true" />
            {shown.label}
          </p>
          <h3 className="portfolio__chapter-line">{shown.line}</h3>
        </div>

        <div className="portfolio__grid" ref={gridRef} key={shown.id}>
          {shown.photos.map((photo, i) => {
            const style = {
              '--start': photo.layout.start,
              '--span': photo.layout.span,
              '--lift': `${photo.layout.lift}px`,
              '--i': i,
            } as CSSProperties
            const isIn = reduced || !!visible[photo.id]

            return (
              <figure
                key={photo.id}
                data-id={photo.id}
                className={`portfolio__item${isIn ? ' is-in' : ''}`}
                style={style}
              >
                <button
                  type="button"
                  className="portfolio__frame"
                  onClick={() => openLightbox(i)}
                  aria-label={`Open photograph: ${photo.title}. Placeholder image.`}
                >
                  <span
                    className="portfolio__mask"
                    style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                  >
                    <img
                      className="portfolio__img"
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading={i < 2 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 ? 'high' : 'auto'}
                      decoding="async"
                      draggable={false}
                      onError={(event) => {
                        event.currentTarget.style.opacity = '0'
                        event.currentTarget
                          .closest<HTMLElement>('.portfolio__frame')
                          ?.setAttribute('data-failed', 'true')
                      }}
                    />
                  </span>
                  <span className="portfolio__zoom" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" focusable="false">
                      <path
                        d="M12 5v14M5 12h14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </button>
                <figcaption className="portfolio__caption">
                  <span className="portfolio__caption-title">{photo.title}</span>
                  <span className="portfolio__caption-mark" aria-hidden="true">
                    Placeholder
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>

      <footer className="portfolio__foot">
        <span className="portfolio__foot-rule" aria-hidden="true" />
        <p>{portfolio.note}</p>
      </footer>

      {lightboxIndex !== null && (
        <Lightbox
          photos={shown.photos}
          index={Math.min(lightboxIndex, shown.photos.length - 1)}
          categoryLabel={shown.label}
          onClose={closeLightbox}
          onIndex={setLightboxIndex}
        />
      )}
    </section>
  )
}
