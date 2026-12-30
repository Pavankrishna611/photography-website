import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Brand } from './Brand'
import { opening } from '../content/opening'
gsap.registerPlugin(ScrollTrigger)

/**
 * HTML overlay for the opening temple-pond courtyard (Chapters 01–02) and the
 * caption revealed over the large Chapter 03 photograph right after the white
 * wavering clears.
 */
export function OpeningOverlay() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const $ = (selector: string) => root.querySelector<HTMLElement>(selector)!

    const ctx = gsap.context(() => {
      const brand = $('.brand')
      const name = $('.brand__name')
      const rule = $('.brand__rule')
      const discipline = $('.brand__discipline')
      const tagline = $('.brand__tagline')
      const chapterOne = $('.overlay__chapter--one')
      const chapterThree = $('.overlay__chapter--three')
      const cue = $('.cue')
      const vignette = $('.overlay__vignette')
      const grain = $('.overlay__grain')
      const heroCaption = $('.hero-reveal-cap')

      // Starting state for the title card.
      gsap.set([name, discipline, tagline, chapterOne, cue, chapterThree, heroCaption], { opacity: 0 })
      gsap.set(name, { y: 30, letterSpacing: '0.3em', filter: 'blur(10px)' })
      gsap.set(rule, { scaleX: 0, opacity: 0 })
      gsap.set(discipline, { y: 10, letterSpacing: '0.22em' })
      gsap.set(tagline, { y: 14 })
      gsap.set(cue, { y: 10 })
      gsap.set(heroCaption, { y: 20 })

      let syncScroll: (() => void) | null = null

      // Opening title card, once, on arrival.
      const intro = gsap.timeline({
        defaults: { ease: 'power3.out' },
        delay: 0.35,
        onComplete: () => syncScroll?.(),
      })
      intro
        .to(name, {
          opacity: 1,
          y: 0,
          letterSpacing: '0.14em',
          filter: 'blur(0px)',
          duration: 1.9,
        })
        .to(rule, { scaleX: 1, opacity: 1, duration: 1.1, ease: 'power2.inOut' }, '-=1.05')
        .to(
          discipline,
          { opacity: 1, y: 0, letterSpacing: '0.58em', duration: 1.5 },
          '-=1.05',
        )
        .to(tagline, { opacity: 1, y: 0, duration: 1.3 }, '-=0.8')
        .to(chapterOne, { opacity: 1, duration: 1.1 }, '-=1.1')
        .to(cue, { opacity: 1, y: 0, duration: 1.1 }, '-=0.65')

      const track = document.getElementById('scroll-track')
      if (!track) return

      const scrollTl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (self.progress > 0.005) intro.progress(1)
          },
        },
      })

      scrollTl
        // Title card & cue fade cleanly as the water drop begins to fall.
        .to(brand, { opacity: 0, y: -42, filter: 'blur(6px)', duration: 0.1, ease: 'power1.in' }, 0)
        .to(cue, { opacity: 0, duration: 0.06 }, 0)
        .to(chapterOne, { opacity: 0, duration: 0.08 }, 0.08)
        // Fade vignette & grain cleanly for the white wavering peak.
        .to([vignette, grain], { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0.46)
        // Reveal Chapter 03 label + headline directly over the large photo right after the mist clears.
        .to(chapterThree, { opacity: 1, duration: 0.1 }, 0.78)
        .to(heroCaption, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.76)
        .to({}, { duration: 0.01 }, 0.99)

      syncScroll = () => {
        const trigger = scrollTl.scrollTrigger
        if (trigger && trigger.progress > 0) scrollTl.progress(trigger.progress)
      }
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div className="overlay" ref={rootRef}>
      <div className="overlay__vignette" />
      <div className="overlay__grain" />

      <div className="overlay__chapter overlay__chapter--one" aria-hidden="true">
        <span className="overlay__chapter-num">{opening.chapterLabel}</span>
        <span className="overlay__chapter-line" />
        <span>{opening.chapterName}</span>
      </div>

      <Brand />

      <div className="cue" aria-hidden="true">
        <span className="cue__label">{opening.cue}</span>
        <span className="cue__line" />
      </div>

      <div className="overlay__chapter overlay__chapter--three" aria-hidden="true">
        <span className="overlay__chapter-num">{opening.gallery.chapterLabel}</span>
        <span className="overlay__chapter-line" />
        <span>{opening.gallery.chapterName}</span>
      </div>

      <div className="hero-reveal-cap" aria-hidden="true">
        <h2 className="hero-reveal-cap__title">{opening.gallery.title}</h2>
        <p className="hero-reveal-cap__hint">
          <span>Scroll to discover</span>
          <i />
        </p>
      </div>
    </div>
  )
}
