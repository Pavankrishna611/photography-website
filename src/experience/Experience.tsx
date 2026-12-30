import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CameraRig } from './CameraRig'
import { Lighting } from './Lighting'
import { MandapLighting } from './MandapLighting'
import { Backdrop } from './objects/Backdrop'
import { Deepam } from './objects/Deepam'
import { Mandap } from './objects/Mandap'
import { PhotoFrames } from './objects/PhotoFrames'
import { Water } from './objects/Water'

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
 * One canvas, one frame loop, one continuous world:
 * the lamp at the origin, the mandap far ahead, and the floating
 * photographs rising from the same water in front of the mandap.
 */
export default function Experience({ tier, onSlow }: ExperienceProps) {
  const high = tier === 'high'

  return (
    <Canvas
      dpr={[1, high ? 1.75 : 1.25]}
      gl={{ antialias: high, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 36, near: 0.1, far: 160, position: [0, 1.62, 4.0] }}
      shadows={high ? 'percentage' : false}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
    >
      <color attach="background" args={['#0c0806']} />
      <fog attach="fog" args={['#140b08', 22, 70]} />

      <CameraRig />
      <Backdrop />
      <Lighting high={high} />
      <Deepam high={high} />
      <Mandap high={high} />
      <MandapLighting high={high} />
      <PhotoFrames />
      <Water high={high} />
      <SlowWatch onSlow={onSlow} />
    </Canvas>
  )
}
