import { opening } from '../content/opening'

/** Chapter 03 text overlay: title and supporting line for the floating photographs. */
export function PhotosCopy() {
  return (
    <div className="photos-copy">
      <p className="photos-copy__title">{opening.gallery.title}</p>
      <span className="photos-copy__rule" aria-hidden="true" />
      <p className="photos-copy__line">{opening.gallery.line}</p>
    </div>
  )
}
