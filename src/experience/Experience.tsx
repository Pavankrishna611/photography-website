import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CourtyardDropScene } from './objects/CourtyardDropScene'

/**
 * Watches the real frame rate after warm-up. If the device clearly cannot
 * hold a usable frame rate (under about 17 fps), the app switches to the
 * static scenes instead of stuttering.
 */
function SlowWatch({ onSlow }: { onSlow: () => void }) {
  const acc = useRef({ time: 0, frames: 0, warmup: 0, done: false })

  useFrame((_, delta) => {
    const a = acc.current
    if (a.done) return
    if (document.hidden) {
      a.time = 0
      a.frames = 0
      return
    }
    const dt = Math.min(delta, 0.1)
    a.warmup += dt
    if (a.warmup < 2.5) return

    a.time += dt
    a.frames += 1
    if (a.frames >= 45) {
      a.done = true
      if (a.time / a.frames > 0.058) onSlow()
    }
  })

  return null
}

type ExperienceProps = {
  tier: 'high' | 'low'
  onSlow: () => void
}

/**
 * Opening WebGL canvas: the temple pond courtyard, the gravity water drop,
 * the camera plunge into the impact ripples, and the luminous white wavering
 * veil that melts straight into Chapter 03 (FramesChapter).
 */
export default function Experience({ tier, onSlow }: ExperienceProps) {
  const high = tier === 'high'

  return (
    <Canvas
      dpr={[1, high ? 1.75 : 1.25]}
      gl={{ antialias: high, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 39, near: 0.1, far: 100, position: [0, 0, 5] }}
      shadows={false}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.04
      }}
    >
      <color attach="background" args={['#0c0806']} />
      <CourtyardDropScene />
      <SlowWatch onSlow={onSlow} />
    </Canvas>
  )
}
