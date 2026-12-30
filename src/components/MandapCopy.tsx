import { opening } from '../content/opening'

/** Chapter 02 text overlay: the promise line and the services line. */
export function MandapCopy() {
  return (
    <div className="mandap-copy">
      <p className="mandap-copy__quote">{opening.mandap.quote}</p>
      <span className="mandap-copy__rule" aria-hidden="true" />
      <p className="mandap-copy__line">{opening.mandap.line}</p>
    </div>
  )
}
