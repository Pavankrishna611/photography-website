import { opening } from '../content/opening'

/**
 * Brand lockup: name, rule, discipline and tagline.
 * Shared by the 3D overlay and the static fallback.
 */
export function Brand() {
  return (
    <header className="brand">
      <h1 className="brand__name">{opening.name}</h1>
      <span className="brand__rule" aria-hidden="true" />
      <p className="brand__discipline">{opening.discipline}</p>
      <p className="brand__tagline">{opening.tagline}</p>
    </header>
  )
}
