import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journey } from './journey'
import { MANDAP_Z } from './mandapConfig'

/**
 * Lights for the mandap world. All of them stay at zero during the lamp
 * opening, so the Step 2 look does not change. During the transition they
 * rise with the sunset, revealing the mandap step by step.
 *
 * - warm sunset backlight from behind-left (rim light and soft shadows)
 * - soft warm fill from the camera side (pillar fronts, steps, garlands)
 * - warm hemisphere bounce
 * - two flickering lamp lights at the front brass deepams
 */
export function MandapLighting({ high }: { high: boolean }) {
  const sunRef = useRef<THREE.DirectionalLight>(null)
  const fillRef = useRef<THREE.DirectionalLight>(null)
  const hemiRef = useRef<THREE.HemisphereLight>(null)
  const lampLRef = useRef<THREE.PointLight>(null)
  const lampRRef = useRef<THREE.PointLight>(null)

  const sunTarget = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, 3.2, MANDAP_Z)
    return o
  }, [])
  const fillTarget = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, 2.4, MANDAP_Z)
    return o
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // The lights rise while the camera is still behind the warm veil, so the
    // mandap is already lit the moment the veil clears.
    const reveal = THREE.MathUtils.smoothstep(journey.value, 0.29, 0.4)

    if (sunRef.current) sunRef.current.intensity = 2.7 * reveal
    if (fillRef.current) fillRef.current.intensity = 1.0 * reveal
    if (hemiRef.current) hemiRef.current.intensity = 0.4 * reveal

    const flicker =
      0.86 +
      Math.sin(t * 7.3) * 0.07 +
      Math.sin(t * 13.1 + 1.4) * 0.05 +
      Math.sin(t * 3.7 + 0.6) * 0.05
    if (lampLRef.current) lampLRef.current.intensity = 3.6 * reveal * flicker
    if (lampRRef.current) {
      lampRRef.current.intensity =
        3.6 * reveal * (0.9 + Math.sin(t * 5.1 + 1.0) * 0.08)
    }
  })

  return (
    <>
      <hemisphereLight ref={hemiRef} args={['#d98a4a', '#2a120c', 0]} />

      <primitive object={sunTarget} />
      <primitive object={fillTarget} />

      {/* Sunset backlight (low sun behind the mandap, left side) */}
      <directionalLight
        ref={sunRef}
        position={[-9, 8, MANDAP_Z - 18]}
        target={sunTarget}
        color="#ff9440"
        intensity={0}
        castShadow={high}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={10}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Soft warm fill from the camera side */}
      <directionalLight
        ref={fillRef}
        position={[4, 8, MANDAP_Z + 20]}
        target={fillTarget}
        color="#ffcc94"
        intensity={0}
      />

      {/* Warm light from the two front brass lamps */}
      <pointLight
        ref={lampLRef}
        position={[-2.6, 1.75, MANDAP_Z + 3.6]}
        color="#ff9d45"
        intensity={0}
        distance={9}
        decay={2}
      />
      <pointLight
        ref={lampRRef}
        position={[2.6, 1.75, MANDAP_Z + 3.6]}
        color="#ff9d45"
        intensity={0}
        distance={9}
        decay={2}
      />
    </>
  )
}
