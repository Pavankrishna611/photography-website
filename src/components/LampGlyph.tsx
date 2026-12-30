import { DEEPAM_PROFILE } from '../experience/objects/deepamProfile'

/**
 * The brass deepam silhouette as an inline SVG path.
 * It is built from the same profile as the 3D lamp of Chapter 01, so the flat
 * lamp drawings (transition, light fallback, detail panel) and the 3D lamps
 * all show the same traditional shape.
 */
const CX = 70
const BASE_Y = 152
const K = 170

const LAMP_PATH = (() => {
  const right = DEEPAM_PROFILE.map(
    ([r, y]) => `${(CX + r * K).toFixed(1)} ${(BASE_Y - y * K).toFixed(1)}`,
  )
  const left = [...DEEPAM_PROFILE]
    .reverse()
    .map(([r, y]) => `${(CX - r * K).toFixed(1)} ${(BASE_Y - y * K).toFixed(1)}`)
  return `M ${[...right, ...left].join(' L ')} Z`
})()

export function LampGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 140 156"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id="lamp-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a2a12" />
          <stop offset="0.22" stopColor="#c08a45" />
          <stop offset="0.46" stopColor="#f0cc8c" />
          <stop offset="0.62" stopColor="#c9924a" />
          <stop offset="0.85" stopColor="#8a5424" />
          <stop offset="1" stopColor="#3c200e" />
        </linearGradient>
        <radialGradient id="lamp-oil" cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#6a3a16" />
          <stop offset="1" stopColor="#1e0f07" />
        </radialGradient>
      </defs>
      <path d={LAMP_PATH} fill="url(#lamp-brass)" />
      {/* Oil surface inside the bowl */}
      <ellipse cx="70" cy="17.5" rx="30" ry="3.4" fill="url(#lamp-oil)" opacity="0.85" />
    </svg>
  )
}
