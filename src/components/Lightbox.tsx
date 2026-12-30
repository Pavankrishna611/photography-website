import { useCallback, useEffect, useRef } from 'react'
import type { TouchEvent as ReactTouchEvent } from 'react'
import { portfolio } from '../content/portfolio'

/** The smallest set of fields the viewer needs from a photo. */
export type LightboxPhoto = {
  id: string
  src: string
  width: number
  height: number
  title: string
  alt: string
}

type LightboxProps = {
  photos: LightboxPhoto[]
  index: number
  categoryLabel: string
  /** Small note shown beside the caption. Defaults to the portfolio note. */
  mark?: string
  onClose: () => void
  onIndex: (index: number) => void
}

/**
 * Full-screen photograph viewer.
 * - Escape closes, Left/Right arrows move between photographs
 * - Previous / Next buttons, wrap around at the ends
 * - Touch swipe on phones moves between photographs
 * - Neighbouring images are preloaded so the next view is instant
 * - Page scroll is locked while it is open
 */
export function Lightbox({
  photos,
  index,
  categoryLabel,
  mark = portfolio.viewerMark,
  onClose,
  onIndex,
}: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const count = photos.length
  const photo = photos[index]

  const next = useCallback(() => onIndex((index + 1) % count), [count, index, onIndex])
  const prev = useCallback(() => onIndex((index - 1 + count) % count), [count, index, onIndex])

  // Keyboard: Escape closes, arrows move.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        prev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, onClose])

  // Lock the page scroll while the viewer is open.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  // Move focus into the viewer.
  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  // Preload the neighbouring photographs.
  useEffect(() => {
    if (count < 2) return
    const neighbours = [photos[(index + 1) % count], photos[(index - 1 + count) % count]]
    for (const item of neighbours) {
      const img = new Image()
      img.src = item.src
    }
  }, [count, index, photos])

  if (!photo) return null

  const onTouchStart = (event: ReactTouchEvent) => {
    const t = event.touches[0]
    swipe.current = { x: t.clientX, y: t.clientY }
  }

  const onTouchEnd = (event: ReactTouchEvent) => {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const t = event.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return
    if (dx < 0) next()
    else prev()
  }

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${photo.title} — enlarged photograph`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lightbox__top">
        <p className="lightbox__count" aria-live="polite">
          <span>{String(index + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
        </p>
        <button
          ref={closeRef}
          type="button"
          className="lightbox__close"
          onClick={onClose}
          aria-label="Close enlarged photograph"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path
              d="M5 5l14 14M19 5L5 19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <figure className="lightbox__figure" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <img
          key={photo.id}
          className="lightbox__img"
          src={photo.src}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          draggable={false}
        />
        <figcaption className="lightbox__caption">
          <span className="lightbox__kicker">{categoryLabel}</span>
          <span className="lightbox__title">{photo.title}</span>
          <span className="lightbox__mark">{mark}</span>
        </figcaption>
      </figure>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        onClick={prev}
        aria-label="Previous photograph"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            d="M14.5 5L7.5 12l7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        onClick={next}
        aria-label="Next photograph"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            d="M9.5 5l7 7-7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}
