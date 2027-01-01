import { Brand } from './Brand'
import { FramesChapter } from './FramesChapter'
import { Portfolio } from './Portfolio'
import { FilmsChapter } from './Films'
import { PreWeddingChapter } from './PreWedding'
import { ServicesChapter } from './Services'
import { AboutChapter } from './About'
import { EnquiryChapter } from './Enquiry'
import { WhatsAppFloat } from './WhatsAppFloat'

/**
 * Lightweight fallback: shown when WebGL is missing, when the device is too
 * slow, or when the visitor prefers reduced motion.
 */
export function StaticHero() {
  return (
    <main className="static">
      <section className="static__hero" aria-label="Justin Dev Photography — The Mandap">
        <picture className="static__picture">
          <img
            className="static__art"
            src="/media/hero/mandap-courtyard.jpg"
            alt="A traditional carved stone temple mandap adorned with marigold garlands, banana leaves, standing brass deepams and lotus flowers mirrored in calm water at golden sunset."
            width={1672}
            height={941}
            decoding="async"
            fetchPriority="high"
          />
        </picture>

        <Brand />
      </section>

      {/* Chapter 03 — large main photo followed by left sentence & right 40% side-by-side photos. */}
      <FramesChapter showHero />

      {/* Chapter 04 — the portfolio works as normal HTML in every mode. */}
      <Portfolio />

      {/* Chapter 05 — the films work in every mode. */}
      <FilmsChapter />

      {/* Chapter 06 — the pre-wedding story works in every mode. */}
      <PreWeddingChapter />

      {/* Chapter 07 — the seven lamps work in every mode. */}
      <ServicesChapter />

      {/* Chapter 08 — the About story works in every mode. */}
      <AboutChapter />

      {/* Chapter 09 — the enquiry form works in every mode. */}
      <EnquiryChapter />
      <WhatsAppFloat alwaysVisible />
    </main>
  )
}
