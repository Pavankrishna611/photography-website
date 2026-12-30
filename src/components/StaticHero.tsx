import { Brand } from './Brand'
import { MandapCopy } from './MandapCopy'
import { PhotosCopy } from './PhotosCopy'
import { Portfolio } from './Portfolio'
import { FilmsChapter } from './Films'
import { PreWeddingChapter } from './PreWedding'
import { ServicesChapter } from './Services'
import { AboutChapter } from './About'
import { EnquiryChapter } from './Enquiry'
import { opening } from '../content/opening'

/**
 * Lightweight fallback: shown when WebGL is missing, when the device is too
 * slow, or when the visitor prefers reduced motion.
 * It uses three still images rendered from the same 3D scenes — no WebGL needed:
 * Chapter 01 The First Lamp, Chapter 02 The Mandap, Chapter 03 Frames on Water.
 */
export function StaticHero() {
  return (
    <main className="static">
      <section className="static__hero" aria-label="Justin Dev Photography — The First Lamp">
        <picture className="static__picture">
          <source media="(max-width: 767px)" srcSet="/fallback/lamp-mobile.jpg" />
          <img
            className="static__art"
            src="/fallback/lamp-desktop.jpg"
            alt="A brass oil lamp burning above still water, with its reflection below."
            width={1600}
            height={1000}
            decoding="async"
            fetchPriority="high"
          />
        </picture>

        <Brand />
      </section>

      <section className="static-mandap" aria-label="Chapter 02 — The Mandap">
        <picture className="static-mandap__picture">
          <source media="(max-width: 767px)" srcSet="/fallback/mandap-mobile.jpg" />
          <img
            className="static-mandap__art"
            src="/fallback/mandap-desktop.jpg"
            alt="A traditional South Indian wedding mandap with carved pillars, marigold garlands and brass lamps, standing in calm water at sunset."
            width={1600}
            height={1000}
            loading="lazy"
            decoding="async"
          />
        </picture>

        <MandapCopy />
      </section>

      <section className="static-gallery" aria-label="Chapter 03 — Frames on Water">
        <picture className="static-gallery__picture">
          <source media="(max-width: 767px)" srcSet="/fallback/gallery-mobile.jpg" />
          <img
            className="static-gallery__art"
            src="/fallback/gallery-desktop.jpg"
            alt="Framed wedding photographs — placeholders, not client work — float above the water in front of the mandap at dusk."
            width={1600}
            height={1000}
            loading="lazy"
            decoding="async"
          />
        </picture>

        <PhotosCopy />
        <p className="media-note">{opening.gallery.note}</p>
      </section>

      {/* Chapter 04 — the portfolio works as normal HTML in every mode. */}
      <Portfolio />

      {/* Chapter 05 — the cinema doorway and the films work in every mode. */}
      <FilmsChapter />

      {/* Chapter 06 — the golden-hour doorway and the pre-wedding story work in every mode. */}
      <PreWeddingChapter />

      {/* Chapter 07 — the lamp hall and the seven lamps work in every mode. */}
      <ServicesChapter />

      {/* Chapter 08 — the camera doorway and the About story work in every mode. */}
      <AboutChapter />

      {/* Chapter 09 — the lamp-lit doorway and the enquiry form work in every mode. */}
      <EnquiryChapter />
    </main>
  )
}
