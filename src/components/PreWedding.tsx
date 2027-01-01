import { useEffect, useMemo, useRef, useState } from 'react'
import DomeGallery from './DomeGallery'
import FoldText from './FoldText'
import { preWeddingCopy } from '../content/prewedding'
import { useLiveContent } from '../lib/contentStore'
import { useReducedMotion } from '../hooks/useReducedMotion'

/** Chapter 06 — Pre-Wedding & Couple Stories. */
export function PreWeddingChapter() {
  return <PreWedding />
}

/**
 * Chapter 06 — Pre-Wedding & Couple Stories.
 *
 * Opens directly on the interactive 3D <DomeGallery /> displaying the
 * pre-wedding photographs from src/content/prewedding.ts in full color. Drag
 * to orbit the dome; click any tile to enlarge it.
 */
function PreWedding() {
  const reduced = useReducedMotion()
  const { preWeddingPhotos } = useLiveContent()

  const nextRef = useRef<HTMLElement>(null)
  const [nextIn, setNextIn] = useState(false)

  const domeImages = useMemo(
    () =>
      preWeddingPhotos.map((photo) => ({
        src: photo.src,
        alt: photo.alt,
      })),
    [preWeddingPhotos],
  )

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

  return (
    <section className="pw" id="prewedding" aria-label={preWeddingCopy.chapterName}>
      {/* Interactive 3D DomeGallery of Chapter 06 photos */}
      <div className="pw-dome" role="region" aria-label={preWeddingCopy.storyLabel}>
        <DomeGallery
          images={domeImages}
          minRadius={750}
          maxVerticalRotationDeg={6}
          dragDampening={1.8}
          overlayBlurColor="#0b0705"
          grayscale={false}
        />
      </div>

      {/* Closing transition toward Chapter 07 — Photography Services */}
      <section
        ref={nextRef}
        className={`pw-next${nextIn || reduced ? ' is-in' : ''}`}
        aria-label={preWeddingCopy.next.title}
      >
        <h2 className="pw-next__title">
          <FoldText
            text={preWeddingCopy.next.title}
            foldStyle="paper"
            splitBy="char"
            hinge="top"
            trigger="scroll"
            foldAngle={92}
            duration={0.65}
            stagger={0.045}
            staggerFrom="start"
            ease="power3.out"
            hoverRefold={true}
            refoldRadius={140}
            refoldAngle={45}
            perspective={700}
            creaseShading={0.55}
            fontSize="inherit"
            fontWeight="inherit"
          />
        </h2>
        <p className="pw-next__line">
          <FoldText
            text={preWeddingCopy.next.line}
            foldStyle="paper"
            splitBy="word"
            hinge="top"
            trigger="scroll"
            foldAngle={92}
            duration={0.65}
            stagger={0.045}
            staggerFrom="start"
            ease="power3.out"
            hoverRefold={true}
            refoldRadius={140}
            refoldAngle={45}
            perspective={700}
            creaseShading={0.55}
            fontSize="inherit"
            fontWeight="inherit"
          />
        </p>
      </section>
    </section>
  )
}
