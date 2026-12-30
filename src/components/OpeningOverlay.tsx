import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Brand } from './Brand'
import { ChapterTease } from './ChapterTease'
import { MandapCopy } from './MandapCopy'
import { PhotosCopy } from './PhotosCopy'
import { opening } from '../content/opening'
import { portfolio } from '../content/portfolio'
gsap.registerPlugin(ScrollTrigger)

/**
 * HTML layer over the 3D scene. One scroll timeline drives every text state
 * of the whole journey (raw scroll progress 0 → 1).
 *
 * Chapters 01–03 sit on the scroll track. Positions are raw scroll progress
 * (0 → 1) and line up with the camera keys in CameraRig.tsx. The full list is
 * written beside the timeline below. After the camera crosses the central
 * print, the warm gallery veil stays opaque behind the gallery that rises in.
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
      const chapterTwo = $('.overlay__chapter--two')
      const cue = $('.cue')
      const tease = $('.teaser')
      const veil = $('.overlay__veil')
      const mandapCopy = $('.mandap-copy')
      const chapterThree = $('.overlay__chapter--three')
      const photosCopy = $('.photos-copy')
      const mediaNote = $('.media-note')
      const galleryVeil = $('.gallery-veil')
      const galleryDoor = $('.gallery-door')

      // Starting state for the title card.
      gsap.set([name, discipline, tagline, chapterOne, cue], { opacity: 0 })
      gsap.set(name, { y: 30, letterSpacing: '0.3em', filter: 'blur(10px)' })
      gsap.set(rule, { scaleX: 0, opacity: 0 })
      gsap.set(discipline, { y: 10, letterSpacing: '0.22em' })
      gsap.set(tagline, { y: 14 })
      gsap.set(cue, { y: 10 })
      gsap.set(
        [tease, veil, chapterTwo, mandapCopy, chapterThree, photosCopy, mediaNote, galleryVeil, galleryDoor],
        { opacity: 0 },
      )

      // If the visitor scrolls before the intro finishes, re-sync the scroll
      // timeline once the intro ends so the title card never lingers.
      let syncScroll: (() => void) | null = null

      // Opening title card, once, on arrival.
      const intro = gsap.timeline({
        defaults: { ease: 'power3.out' },
        delay: 0.45,
        onComplete: () => syncScroll?.(),
      })
      intro
        .to(name, {
          opacity: 1,
          y: 0,
          letterSpacing: '0.14em',
          filter: 'blur(0px)',
          duration: 2.1,
        })
        .to(rule, { scaleX: 1, opacity: 1, duration: 1.2, ease: 'power2.inOut' }, '-=1.15')
        .to(
          discipline,
          { opacity: 1, y: 0, letterSpacing: '0.58em', duration: 1.7 },
          '-=1.15',
        )
        .to(tagline, { opacity: 1, y: 0, duration: 1.4 }, '-=0.9')
        .to(chapterOne, { opacity: 1, duration: 1.2 }, '-=1.2')
        .to(cue, { opacity: 1, y: 0, duration: 1.2 }, '-=0.7')

      // Scroll-driven part. Native scroll stays in control.
      // This is the only ScrollTrigger that drives the HTML; the 3D side
      // shares the same track through App.tsx → journey.target.
      const track = document.getElementById('scroll-track')
      if (!track) return

      const scrollTl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // If the visitor scrolls during the opening title animation,
            // finish it at once so it can never fight the scroll timeline.
            if (self.progress > 0.005) intro.progress(1)
          },
        },
      })

      // All positions below are raw scroll progress (0 → 1) on the track,
      // written to match the camera keys in CameraRig.tsx:
      //   0.000–0.075  brand title card leaves; the lamp approach begins
      //   0.075–0.195  "01 — The First Lamp" stays; camera glides to the flame
      //   0.165–0.255  "Chapter 02 — The Mandap" card over the lamp reflection
      //   0.210–0.360  warm veil: the dive through the reflection
      //   0.255–0.540  "02 — The Mandap": the lit mandap rises through the veil
      //   0.400–0.518  mandap quote
      //   0.550–0.710  "03 — Frames on Water": the photographs rise
      //   0.585–0.715  photographs title and the small media note
      //   0.800–0.865  warm gallery veil as the camera crosses the central print
      //   0.835–0.930  gallery doorway title on the veil, handing over to the
      //                real gallery heading that rises from 0.913.
      scrollTl
        // Chapter 01 title card leaves; the small chapter mark stays a little longer.
        .to(brand, { opacity: 0, y: -46, filter: 'blur(6px)', duration: 0.05, ease: 'power1.in' }, 0)
        .to(chapterOne, { opacity: 0, duration: 0.028 }, 0.195)
        .to(cue, { opacity: 0, duration: 0.03 }, 0)

        // Transition card, shown while the lamp reflection fills the view.
        .fromTo(
          tease,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.035, ease: 'power1.out' },
          0.165,
        )
        .to(tease, { opacity: 0, y: -18, duration: 0.03, ease: 'power1.in' }, 0.225)

        // Warm light veil: covers the dive into the reflection, then clears
        // while the camera is already rising toward the lit mandap.
        .to(veil, { opacity: 1, duration: 0.05, ease: 'power1.in' }, 0.21)
        .to(veil, { opacity: 0, duration: 0.09, ease: 'power1.out' }, 0.27)

        // Chapter 02 arrives on the bright veil, so the light is never empty.
        .to(chapterTwo, { opacity: 1, duration: 0.05 }, 0.255)
        .fromTo(
          mandapCopy,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.065, ease: 'power1.out' },
          0.4,
        )

        // Chapter 02 leaves as the camera lowers toward the water.
        .to(mandapCopy, { opacity: 0, y: -16, duration: 0.04, ease: 'power1.in' }, 0.478)
        .to(chapterTwo, { opacity: 0, duration: 0.04 }, 0.5)

        // Chapter 03 arrives as the first photographs rise from the water.
        .to(chapterThree, { opacity: 1, duration: 0.05 }, 0.55)
        .fromTo(
          photosCopy,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.06, ease: 'power1.out' },
          0.585,
        )
        .fromTo(
          mediaNote,
          { opacity: 0 },
          { opacity: 1, duration: 0.04, ease: 'power1.out' },
          0.625,
        )

        // Chapter 03 leaves as the photographs drift toward the camera.
        .to(chapterThree, { opacity: 0, duration: 0.035 }, 0.675)
        .to(photosCopy, { opacity: 0, y: -18, duration: 0.04, ease: 'power1.in' }, 0.675)
        .to(mediaNote, { opacity: 0, duration: 0.02 }, 0.7)

        // The warm gallery veil rises as the camera reaches the central print.
        // It stays opaque behind the gallery that rises in below.
        .to(galleryVeil, { opacity: 1, duration: 0.065, ease: 'power2.in' }, 0.8)

        // Gallery doorway title on the veil. It hands over to the real
        // gallery heading, which scrolls up from 0.913.
        .fromTo(
          galleryDoor,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.06, ease: 'power1.out' },
          0.835,
        )
        .to(galleryDoor, { opacity: 0, y: -22, duration: 0.04, ease: 'power1.in' }, 0.89)

        // Keep the timeline length at exactly 1 so positions equal scroll progress.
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

      <div className="teaser" aria-hidden="true">
        <ChapterTease />
      </div>

      {/* Opaque warm veil that hides the passage through the water */}
      <div className="overlay__veil" aria-hidden="true" />

      <div className="overlay__chapter overlay__chapter--two" aria-hidden="true">
        <span className="overlay__chapter-num">{opening.mandap.chapterLabel}</span>
        <span className="overlay__chapter-line" />
        <span>{opening.mandap.chapterName}</span>
      </div>

      <MandapCopy />

      <div className="overlay__chapter overlay__chapter--three" aria-hidden="true">
        <span className="overlay__chapter-num">{opening.gallery.chapterLabel}</span>
        <span className="overlay__chapter-line" />
        <span>{opening.gallery.chapterName}</span>
      </div>

      <PhotosCopy />

      <p className="media-note">{opening.gallery.note}</p>

      {/* Warm light doorway for the pass through the central photograph */}
      <div className="gallery-veil" aria-hidden="true" />

      {/* Gallery title shown on the doorway, as part of the transition */}
      <div className="gallery-door" aria-hidden="true">
        <p className="gallery-door__eyebrow">{portfolio.eyebrow}</p>
        <h2 className="gallery-door__title">
          {portfolio.titleLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p className="gallery-door__line">{portfolio.hint}</p>
      </div>
    </div>
  )
}
