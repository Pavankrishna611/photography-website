import { opening } from '../content/opening'

/** Small chapter card that closes the opening and points to the next world. */
export function ChapterTease() {
  return (
    <div className="tease">
      <p className="tease__eyebrow">{opening.nextChapter.eyebrow}</p>
      <h2 className="tease__title">{opening.nextChapter.title}</h2>
      <p className="tease__line">{opening.nextChapter.line}</p>
    </div>
  )
}
