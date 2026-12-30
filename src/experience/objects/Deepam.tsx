import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Flame } from './Flame'
import { makeDeepamGeometry } from './deepamProfile'
import { makeBrassRoughness } from '../textures'
import { journey } from '../journey'
import { LAMP_HIDE_FROM } from '../mandapConfig'

/**
 * The hero deepam of the opening. It stays light: the body is one lathe mesh
 * (~2.5k vertices on desktop, fewer on mobile). It is hidden once the camera
 * dives into the reflection, under the warm light veil.
 */
export function Deepam({ high }: { high: boolean }) {
  const roughnessMap = useMemo(() => makeBrassRoughness(), [])

  const bodyGeometry = useMemo(() => makeDeepamGeometry(high ? 72 : 40), [high])
  const oilGeometry = useMemo(() => new THREE.CircleGeometry(0.248, high ? 40 : 24), [high])
  const wickGeometry = useMemo(() => new THREE.CylinderGeometry(0.015, 0.022, 0.15, 8), [])

  const groupRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  // Natural flame flicker drives the warm point light.
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const g = groupRef.current
    if (g) g.visible = journey.value < LAMP_HIDE_FROM

    const l = lightRef.current
    if (!l) return
    const flicker =
      0.88 +
      Math.sin(t * 8.1) * 0.055 +
      Math.sin(t * 15.7 + 1.1) * 0.035 +
      Math.sin(t * 3.3 + 0.4) * 0.04
    l.intensity = 7.4 * flicker
    l.position.x = Math.sin(t * 2.1) * 0.006 + Math.sin(t * 6.4) * 0.003
    l.position.z = 0.4 + Math.sin(t * 4.3 + 0.6) * 0.004
  })

  return (
    <group ref={groupRef} position={[0, 0.004, 0]}>
      {/* Turned brass body */}
      <mesh geometry={bodyGeometry} castShadow={high} receiveShadow>
        <meshStandardMaterial
          color="#c08a45"
          metalness={1}
          roughness={0.62}
          roughnessMap={roughnessMap}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Oil surface inside the bowl */}
      <mesh geometry={oilGeometry} position={[0, 0.778, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial
          color="#2a1608"
          roughness={0.38}
          metalness={0.2}
          envMapIntensity={0.4}
        />
      </mesh>

      {/* Charred cotton wick, leaning out from the front of the bowl */}
      <mesh geometry={wickGeometry} position={[0, 0.872, 0.287]} rotation={[0.38, 0, 0]}>
        <meshStandardMaterial color="#1b120c" roughness={0.95} metalness={0} />
      </mesh>

      <Flame position={[0, 0.93, 0.318]} />

      <pointLight
        ref={lightRef}
        position={[0, 0.99, 0.4]}
        color="#ff9d45"
        intensity={7.4}
        distance={11}
        decay={2}
        castShadow={high}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0006}
        shadow-radius={5}
      />
    </group>
  )
}
