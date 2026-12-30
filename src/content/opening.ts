/**
 * All visitor-facing copy for the opening and mandap chapters lives here.
 * Change text in this file only; no component edits are needed.
 */
export const opening = {
  name: 'Justin Dev',
  discipline: 'Photography',
  tagline: 'Capturing Moments. Creating Memories.',
  cue: 'Scroll to experience',
  chapterLabel: '01',
  chapterName: 'The First Lamp',
  /* Short card shown while the reflection fills the view (the transition). */
  nextChapter: {
    eyebrow: 'Chapter 02',
    title: 'The Mandap',
    line: 'The wedding rises from the water.',
  },
  /* Chapter 02 — The Grand Mandap */
  mandap: {
    chapterLabel: '02',
    chapterName: 'The Mandap',
    quote: 'Every love story deserves to be remembered.',
    line: 'Wedding Photography | Cinematic Films',
  },
  /* Chapter 03 — Frames on Water */
  gallery: {
    chapterLabel: '03',
    chapterName: 'Frames on Water',
    title: 'Every frame holds a story.',
    line: 'Moments that deserve to live forever.',
    note: 'Placeholder imagery — not client work',
  },
} as const
