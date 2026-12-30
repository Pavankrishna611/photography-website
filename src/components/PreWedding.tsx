import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Lightbox } from './Lightbox'
import { PreWeddingTransition } from './PreWeddingTransition'
import {
  preWeddingCategoryLabel,
  preWeddingCopy,
  preWeddingGrid,
  preWeddingStoryPhotos,
} from '../content/prewedding'
import type { PreWeddingPhoto } from '../content/prewedding'
import { useReducedMotion } from '../hooks/useReducedMotion'

/** Chapter 06 as a whole: the golden-hour doorway, then the photo story. */
export function PreWeddingChapter() {
  return (
    <>
      <PreWeddingTransition />
      <PreWedding />
    </>
  )
}

function isWideScreen() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 900px)').matches
}

/**
 * Chapter 06 — Pre-Wedding & Couple Stories.
 *
 * Normal HTML document flow after the Films chapter. The photographs, titles,
 * captions and categories all come from src/content/prewedding.ts.
 *
 * - One large main photo, with supporting photos around it in an editorial
 *   grid (single column on phones).
 * - Photos fade up gently as they enter the screen.
 * - A small, quiet parallax on wide screens.
 * - A restrained zoom on hover; a click opens the full-screen viewer.
 */
function PreWedding() {
  const reduced = useReducedMotion()

  const heroRef = useRef<HTMLElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLElement>(null)
  const [heroIn, setHeroIn] = useState(false)
  const [nextIn, setNextIn] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const triggers = useRef<Map<string, HTMLButtonElement>>(new Map())

  // Reveal the heading when it enters the view.
  useEffect(() => {
    const el = heroRef.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') {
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
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Reveal the closing chapter block when it enters the view.
  useEffect(() => {
    const el = nextRef.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') {
      setNextIn(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNextIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Reveal each photo as it enters the screen, and add a quiet parallax on
  // wide screens. Both are cleaned up on unmount.
  useEffect(() => {
    const root = storyRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('.pw-item'))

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
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' },
    )
    for (const item of items) io.observe(item)

    // Parallax: only on wide screens with a fine pointer.
    const canParallax =
      isWideScreen() && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight || 1
      for (const item of items) {
        const depth = item.querySelector<HTMLElement>('.pw-item__depth')
        if (!depth) continue
        const depthMax = Number(item.dataset.parallax || 0)
        if (!depthMax) continue
        const rect = depth.getBoundingClientRect()
        const center = rect.top + rect.height / 2
        const offset = Math.max(-1, Math.min(1, (center - vh / 2) / (vh / 2 + rect.height / 2)))
        depth.style.setProperty('--py', `${(offset * depthMax).toFixed(2)}px`)
      }
    }
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    if (canParallax) {
      update()
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
    }

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [reduced])

  // Restore focus to the photo that opened the viewer.
  const closeViewer = useCallback(() => {
    setActiveIndex(null)
    const trigger = lastTrigger.current
    lastTrigger.current = null
    if (trigger) window.requestAnimationFrame(() => trigger.focus())
  }, [])

  const openViewer = useCallback((photo: PreWeddingPhoto) => {
    const index = preWeddingStoryPhotos.findIndex((item) => item.id === photo.id)
    if (index < 0) return
    lastTrigger.current = triggers.current.get(photo.id) ?? null
    setActiveIndex(index)
  }, [])

  const goTo = useCallback((photo: PreWeddingPhoto) => {
    openViewer(photo)
  }, [openViewer])

  const renderPhoto = (photo: PreWeddingPhoto) => {
    const style = {
      '--start': photo.layout.start,
      '--span': photo.layout.span,
      '--lift': `${photo.layout.lift}px`,
    } as CSSProperties
    const number = String(preWeddingStoryPhotos.findIndex((item) => item.id === photo.id) + 1).padStart(2, '0')
    const category = preWeddingCategoryLabel(photo.category)
    return (
      <article
        key={photo.id}
        className={`pw-item${photo.main ? ' pw-item--main' : ''}`}
        data-parallax={photo.layout.parallax}
        style={style}
      >
        <div className="pw-item__depth">
          <button
            ref={(node) => {
              if (node) triggers.current.set(photo.id, node)
              else triggers.current.delete(photo.id)
            }}
            type="button"
            className="pw-item__trigger"
            onClick={() => openViewer(photo)}
            aria-label={`${preWeddingCopy.openLabel}: ${photo.title}. ${category}.`}
          >
            <span
              className="pw-item__media"
              style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
            >
              <span className="pw-item__fallback" aria-hidden="true">
                <span>{photo.title}</span>
              </span>
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading={photo.main ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                onError={(event) => {
                  const item = event.currentTarget.closest('.pw-item')
                  item?.classList.add('is-fallback')
                }}
              />
              <span className="pw-item__veil" aria-hidden="true" />
              <span className="pw-item__zoom" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" focusable="false">
                  <path
                    d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </button>

          <div className="pw-item__caption">
            <p className="pw-item__kicker">
              <span aria-hidden="true">{number}</span>
              <i aria-hidden="true" />
              {category}
            </p>
            <h3 className="pw-item__title">{photo.title}</h3>
            <p className="pw-item__line">{photo.caption}</p>
          </div>
        </div>
      </article>
    )
  }

  return (
    <section className="pw" id="prewedding" aria-labelledby="pw-title">
      {/* Golden-hour heading */}
      <header ref={heroRef} className={`pw-hero${heroIn || reduced ? ' is-in' : ''}`}>
        <div className="pw-hero__light" aria-hidden="true" />
        <div className="pw-hero__inner">
          <p className="pw-hero__eyebrow reveal" style={{ '--d': '0ms' } as CSSProperties}>
            <span className="pw-hero__eyebrow-line" aria-hidden="true" />
            <span>{preWeddingCopy.eyebrow}</span>
            <span className="pw-hero__eyebrow-line" aria-hidden="true" />
          </p>

          <h2 id="pw-title" className="pw-hero__title">
            <span className="pw-hero__title-line reveal" style={{ '--d': '160ms' } as CSSProperties}>
              {preWeddingCopy.titleLines[0]}
            </span>{' '}
            <span
              className="pw-hero__title-line pw-hero__title-line--italic reveal"
              style={{ '--d': '340ms' } as CSSProperties}
            >
              {preWeddingCopy.titleLines[1]}
            </span>
          </h2>

          <span
            className="pw-hero__rule reveal"
            style={{ '--d': '500ms' } as CSSProperties}
            aria-hidden="true"
          />

          <p className="pw-hero__support reveal" style={{ '--d': '620ms' } as CSSProperties}>
            {preWeddingCopy.support}
          </p>

          <p
            className="pw-hero__hint reveal"
            style={{ '--d': '820ms' } as CSSProperties}
            aria-hidden="true"
          >
            <span>{preWeddingCopy.hint}</span>
            <i className="pw-hero__hint-line" />
          </p>
        </div>
      </header>

      {/* Editorial photo story */}
      <div
        ref={storyRef}
        className="pw-story"
        role="group"
        aria-label={preWeddingCopy.storyLabel}
      >
        <div className="pw-grid">{preWeddingGrid.map((photo) => renderPhoto(photo))}</div>

        <footer className="pw-foot">
          <span className="pw-foot__rule" aria-hidden="true" />
          <p>{preWeddingCopy.note}</p>
        </footer>
      </div>

      {/* Closing transition toward Chapter 07 — Photography Services */}
      <section
        ref={nextRef}
        className={`pw-next${nextIn || reduced ? ' is-in' : ''}`}
        aria-label={preWeddingCopy.next.eyebrow}
      >
        <div className="pw-next__glow" aria-hidden="true" />
        <span className="pw-next__rule reveal" aria-hidden="true" />
        <p className="pw-next__eyebrow reveal" style={{ '--d': '120ms' } as CSSProperties}>
          {preWeddingCopy.next.eyebrow}
        </p>
        <h2 className="pw-next__title reveal" style={{ '--d': '240ms' } as CSSProperties}>
          {preWeddingCopy.next.title}
        </h2>
        <p className="pw-next__line reveal" style={{ '--d': '380ms' } as CSSProperties}>
          {preWeddingCopy.next.line}
        </p>
        <p className="pw-next__hint reveal" style={{ '--d': '560ms' } as CSSProperties} aria-hidden="true">
          <span>{preWeddingCopy.next.hint}</span>
          <i className="pw-next__hint-line" />
        </p>
      </section>

      {activeIndex !== null && (
        <Lightbox
          photos={preWeddingStoryPhotos}
          index={activeIndex}
          categoryLabel={preWeddingCategoryLabel(preWeddingStoryPhotos[activeIndex].category)}
          mark={preWeddingCopy.viewerMark}
          onClose={closeViewer}
          onIndex={(index) => {
            lastTrigger.current = triggers.current.get(preWeddingStoryPhotos[index].id) ?? lastTrigger.current
            goTo(preWeddingStoryPhotos[index])
          }}
        />
      )}
    </section>
  )
}
