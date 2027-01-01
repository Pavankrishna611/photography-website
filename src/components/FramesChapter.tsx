import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Lightbox } from './Lightbox'
import type { LightboxPhoto } from './Lightbox'
import { opening } from '../content/opening'
import { photoFrames } from '../content/photos'
import type { PhotoFrame } from '../content/photos'
import { useReducedMotion } from '../hooks/useReducedMotion'

type PairMeta = {
  id: string
  kicker: string
  line: string
  ratio: [string, string]
  ids: [string, string]
}

const PAIRS: PairMeta[] = [
  {
    id: 'portraits',
    kicker: '01 · Portraits',
    line: 'Two quiet glances, held in warm silence before the celebration begins.',
    ratio: ['4 / 5', '4 / 5'],
    ids: ['bride', 'groom'],
  },
  {
    id: 'rituals',
    kicker: '02 · The Rituals',
    line: 'Sacred promises framed beneath marigold garlands and carved temple stone.',
    ratio: ['4 / 3', '4 / 3'],
    ids: ['couple-mandap', 'ceremony'],
  },
  {
    id: 'details',
    kicker: '03 · Joy & Details',
    line: 'The unguarded laughter and delicate touches that linger long after the night fades.',
    ratio: ['4 / 5', '4 / 3'],
    ids: ['candid', 'floral'],
  },
]

const CATEGORY_LABEL: Record<PhotoFrame['category'], string> = {
  bride: 'Bridal Portrait',
  groom: 'Groom Portrait',
  couple: 'Couple Portrait',
  ceremony: 'Wedding Ritual',
  candid: 'Candid Moment',
  details: 'Floral & Brass',
  cinematic: 'Featured Frame',
}

/**
 * Chapter 03 — Frames on Water.
 *
 * In the 3D journey (`showHero = false`), the large featured photograph is
 * already unveiled full-screen directly by the WebGL white wavering transition
 * (zero extra scrolling required), so this section goes straight into the
 * pinned left sentence + right 40% side-by-side remaining six photographs.
 *
 * In the static fallback (`showHero = true`), the large main photo is shown
 * right above the split layout.
 */
export function FramesChapter({ showHero = false }: { showHero?: boolean }) {
  const reduced = useReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const pairRefs = useRef<(HTMLDivElement | null)[]>([])
  const [heroIn, setHeroIn] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [activePair, setActivePair] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const featured = useMemo(
    () => photoFrames.find((p) => p.featured) ?? photoFrames[photoFrames.length - 1],
    [],
  )

  const byId = useMemo(
    () => new Map(photoFrames.map((p) => [p.id, p])),
    [],
  )

  // All 7 photos in viewing order (large main photo first, then the 3 pairs).
  const lightboxPhotos = useMemo<LightboxPhoto[]>(() => {
    const ordered: PhotoFrame[] = [featured]
    for (const pair of PAIRS) {
      for (const id of pair.ids) {
        const frame = byId.get(id)
        if (frame) ordered.push(frame)
      }
    }
    return ordered.map((frame) => ({
      id: frame.id,
      src: frame.src,
      width: frame.width,
      height: frame.height,
      title: CATEGORY_LABEL[frame.category],
      alt: frame.alt,
    }))
  }, [byId, featured])

  const openPhoto = useCallback(
    (id: string) => {
      const idx = lightboxPhotos.findIndex((p) => p.id === id)
      if (idx >= 0) setLightboxIndex(idx)
    },
    [lightboxPhotos],
  )

  // Reveal the large featured photograph once it enters view.
  useEffect(() => {
    const el = heroRef.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') {
      setHeroIn(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHeroIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Reveal each side-by-side pair on scroll and update the left sentence.
  useEffect(() => {
    const nodes = pairRefs.current.filter((n): n is HTMLDivElement => n !== null)
    if (!nodes.length) return

    if (reduced || typeof IntersectionObserver === 'undefined') {
      setRevealed(Object.fromEntries(PAIRS.map((p) => [p.id, true])))
      return
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const id = (entry.target as HTMLElement).dataset.pairId
          if (id) {
            setRevealed((prev) => (prev[id] ? prev : { ...prev, [id]: true }))
          }
          revealObserver.unobserve(entry.target)
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' },
    )

    const focusObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const idx = Number((entry.target as HTMLElement).dataset.pairIndex)
          if (!Number.isNaN(idx)) setActivePair(idx)
        }
      },
      { threshold: 0.45, rootMargin: '-18% 0px -22% 0px' },
    )

    for (const node of nodes) {
      revealObserver.observe(node)
      focusObserver.observe(node)
    }

    return () => {
      revealObserver.disconnect()
      focusObserver.disconnect()
    }
  }, [reduced])

  return (
    <section className="fc" id="frames" aria-labelledby="fc-title">
      {/* Static fallback only: large main photograph (in 3D mode it reveals right inside the transition). */}
      {showHero && (
        <header ref={heroRef} className={`fc-hero${heroIn || reduced ? ' is-in' : ''}`}>
          <div className="fc-hero__stage">
            <button
              type="button"
              className="fc-hero__button"
              onClick={() => openPhoto(featured.id)}
              aria-label={`Open photograph: ${CATEGORY_LABEL[featured.category]}`}
            >
              <span className="fc-hero__frame">
                <img
                  src={featured.src}
                  alt={featured.alt}
                  width={featured.width}
                  height={featured.height}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
                <span className="fc-hero__veil" aria-hidden="true" />
              </span>
            </button>

            <div className="fc-hero__meta">
              <p className="fc-hero__eyebrow">
                <span>{opening.gallery.chapterLabel}</span>
                <i aria-hidden="true" />
                <span>{opening.gallery.chapterName}</span>
              </p>
              <h2 className="fc-hero__title">
                {opening.gallery.title}
              </h2>
            </div>
          </div>
        </header>
      )}

      {/* Poetic sentence on the left, remaining 6 photos side by side on the right 40% */}
      <div className="fc-split-wrap">
        {/* Softly blurred, muted floral background held behind the scrolling split section */}
        <div className="fc-bg" aria-hidden="true">
          <div className="fc-bg__sticky">
            <img
              className="fc-bg__img"
              src="/media/hero/frames-floral-bg.jpg"
              alt=""
              width={735}
              height={490}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
            <span className="fc-bg__scrim" />
          </div>
        </div>

        <div className="fc-split">
        <aside className="fc-left" aria-label={opening.gallery.chapterName}>
          <p className="fc-left__eyebrow">
            <i aria-hidden="true" />
            <span>
              {opening.gallery.chapterLabel} — {opening.gallery.chapterName}
            </span>
          </p>
          <h2 id="fc-title" className="fc-left__headline">
            Moments that deserve to <em>live forever.</em>
          </h2>
          <span className="fc-left__rule" aria-hidden="true" />

          <div className="fc-left__caption-box" aria-live="polite">
            {PAIRS.map((pair, idx) => (
              <div
                key={pair.id}
                className={`fc-left__sentence${activePair === idx ? ' is-active' : ''}`}
              >
                <span className="fc-left__pair-kicker">{pair.kicker}</span>
                <p className="fc-left__pair-line">{pair.line}</p>
              </div>
            ))}
          </div>

          <div className="fc-left__progress" aria-hidden="true">
            {PAIRS.map((pair, idx) => (
              <span
                key={pair.id}
                className={`fc-left__pip${activePair === idx ? ' is-active' : ''}`}
              />
            ))}
          </div>
        </aside>

        <div className="fc-right" role="group" aria-label="Selected wedding moments">
          {PAIRS.map((pair, pairIdx) => (
            <div
              key={pair.id}
              ref={(el) => {
                pairRefs.current[pairIdx] = el
              }}
              data-pair-id={pair.id}
              data-pair-index={pairIdx}
              className={`fc-pair${revealed[pair.id] || reduced ? ' is-in' : ''}`}
            >
              {pair.ids.map((id, i) => {
                const frame = byId.get(id)
                if (!frame) return null
                const number = String(pairIdx * 2 + i + 1).padStart(2, '0')
                return (
                  <figure
                    key={frame.id}
                    className="fc-card"
                    style={{ '--d': `${i * 140}ms` } as CSSProperties}
                  >
                    <button
                      type="button"
                      className="fc-card__trigger"
                      onClick={() => openPhoto(frame.id)}
                      aria-label={`Open photograph: ${CATEGORY_LABEL[frame.category]}`}
                    >
                      <span
                        className="fc-card__media"
                        style={{ aspectRatio: pair.ratio[i] }}
                      >
                        <img
                          src={frame.src}
                          alt={frame.alt}
                          width={frame.width}
                          height={frame.height}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </span>
                    </button>
                    <figcaption className="fc-card__cap">
                      <span>{number}</span>
                      <span>{CATEGORY_LABEL[frame.category]}</span>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          ))}
        </div>
        </div>
      </div>

      <footer className="fc-foot">
        <span className="fc-foot__rule" aria-hidden="true" />
        <p>{opening.gallery.note}</p>
      </footer>

      {lightboxIndex !== null && (
        <Lightbox
          photos={lightboxPhotos}
          index={lightboxIndex}
          categoryLabel={opening.gallery.chapterName}
          mark={opening.gallery.note}
          onClose={() => setLightboxIndex(null)}
          onIndex={(idx) => setLightboxIndex(idx)}
        />
      )}
    </section>
  )
}
