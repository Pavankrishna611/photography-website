import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { LampGlyph } from './LampGlyph'
import { photographyServices, servicesCopy } from '../content/services'

/**
 * Lightweight lamp row for devices without WebGL, and for visitors who ask
 * for reduced motion. The same seven lamps, drawn as SVG from the same deepam
 * profile, with CSS flames. Each lamp is a normal button: hover, focus or tap
 * selects its service. No WebGL, no canvas, no animation loop.
 */
export function LampFallback({
  activeIndex,
  onHover,
  onSelect,
}: {
  activeIndex: number
  onHover: (index: number | null) => void
  onSelect: (index: number) => void
}) {
  const leave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'touch') onHover(null)
  }

  return (
    <div className="svc-fallback" role="group" aria-label={servicesCopy.stageLabel}>
      <div className="svc-fallback__row">
        {photographyServices.map((service, i) => {
          const step = i - (photographyServices.length - 1) / 2
          const active = i === activeIndex
          const style = {
            '--lift': `${Math.round((3 - Math.abs(step)) * 14)}px`,
            '--i': i,
          } as CSSProperties
          return (
            <button
              key={service.id}
              type="button"
              className={`svc-lamp-btn${active ? ' is-active' : ''}`}
              style={style}
              aria-pressed={active}
              aria-label={`${service.title} — ${servicesCopy.fallbackHint}`}
              onClick={() => onSelect(i)}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'touch') onHover(i)
              }}
              onPointerLeave={leave}
              onFocus={() => onHover(i)}
              onBlur={() => onHover(null)}
            >
              <span className="svc-lamp-btn__mirror" aria-hidden="true">
                <LampGlyph className="svc-lamp-btn__svg" />
              </span>
              <span className="svc-lamp-btn__body" aria-hidden="true">
                <LampGlyph className="svc-lamp-btn__svg" />
                <span className="svc-lamp-btn__flame" />
              </span>
            </button>
          )
        })}
      </div>
      <span className="svc-fallback__floor" aria-hidden="true" />
    </div>
  )
}
