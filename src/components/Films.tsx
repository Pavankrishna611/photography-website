import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { FilmPlayer } from './FilmPlayer'
import { allFilms, filmCategories, filmsCopy, formatFilmTime } from '../content/films'
import type { Film, FilmCategoryId } from '../content/films'
import { useReducedMotion } from '../hooks/useReducedMotion'

const FIRST_CAT = filmCategories[0]
/** Cross-fade time when the featured film or the collection changes. */
const SWAP_MS = 220

/** Chapter 05 — The Cinematic Wedding Films Experience. */
export function FilmsChapter() {
  return <Films />
}

function SlotPlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path d="M8.2 5.2v13.6L19 12z" fill="currentColor" />
    </svg>
  )
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 9.2v5.6L15 12z" fill="currentColor" />
    </svg>
  )
}

/**
 * Chapter 05 — The Cinematic Wedding Films Experience.
 *
 * Normal HTML document flow after the gallery transition. In the 3D journey it
 * sits over the fixed stage in the dark; in the static fallback it simply
 * follows the portfolio. Video playback is plain HTML <video>: it does not
 * touch the 3D scene or GSAP.
 *
 * - Featured player at the top, with the film title and description beside it.
 * - Five collections in a tab bar; each collection lists its film slots.
 * - Choosing a slot (or a collection) cross-fades the featured film.
 * - Every video, poster, title, category and description comes from
 *   src/content/films.ts.
 */
function Films() {
  const reduced = useReducedMotion()

  const [activeCatId, setActiveCatId] = useState<FilmCategoryId>(FIRST_CAT.id)
  const [shownCatId, setShownCatId] = useState<FilmCategoryId>(FIRST_CAT.id)
  const [filmId, setFilmId] = useState<string>(FIRST_CAT.films[0].id)
  const [stageLeaving, setStageLeaving] = useState(false)
  const [listLeaving, setListLeaving] = useState(false)
  const [heroIn, setHeroIn] = useState(false)
  const [stageIn, setStageIn] = useState(false)

  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const stageTimer = useRef<number | null>(null)
  const listTimer = useRef<number | null>(null)

  const shownCat = filmCategories.find((cat) => cat.id === shownCatId) ?? FIRST_CAT
  const shownFilm = allFilms.find((film) => film.id === filmId) ?? allFilms[0]
  const shownIndex = filmCategories.findIndex((cat) => cat.id === shownCatId)

  // Clear pending swap timers if the section unmounts.
  useEffect(
    () => () => {
      if (stageTimer.current) window.clearTimeout(stageTimer.current)
      if (listTimer.current) window.clearTimeout(listTimer.current)
    },
    [],
  )

  // Reveal the heading when this section enters the view.
  useEffect(() => {
    const el = heroRef.current
    if (!el || reduced) return
    if (typeof IntersectionObserver === 'undefined') {
      setHeroIn(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHeroIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Reveal the featured film preview once the heading has settled and the
  // visitor scrolls on to it.
  useEffect(() => {
    const el = stageRef.current
    if (!el || reduced) return
    if (typeof IntersectionObserver === 'undefined') {
      setStageIn(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStageIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.22 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Warm the posters of a collection before it is chosen.
  const prefetch = useCallback((id: FilmCategoryId) => {
    const cat = filmCategories.find((item) => item.id === id)
    if (!cat) return
    for (const film of cat.films) {
      const img = new Image()
      img.src = film.poster
    }
  }, [])

  // Show a film in the featured player with a soft cross-fade.
  const selectFilm = useCallback(
    (film: Film) => {
      if (film.id === filmId) return

      // Bring the player back into view if it is above the screen.
      const stage = stageRef.current
      if (stage && stage.getBoundingClientRect().top < -20) {
        stage.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
      }

      if (reduced) {
        setFilmId(film.id)
        return
      }

      if (stageTimer.current) window.clearTimeout(stageTimer.current)
      setStageLeaving(true)
      stageTimer.current = window.setTimeout(() => {
        stageTimer.current = null
        setFilmId(film.id)
        setStageLeaving(false)
      }, SWAP_MS)
    },
    [filmId, reduced],
  )

  // Switch collection: fade the list, then show its first film.
  const selectCategory = useCallback(
    (id: FilmCategoryId) => {
      if (id === activeCatId) return
      setActiveCatId(id)
      const cat = filmCategories.find((item) => item.id === id) ?? FIRST_CAT
      const nextFilm = cat.films[0]

      if (reduced) {
        setShownCatId(id)
        setFilmId(nextFilm.id)
        setStageLeaving(false)
        setListLeaving(false)
        return
      }

      if (listTimer.current) window.clearTimeout(listTimer.current)
      if (stageTimer.current) window.clearTimeout(stageTimer.current)
      setListLeaving(true)
      setStageLeaving(true)

      listTimer.current = window.setTimeout(() => {
        listTimer.current = null
        setShownCatId(cat.id)
        setListLeaving(false)
      }, SWAP_MS)
      stageTimer.current = window.setTimeout(() => {
        stageTimer.current = null
        setFilmId(nextFilm.id)
        setStageLeaving(false)
      }, SWAP_MS)
    },
    [activeCatId, reduced],
  )

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const total = filmCategories.length
    let nextIndex = -1
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % total
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + total) % total
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = total - 1
    if (nextIndex < 0) return

    event.preventDefault()
    const nextCat = filmCategories[nextIndex]
    prefetch(nextCat.id)
    selectCategory(nextCat.id)
    requestAnimationFrame(() => document.getElementById(`films-tab-${nextCat.id}`)?.focus())
  }

  return (
    <section className="films" id="films" aria-labelledby="films-title">
      <header ref={heroRef} className={`films__hero${heroIn || reduced ? ' is-in' : ''}`}>
        <p className="films__eyebrow reveal" style={{ '--d': '0ms' } as CSSProperties}>
          <span className="films__eyebrow-line" aria-hidden="true" />
          <span>{filmsCopy.eyebrow}</span>
          <span className="films__eyebrow-line" aria-hidden="true" />
        </p>

        <h2 id="films-title" className="films__title">
          <span className="films__title-line reveal" style={{ '--d': '140ms' } as CSSProperties}>
            {filmsCopy.titleLines[0]}
          </span>{' '}
          <span
            className="films__title-line films__title-line--italic reveal"
            style={{ '--d': '300ms' } as CSSProperties}
          >
            {filmsCopy.titleLines[1]}
          </span>
        </h2>

        <span className="films__rule reveal" style={{ '--d': '440ms' } as CSSProperties} aria-hidden="true" />

        <p className="films__support reveal" style={{ '--d': '540ms' } as CSSProperties}>
          {filmsCopy.support}
        </p>

        <p className="films__hint reveal" style={{ '--d': '720ms' } as CSSProperties} aria-hidden="true">
          <span>{filmsCopy.hint}</span>
          <i className="films__hint-line" />
        </p>
      </header>

      {/* Sticky category tab bar — placed above the video player, matching Chapter 04 */}
      <div className="films__tabs">
        <div className="films__tablist" role="tablist" aria-label={filmsCopy.tabsLabel}>
          {filmCategories.map((cat, i) => {
            const active = cat.id === activeCatId
            return (
              <button
                key={cat.id}
                id={`films-tab-${cat.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="films-panel"
                tabIndex={active ? 0 : -1}
                className={`films__tab${active ? ' is-active' : ''}`}
                onClick={() => selectCategory(cat.id)}
                onPointerEnter={() => {
                  if (cat.id !== activeCatId) prefetch(cat.id)
                }}
                onKeyDown={(event) => onTabKeyDown(event, i)}
              >
                <span className="films__tab-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Featured film: large player + title and description */}
      <div
        ref={stageRef}
        className={`films__stage${stageLeaving ? ' is-leaving' : ''}${stageIn || reduced ? ' is-in' : ''}`}
        aria-busy={stageLeaving}
      >
        <div className="films__player">
          <FilmPlayer key={shownFilm.id} film={shownFilm} />
        </div>

        <aside className="films__info">
          <p className="films__kicker">
            <span>{filmsCopy.nowShowing}</span>
            <i aria-hidden="true" />
          </p>
          <h3 className="films__film-title">{shownFilm.title}</h3>
          <p className="films__film-desc">{shownFilm.description}</p>
          <p className="films__film-meta">
            <span>{shownCat.label}</span>
            <i aria-hidden="true" />
            <span>{formatFilmTime(shownFilm.durationSeconds)}</span>
            {shownFilm.isPlaceholder && (
              <>
                <i aria-hidden="true" />
                <span>{filmsCopy.placeholderMark}</span>
              </>
            )}
          </p>

          <a
            className="films__youtube"
            href={shownFilm.youtubeUrl ?? filmsCopy.youtubeFallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${filmsCopy.youtubeLabel}: ${shownFilm.title}`}
            title={shownFilm.youtubeUrl ? shownFilm.youtubeUrl : filmsCopy.youtubeFallbackNote}
          >
            <YouTubeIcon />
            <span>{filmsCopy.youtubeLabel}</span>
            <span className="films__youtube-arrow" aria-hidden="true">↗</span>
          </a>
        </aside>
      </div>

      {/* Collections: film slots for the active category */}
      <div className="films__collections">
        <div
          id="films-panel"
          className={`films__panel${listLeaving ? ' is-leaving' : ''}`}
          role="tabpanel"
          aria-labelledby={`films-tab-${activeCatId}`}
          aria-busy={listLeaving}
        >
          <div className="films__panel-head">
            <p className="films__chapter-label">
              <span>{String(shownIndex + 1).padStart(2, '0')}</span>
              <i aria-hidden="true" />
              {shownCat.label}
            </p>
            <h3 className="films__chapter-line">{shownCat.line}</h3>
          </div>

          <div className="films__slots" key={shownCat.id} role="group" aria-label={filmsCopy.slotsLabel}>
            {shownCat.films.map((film, i) => {
              const isActive = film.id === shownFilm.id && !stageLeaving
              return (
                <button
                  key={film.id}
                  type="button"
                  className={`slot${isActive ? ' is-active' : ''}`}
                  style={{ '--i': i } as CSSProperties}
                  onClick={() => selectFilm(film)}
                  aria-pressed={isActive}
                  aria-label={`${filmsCopy.playLabel}: ${film.title}.${film.isPlaceholder ? ' ' + filmsCopy.placeholderMeta + '.' : ''}`}
                >
                  <span className="slot__index" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="slot__thumb">
                    <img
                      src={film.poster}
                      alt=""
                      width={film.width}
                      height={film.height}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                    <span className="slot__play" aria-hidden="true">
                      <SlotPlayIcon />
                    </span>
                  </span>
                  <span className="slot__body">
                    <span className="slot__title">{film.title}</span>
                    <span className="slot__desc">{film.description}</span>
                  </span>
                  <span className="slot__meta">
                    <span className="slot__time">{formatFilmTime(film.durationSeconds)}</span>
                    {isActive ? (
                      <span className="slot__mark slot__mark--now">{filmsCopy.nowShowing}</span>
                    ) : (
                      film.isPlaceholder && <span className="slot__mark">{filmsCopy.placeholderMark}</span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <footer className="films__foot">
        <span className="films__foot-rule" aria-hidden="true" />
        <p>{filmsCopy.note}</p>
      </footer>
    </section>
  )
}
