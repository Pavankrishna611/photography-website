import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ServicesTransition } from './ServicesTransition'
import { LampFallback } from './LampFallback'
import { LampGlyph } from './LampGlyph'
import { photographyServices, servicesCopy } from '../content/services'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useDeviceTier } from '../hooks/useDeviceTier'

gsap.registerPlugin(ScrollTrigger)

// The 3D seven-lamp scene loads only when it is needed (WebGL + motion allowed).
const ServicesScene = lazy(() => import('../experience/ServicesScene'))

/** Chapter 07 as a whole: the lamp-hall doorway, the heading, the seven lamps. */
export function ServicesChapter() {
  return (
    <>
      <ServicesTransition />
      <Services />
    </>
  )
}

/** If the 3D scene fails to load, the HTML lamps take over. */
class SceneBoundary extends Component<{ fallback: ReactNode; children?: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ExploreIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        d="M5 12h13M12.5 6.2L18.3 12l-5.8 5.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false">
      <path
        d="M6 6l12 12M18 6L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Chapter 07 — The Seven Brass Lamps: Photography Services.
 *
 * - Heading: EVERY MOMENT. EVERY EMOTION. EVERY FRAME.
 * - Seven lamps on a dark polished floor; each lamp is one service.
 *   Desktop: hover a lamp (or its name in the list) to read the service.
 *   Phones: tap a lamp, or use the seven-button list — no hover needed.
 * - "Explore Service" opens a short detail panel for the selected service.
 * - All text and optional images come from src/content/services.ts.
 * - Low-power / no-WebGL / reduced-motion visitors get the HTML lamp row.
 */
function Services() {
  const reduced = useReducedMotion()
  const tier = useDeviceTier()
  const use3D = !reduced && tier !== 'fallback'

  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [inView, setInView] = useState(false)

  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const active = hovered ?? selected
  const service = photographyServices[Math.min(Math.max(active, 0), photographyServices.length - 1)]
  const coarse = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
    [],
  )

  // Show a pointer cursor while a lamp is under the mouse.
  useEffect(() => {
    if (hovered === null) return
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  // Render the 3D scene only while the stage is on screen.
  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '120px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Smooth GSAP scroll-triggered reveals. Skipped for reduced motion, so the
  // content is simply visible.
  useEffect(() => {
    const root = rootRef.current
    if (!root || reduced) return
    let cancelled = false
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh()
    }
    // Web fonts can change line heights after the triggers are placed.
    // Refresh once the fonts and the page have settled.
    if (document.fonts?.ready) document.fonts.ready.then(refresh)
    window.addEventListener('load', refresh)

    const ctx = gsap.context(() => {
      const reveals = gsap.utils.toArray<HTMLElement>('.svc-reveal', root)
      for (const el of reveals) {
        const delay = Number(el.dataset.delay || 0) / 1000
        gsap.fromTo(
          el,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1.05,
            delay,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        )
      }

      const stage = root.querySelector<HTMLElement>('.svc-stage')
      if (stage) {
        gsap.fromTo(
          stage,
          { opacity: 0, y: 46, scale: 0.975 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.2,
            ease: 'power2.out',
            scrollTrigger: { trigger: stage, start: 'top 86%', once: true },
          },
        )
      }

      const rail = root.querySelector<HTMLElement>('.svc-rail')
      const railButtons = gsap.utils.toArray<HTMLElement>('.svc-rail__btn', root)
      if (rail && railButtons.length) {
        gsap.fromTo(
          railButtons,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: { trigger: rail, start: 'top 90%', once: true },
          },
        )
      }
    }, root)
    return () => {
      cancelled = true
      window.removeEventListener('load', refresh)
      ctx.revert()
    }
  }, [reduced])

  const select = useCallback((index: number) => {
    if (index < 0 || index >= photographyServices.length) return
    setSelected(index)
  }, [])

  const onHover = useCallback((index: number | null) => {
    setHovered(index)
  }, [])

  const number = String(service.order).padStart(2, '0')

  const fallback = (
    <LampFallback activeIndex={active} onHover={onHover} onSelect={select} />
  )

  return (
    <section className="svc" id="services" aria-labelledby="svc-title" ref={rootRef}>
      {/* Heading */}
      <header className="svc-intro">
        <span className="svc-intro__light" aria-hidden="true" />
        <div className="svc-intro__inner">
          <p className="svc-intro__eyebrow svc-reveal">
            <span className="svc-intro__eyebrow-line" aria-hidden="true" />
            <span>{servicesCopy.eyebrow}</span>
            <span className="svc-intro__eyebrow-line" aria-hidden="true" />
          </p>

          <h2 id="svc-title" className="svc-intro__title">
            <span className="svc-intro__title-line svc-reveal" data-delay="120">
              {servicesCopy.titleLines[0]}
            </span>{' '}
            <span className="svc-intro__title-line svc-reveal" data-delay="240">
              {servicesCopy.titleLines[1]}
            </span>{' '}
            <span
              className="svc-intro__title-line svc-intro__title-line--gold svc-reveal"
              data-delay="360"
            >
              {servicesCopy.titleLines[2]}
            </span>
          </h2>

          <span className="svc-intro__rule svc-reveal" data-delay="460" aria-hidden="true" />

          <p className="svc-intro__support svc-reveal" data-delay="540">
            {servicesCopy.support}
          </p>

          <div className="svc-intro__flames svc-reveal" data-delay="680" aria-hidden="true">
            {photographyServices.map((item, i) => (
              <span
                key={item.id}
                className="svc-intro__flame"
                style={{ '--i': i } as CSSProperties}
              />
            ))}
          </div>
          <p className="svc-intro__hint svc-reveal" data-delay="740" aria-hidden="true">
            {servicesCopy.note}
          </p>
        </div>
      </header>

      {/* Seven lamps */}
      <div className="svc-lamps">
        <div className="svc-lamps__head">
          <p className="svc-lamps__label svc-reveal">
            <span aria-hidden="true">07</span>
            <i aria-hidden="true" />
            {servicesCopy.lampsLabel}
          </p>
        </div>

        <div
          ref={stageRef}
          className={`svc-stage${use3D ? ' has-3d' : ' no-3d'}`}
          role="group"
          aria-label={servicesCopy.stageLabel}
        >
          <div className="svc-stage__view">
            <span className="svc-stage__arch" aria-hidden="true" />
            <div className="svc-stage__canvas">
              {use3D ? (
                <SceneBoundary fallback={fallback}>
                  <Suspense fallback={fallback}>
                    <ServicesScene
                      activeIndex={active}
                      onHover={onHover}
                      onSelect={select}
                      tier={tier === 'high' ? 'high' : 'low'}
                      running={inView}
                    />
                  </Suspense>
                </SceneBoundary>
              ) : (
                fallback
              )}
            </div>
            <p className="svc-stage__hint" aria-hidden="true">
              <span className="svc-stage__hint-flame" />
              {coarse ? servicesCopy.tapHint : servicesCopy.hoverHint}
            </p>
          </div>

          <div className="svc-stage__panel" aria-live="polite">
            <p className="svc-stage__kicker">
              <span className="svc-stage__num">{number}</span>
              <i aria-hidden="true" />
              {servicesCopy.panelKicker}
            </p>
            <h3 className="svc-stage__title">{service.title}</h3>
            <p className="svc-stage__desc">{service.description}</p>
            <button
              type="button"
              className="svc-explore"
              aria-expanded={detailOpen}
              aria-controls="svc-detail"
              onClick={() => setDetailOpen((open) => !open)}
            >
              <span>{detailOpen ? servicesCopy.closeLabel : servicesCopy.exploreLabel}</span>
              <ExploreIcon />
            </button>
          </div>
        </div>

        {/* The seven services as a touch-friendly list */}
        <nav className="svc-rail" aria-label={servicesCopy.railLabel}>
          <div className="svc-rail__list" role="group" aria-label={servicesCopy.railLabel}>
            {photographyServices.map((item, i) => {
              const on = i === active
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`svc-rail__btn${on ? ' is-active' : ''}`}
                  aria-pressed={i === selected}
                  onClick={() => select(i)}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') onHover(i)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'touch') {
                      setHovered((current) => (current === i ? null : current))
                    }
                  }}
                >
                  <span className="svc-rail__num" aria-hidden="true">
                    {String(item.order).padStart(2, '0')}
                  </span>
                  <span className="svc-rail__name">{item.title}</span>
                </button>
              )
            })}
          </div>
        </nav>

        {/* Explore Service detail panel */}
        {detailOpen && (
          <section
            id="svc-detail"
            className="svc-detail"
            aria-labelledby="svc-detail-title"
            aria-live="polite"
          >
            <div className="svc-detail__media">
              {service.image ? (
                <img src={service.image} alt={service.imageAlt} loading="lazy" decoding="async" />
              ) : (
                <span className="svc-detail__lamp" aria-hidden="true">
                  <span className="svc-detail__lamp-mirror">
                    <LampGlyph className="svc-detail__glyph" />
                  </span>
                  <span className="svc-detail__lamp-body">
                    <LampGlyph className="svc-detail__glyph" />
                    <span className="svc-detail__lamp-flame" />
                  </span>
                </span>
              )}
            </div>
            <div className="svc-detail__body">
              <p className="svc-detail__kicker">
                <span>{servicesCopy.detailKicker}</span>
                <i aria-hidden="true" />
                <span>{number} / {String(photographyServices.length).padStart(2, '0')}</span>
              </p>
              <h3 id="svc-detail-title" className="svc-detail__title">
                {service.title}
              </h3>
              <p className="svc-detail__desc">{service.description}</p>
              <p className="svc-detail__note">{service.detail ?? servicesCopy.detailPlaceholder}</p>
              <button
                type="button"
                className="svc-detail__close"
                onClick={() => setDetailOpen(false)}
              >
                <span>{servicesCopy.closeLabel}</span>
                <CloseIcon />
              </button>
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
