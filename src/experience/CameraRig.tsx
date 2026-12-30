import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { cameraProgress, journey } from './journey'

type Vec3 = [number, number, number]
type Key = { p: number; pos: Vec3; tgt: Vec3; fov: number }

/**
 * One continuous camera path for the whole journey.
 * Camera progress `p` (0 → 1.4):
 *   0.00  wide view of the lamp above its reflection
 *   0.20  gliding closer and lower toward the flame
 *   0.30  sunk to the water — the reflection fills the view
 *   0.36  diving into the reflection (under the warm light veil)
 *   0.43  rising on the far side, already facing the lit mandap
 *   0.50  the mandap opens in front of the camera
 *   0.58  settled wide mandap composition
 *   0.62  camera lowers and moves towards the dark water
 *   0.66  gliding over the water as the photographs rise ahead
 *   0.70  close to the gallery wall
 *   1.00  settled in front of the seven floating photographs, mandap behind
 *   1.12  pushing in as the photographs drift toward the lens
 *   1.25  crossing the frame of the central photograph
 *   1.40  through the doorway (hidden under the warm veil) — the exhibition
 *
 * Raw scroll → camera progress is mapped by `cameraProgress()` in journey.ts:
 * 0 → JOURNEY_END runs p 0 → 1.0; JOURNEY_END → PASS_END runs p 1.0 → 1.4
 * over a short, compressed window; the last of the track belongs to the
 * gallery heading rising over the warm doorway.
 */
const DESKTOP_PATH: Key[] = [
  { p: 0.0, pos: [0, 1.62, 4.0], tgt: [0, 0.86, 0], fov: 36 },
  { p: 0.1, pos: [0, 1.5, 3.35], tgt: [0, 0.8, 0], fov: 35.6 },
  { p: 0.2, pos: [0, 1.1, 2.7], tgt: [0, 0.55, 0], fov: 34.8 },
  { p: 0.3, pos: [0, 0.58, 2.5], tgt: [0, -1.32, 0.05], fov: 33 },
  { p: 0.36, pos: [0, 0.28, 1.3], tgt: [0, -0.5, 0.25], fov: 34.5 },
  { p: 0.43, pos: [0, 1.0, -8.0], tgt: [0, 3.0, -30.5], fov: 38 },
  { p: 0.5, pos: [0, 1.55, -10.4], tgt: [0, 3.15, -30.6], fov: 37.6 },
  { p: 0.58, pos: [0, 2.0, -11.5], tgt: [0, 3.3, -31.2], fov: 35 },
  { p: 0.62, pos: [0, 1.9, -12.8], tgt: [0, 2.4, -28.0], fov: 36 },
  { p: 0.66, pos: [0, 1.68, -15.0], tgt: [0, 1.75, -25.8], fov: 37.5 },
  { p: 0.7, pos: [0, 1.45, -17.4], tgt: [0, 1.45, -25.2], fov: 38.6 },
  { p: 1.0, pos: [0, 1.3, -19.0], tgt: [0, 1.42, -25.2], fov: 39 },
  { p: 1.12, pos: [0, 1.37, -22.2], tgt: [0, 1.403, -25.4], fov: 39 },
  { p: 1.25, pos: [0, 1.4, -25.0], tgt: [0, 1.403, -25.4], fov: 39.5 },
  { p: 1.4, pos: [0, 1.43, -28.0], tgt: [0, 1.75, -31.2], fov: 42 },
]

/**
 * Portrait phones need a wider view to keep the whole mandap and the gallery
 * in frame. The first half (the lamp) is the same as desktop; the mandap and
 * gallery halves pull back and widen the lens.
 */
const MOBILE_PATH: Key[] = [
  DESKTOP_PATH[0],
  DESKTOP_PATH[1],
  DESKTOP_PATH[2],
  DESKTOP_PATH[3],
  DESKTOP_PATH[4],
  { p: 0.43, pos: [0, 1.0, -2.2], tgt: [0, 3.1, -30], fov: 48 },
  { p: 0.5, pos: [0, 1.7, -2.8], tgt: [0, 3.45, -30.5], fov: 52 },
  { p: 0.58, pos: [0, 2.15, -2.8], tgt: [0, 3.58, -31], fov: 56 },
  { p: 0.62, pos: [0, 2.05, -4.6], tgt: [0, 2.9, -29.5], fov: 54.5 },
  { p: 0.66, pos: [0, 1.82, -8.0], tgt: [0, 2.0, -27.0], fov: 52 },
  { p: 0.7, pos: [0, 1.55, -12.4], tgt: [0, 1.6, -25.4], fov: 50 },
  { p: 1.0, pos: [0, 1.35, -15.5], tgt: [0, 1.5, -25.2], fov: 52 },
  { p: 1.12, pos: [0, 1.37, -19.8], tgt: [0, 1.403, -25.4], fov: 52 },
  { p: 1.25, pos: [0, 1.4, -25.0], tgt: [0, 1.403, -25.4], fov: 51 },
  { p: 1.4, pos: [0, 1.43, -28.0], tgt: [0, 1.75, -31.2], fov: 54 },
]

function blendPaths(a: Key[], b: Key[], f: number): Key[] {
  if (f <= 0) return a
  if (f >= 1) return b
  const lerp = THREE.MathUtils.lerp
  return a.map((k, i) => {
    const o = b[i]
    return {
      p: k.p,
      pos: [lerp(k.pos[0], o.pos[0], f), lerp(k.pos[1], o.pos[1], f), lerp(k.pos[2], o.pos[2], f)],
      tgt: [lerp(k.tgt[0], o.tgt[0], f), lerp(k.tgt[1], o.tgt[1], f), lerp(k.tgt[2], o.tgt[2], f)],
      fov: lerp(k.fov, o.fov, f),
    }
  })
}

/** Catmull-Rom sampling over the keyframes, so speed stays continuous. */
function samplePath(keys: Key[], p: number, pos: THREE.Vector3, tgt: THREE.Vector3): number {
  const n = keys.length
  let i = 0
  while (i < n - 2 && p > keys[i + 1].p) i++
  const k1 = keys[i]
  const k2 = keys[i + 1]
  const t = THREE.MathUtils.clamp((p - k1.p) / (k2.p - k1.p), 0, 1)
  const k0 = keys[Math.max(0, i - 1)]
  const k3 = keys[Math.min(n - 1, i + 2)]

  const cr = (a: number, b: number, c: number, d: number) => {
    const t2 = t * t
    const t3 = t2 * t
    return (
      0.5 *
      (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
    )
  }

  pos.set(
    cr(k0.pos[0], k1.pos[0], k2.pos[0], k3.pos[0]),
    cr(k0.pos[1], k1.pos[1], k2.pos[1], k3.pos[1]),
    cr(k0.pos[2], k1.pos[2], k2.pos[2], k3.pos[2]),
  )
  tgt.set(
    cr(k0.tgt[0], k1.tgt[0], k2.tgt[0], k3.tgt[0]),
    cr(k0.tgt[1], k1.tgt[1], k2.tgt[1], k3.tgt[1]),
    cr(k0.tgt[2], k1.tgt[2], k2.tgt[2], k3.tgt[2]),
  )
  return THREE.MathUtils.lerp(k1.fov, k2.fov, t)
}

export function CameraRig() {
  const { camera, size } = useThree()

  // 0 on wide screens → 1 on tall portrait phones.
  const portrait = THREE.MathUtils.clamp((1.3 - size.width / Math.max(size.height, 1)) / 0.8, 0, 1)
  const keys = useMemo(
    () => blendPaths(DESKTOP_PATH, MOBILE_PATH, portrait),
    [portrait],
  )

  const pos = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  // Small pointer parallax on mouse devices only.
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const onMove = (event: PointerEvent) => {
      pointer.current.tx = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.ty = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)

    // Ease toward the scroll target so the camera feels heavy and cinematic.
    journey.value = THREE.MathUtils.damp(journey.value, journey.target, 2.8, dt)
    const raw = THREE.MathUtils.clamp(journey.value, 0, 1)
    // 0 → 1 over the journey, then 1 → 1.4 over the pass-through.
    const p = cameraProgress(raw)

    const fovTarget = samplePath(keys, p, pos.current, look.current)

    const ptr = pointer.current
    ptr.x = THREE.MathUtils.damp(ptr.x, ptr.tx, 2.4, dt)
    ptr.y = THREE.MathUtils.damp(ptr.y, ptr.ty, 2.4, dt)

    // Very slow breathing drift, so the frame is never frozen.
    // It fades down a little in the wide mandap and gallery views.
    const calm = 1 - 0.45 * THREE.MathUtils.smoothstep(p, 0.56, 0.8)
    const t = state.clock.elapsedTime
    pos.current.x += (Math.sin(t * 0.35) * 0.03 + ptr.x * 0.14) * calm
    pos.current.y += (Math.sin(t * 0.48 + 1.2) * 0.016 - ptr.y * 0.05) * calm
    look.current.x += ptr.x * 0.06

    camera.position.copy(pos.current)
    camera.lookAt(look.current)

    const perspective = camera as THREE.PerspectiveCamera
    if (Math.abs(perspective.fov - fovTarget) > 0.01) {
      perspective.fov = fovTarget
      perspective.updateProjectionMatrix()
    }
  })

  return null
}
