import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ChangeEvent } from 'react'
import { filmsCopy, formatFilmTime } from '../content/films'
import type { Film } from '../content/films'

type Props = { film: Film }

/** Controls fade away after this many milliseconds of no pointer movement. */
const IDLE_MS = 2600

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M8.2 5.2v13.6L19 12z" fill="currentColor" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <rect x="6.4" y="5.4" width="3.8" height="13.2" rx="0.6" fill="currentColor" />
      <rect x="13.8" y="5.4" width="3.8" height="13.2" rx="0.6" fill="currentColor" />
    </svg>
  )
}

function MuteIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M4.5 9.6v4.8h3.4l4.3 3.2V6.4L7.9 9.6H4.5z"
        fill="currentColor"
      />
      {muted ? (
        <path
          d="M15.4 9.8l4.2 4.4M19.6 9.8l-4.2 4.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ) : (
        <>
          <path
            d="M15.3 9.7a3.6 3.6 0 0 1 0 4.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M17.8 7.9a6.2 6.2 0 0 1 0 8.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

function FullscreenIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      {active ? (
        <path
          d="M9.5 5.2v4.3H5.2M14.5 5.2v4.3h4.3M9.5 18.8v-4.3H5.2M14.5 18.8v-4.3h4.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M5.2 9.5V5.2h4.3M18.8 9.5V5.2h-4.3M5.2 14.5v4.3h4.3M18.8 14.5v4.3h-4.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

/**
 * The featured film player.
 *
 * - A poster image shows first; the video file has `preload="none"` and is
 *   only fetched when the visitor presses play. Films never autoplay.
 * - Quiet custom controls: play/pause, seek bar, time, mute, volume and
 *   full screen. Controls fade away while the film plays and return on any
 *   pointer or key movement.
 * - Click the picture to play or pause; the big ring button starts the film.
 * - The player is keyed by film id, so a new film mounts a fresh player and
 *   the old one pauses and cleans up.
 */
export function FilmPlayer({ film }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const idleTimer = useRef<number | null>(null)

  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ended, setEnded] = useState(false)
  const [duration, setDuration] = useState(film.durationSeconds)
  const [time, setTime] = useState(0)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [fullscreen, setFullscreen] = useState(false)
  const [idle, setIdle] = useState(false)

  const clearIdle = useCallback(() => {
    if (idleTimer.current) {
      window.clearTimeout(idleTimer.current)
      idleTimer.current = null
    }
  }, [])

  // Any movement wakes the controls; they sleep again after a short pause.
  const wake = useCallback(() => {
    setIdle(false)
    clearIdle()
    if (!playing) return
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE_MS)
  }, [clearIdle, playing])

  // Stop playback and timers when the player leaves the page.
  useEffect(() => {
    const video = videoRef.current
    return () => {
      clearIdle()
      video?.pause()
    }
  }, [clearIdle])

  // Controls stay visible while paused, and sleep after a short rest while playing.
  useEffect(() => {
    clearIdle()
    setIdle(false)
    if (!playing) return
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE_MS)
    return () => clearIdle()
  }, [playing, clearIdle])

  // Keep the full-screen button in step (also when the visitor presses Escape).
  useEffect(() => {
    const onChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null }
      setFullscreen(!!(document.fullscreenElement ?? doc.webkitFullscreenElement))
    }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
    }
  }, [])

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video || failed) return
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0
      setEnded(false)
      void video.play().catch(() => {
        /* Playback was blocked or the media is not ready. Stay paused. */
      })
    } else {
      video.pause()
    }
  }, [failed])

  const toggleMute = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const next = !video.muted
    video.muted = next
    setMuted(next)
    if (!next && video.volume === 0) {
      video.volume = 0.6
      setVolume(0.6)
    }
  }, [])

  const onSeek = (event: ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video || !Number.isFinite(duration) || duration <= 0) return
    const pct = Number(event.currentTarget.value)
    const next = (pct / 100) * duration
    video.currentTime = next
    setTime(next)
    wake()
  }

  const onVolume = (event: ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const next = Number(event.currentTarget.value)
    video.volume = next
    video.muted = next === 0
    setVolume(next)
    setMuted(next === 0)
    wake()
  }

  const toggleFullscreen = useCallback(async () => {
    const el = wrapRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null
    if (!el || !video) return
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else if (el.requestFullscreen) {
        await el.requestFullscreen()
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen()
      } else if (typeof video.webkitEnterFullscreen === 'function') {
        // iPhone Safari: full screen the video itself.
        video.webkitEnterFullscreen()
      }
    } catch {
      /* Full screen is not available here. */
    }
  }, [])

  const onScreenClick = () => {
    if (!started || failed) return
    // First tap wakes sleeping controls; it does not pause by accident.
    if (idle) {
      wake()
      return
    }
    togglePlay()
  }

  const progress = duration > 0 ? Math.min(100, Math.max(0, (time / duration) * 100)) : 0
  const volValue = muted ? 0 : volume
  const bigLabel = started
    ? `${filmsCopy.resumeLabel}: ${film.title}`
    : `${filmsCopy.playLabel}: ${film.title}`

  return (
    <div
      ref={wrapRef}
      className={`player${started ? ' is-started' : ''}${playing ? ' is-playing' : ''}${
        idle ? ' is-idle' : ''
      }${failed ? ' is-failed' : ''}`}
      onPointerMove={wake}
      onPointerDown={wake}
    >
      <div
        className="player__screen"
        style={{ aspectRatio: `${film.width} / ${film.height}` }}
        onClick={onScreenClick}
      >
        <video
          ref={videoRef}
          className="player__video"
          src={film.src}
          poster={film.poster}
          preload="none"
          playsInline
          onPlay={() => {
            setStarted(true)
            setEnded(false)
            setPlaying(true)
          }}
          onPlaying={() => {
            setWaiting(false)
            setPlaying(true)
          }}
          onPause={() => setPlaying(false)}
          onWaiting={() => setWaiting(true)}
          onTimeUpdate={(event) => {
            if (!ended) setTime(event.currentTarget.currentTime)
          }}
          onLoadedMetadata={(event) => {
            const d = event.currentTarget.duration
            if (Number.isFinite(d) && d > 0) setDuration(d)
          }}
          onEnded={(event) => {
            // Back to the poster, ready for a replay.
            event.currentTarget.currentTime = 0
            setPlaying(false)
            setWaiting(false)
            setStarted(false)
            setEnded(true)
            setTime(0)
          }}
          onError={() => {
            setFailed(true)
            setWaiting(false)
            setPlaying(false)
          }}
        />

        <div className="player__veil" aria-hidden="true" />

        {!failed && (
          <div className={`player__poster${started ? ' is-gone' : ''}`} aria-hidden="true">
            <img src={film.poster} alt="" draggable={false} decoding="async" />
          </div>
        )}

        {film.isPlaceholder && !failed && (
          <span className="player__badge">{filmsCopy.placeholderBadge}</span>
        )}

        {failed ? (
          <p className="player__message" role="status">
            {filmsCopy.unavailable}
          </p>
        ) : (
          <button
            type="button"
            className="player__bigplay"
            onClick={(event) => {
              event.stopPropagation()
              togglePlay()
            }}
            aria-label={bigLabel}
          >
            <span className="player__bigplay-ring">
              <PlayIcon />
            </span>
            <span className="player__bigplay-text">
              {started ? filmsCopy.resumeLabel : filmsCopy.playLabel}
            </span>
          </button>
        )}

        {waiting && !failed && (
          <span className="player__loading" role="status">
            {filmsCopy.loading}
          </span>
        )}
      </div>

      <div className="player__controls">
        <div className="player__row">
          <button
            type="button"
            className="player__btn"
            onClick={togglePlay}
            disabled={failed}
            aria-label={playing ? filmsCopy.pauseLabel : filmsCopy.playLabel}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>

          <span className="player__time" aria-hidden="true">
            <span>{formatFilmTime(time)}</span>
            <i>/</i>
            {formatFilmTime(duration)}
          </span>

          <input
            className="player__range player__range--seek"
            type="range"
            min={0}
            max={100}
            step={0.1}
            value={progress}
            onChange={onSeek}
            disabled={!started || failed}
            aria-label={filmsCopy.seekLabel}
            style={{ '--fill': `${progress}%` } as CSSProperties}
          />

          <button
            type="button"
            className="player__btn"
            onClick={toggleMute}
            disabled={failed}
            aria-label={muted ? filmsCopy.unmuteLabel : filmsCopy.muteLabel}
            aria-pressed={muted}
          >
            <MuteIcon muted={muted || volume === 0} />
          </button>

          <input
            className="player__range player__range--vol"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volValue}
            onChange={onVolume}
            disabled={failed}
            aria-label={filmsCopy.volumeLabel}
            style={{ '--fill': `${volValue * 100}%` } as CSSProperties}
          />

          <button
            type="button"
            className="player__btn"
            onClick={toggleFullscreen}
            disabled={failed}
            aria-label={fullscreen ? filmsCopy.exitFullscreenLabel : filmsCopy.fullscreenLabel}
            aria-pressed={fullscreen}
          >
            <FullscreenIcon active={fullscreen} />
          </button>
        </div>
      </div>
    </div>
  )
}
