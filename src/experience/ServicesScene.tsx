import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { Flame } from './objects/Flame'
import { makeDeepamGeometry } from './objects/deepamProfile'
import { makeBrassRoughness } from './textures'

/**
 * Chapter 07 — The Seven Brass Lamps.
 *
 * A small, separate scene: seven standing brass deepams — the same lathe
 * profile, hammered-brass material and flame shader as the hero lamp of
 * Chapter 01 — set in a gentle arc on a dark polished floor.
 *
 * - Desktop (`high`): the floor is a soft mirror (MeshReflectorMaterial).
 * - Phones and weaker laptops (`low`): a dark glossy floor with no extra
 *   mirror pass, fewer lathe segments and a lower pixel ratio.
 * - No WebGL, or reduced motion: this chunk is not loaded at all; the HTML
 *   lamp fallback is shown instead (see LampFallback.tsx).
 *
 * The canvas only renders while the stage is on screen (`running`).
 * All service text lives in src/content/services.ts; this file only draws
 * the lamps and reports hover / tap events.
 */

export type ServicesSceneProps = {
  activeIndex: number
  onHover: (index: number | null) => void
  onSelect: (index: number) => void
  tier: 'high' | 'low'
  running: boolean
}

type Slot = { x: number; z: number; scale: number }

/** Wide screens: one balanced arc. */
const WIDE_SLOTS: Slot[] = [-3, -2, -1, 0, 1, 2, 3].map((n) => {
  const x = n * 1.08
  return { x, z: -0.11 * x * x, scale: 1 - Math.abs(n) * 0.022 }
})

/**
 * Portrait screens: four lamps on a back row and three on a front row, so
 * all seven stay large and clear inside a narrow frame. The back lamps sit
 * in the gaps between the front lamps, so no lamp hides another.
 */
const NARROW_SLOTS: Slot[] = [
  ...[0, 1, 2, 3].map((i) => ({ x: (i - 1.5) * 1.57, z: -1.9, scale: 0.92 })),
  ...[0, 1, 2].map((i) => ({ x: (i - 1) * 1.65, z: 1.05, scale: 1.03 })),
]

const WIDE_CAM = { pos: [0, 1.56, 6.5] as [number, number, number], tgt: [0, 0.96, -0.4] as [number, number, number], fov: 33 }
const NARROW_CAM = { pos: [0, 2.45, 10.1] as [number, number, number], tgt: [0, 0.86, -0.4] as [number, number, number], fov: 34 }

function makeGlowTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(255, 196, 120, 0.8)')
    g.addColorStop(0.36, 'rgba(240, 150, 70, 0.34)')
    g.addColorStop(1, 'rgba(240, 150, 70, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** One lamp: body, oil, wick, flame, its own warm light and a floor glow. */
function Lamp({
  slot,
  index,
  active,
  high,
  bodyGeometry,
  oilGeometry,
  wickGeometry,
  roughnessMap,
  glowTexture,
  onHover,
  onSelect,
}: {
  slot: Slot
  index: number
  active: boolean
  high: boolean
  bodyGeometry: THREE.BufferGeometry
  oilGeometry: THREE.BufferGeometry
  wickGeometry: THREE.BufferGeometry
  roughnessMap: THREE.Texture
  glowTexture: THREE.Texture
  onHover: (index: number | null) => void
  onSelect: (index: number) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const glowRef = useRef<THREE.MeshBasicMaterial>(null)
  const seed = index * 1.37

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)

    const g = groupRef.current
    if (g) {
      const target = slot.scale * (active ? 1.045 : 1)
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, target, 5, dt))
    }

    const flicker =
      0.88 +
      Math.sin(t * 7.6 + seed) * 0.07 +
      Math.sin(t * 13.3 + seed * 2.1) * 0.045 +
      Math.sin(t * 3.1 + seed * 0.7) * 0.04
    const l = lightRef.current
    if (l) l.intensity = THREE.MathUtils.damp(l.intensity, (active ? 3.4 : 1.7) * flicker, 6, dt)

    const glow = glowRef.current
    if (glow) glow.opacity = THREE.MathUtils.damp(glow.opacity, active ? 0.72 : 0.32, 6, dt)
  })

  return (
    <group
      ref={groupRef}
      position={[slot.x, 0, slot.z]}
      scale={slot.scale}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onHover(index)
      }}
      onPointerOut={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onHover(null)
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onSelect(index)
      }}
    >
      {/* Turned brass body — the same profile as the Chapter 01 deepam */}
      <mesh geometry={bodyGeometry}>
        <meshStandardMaterial
          color="#c9a05a"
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

      {/* Charred cotton wick */}
      <mesh geometry={wickGeometry} position={[0, 0.872, 0.287]} rotation={[0.38, 0, 0]}>
        <meshStandardMaterial color="#1b120c" roughness={0.95} metalness={0} />
      </mesh>

      {/* Animated flame; brighter on the selected lamp */}
      <Flame position={[0, 0.93, 0.318]} scale={1.3} boost={active ? 1.45 : 1} phase={seed} />

      {/* Small warm light of this lamp */}
      <pointLight
        ref={lightRef}
        position={[0, 0.99, 0.4]}
        color="#ffc98a"
        intensity={1.7}
        distance={5.2}
        decay={2}
      />

      {/* Soft warm pool on the floor under the lamp */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.12]}>
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial
          ref={glowRef}
          map={glowTexture}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* The brass sits on the floor */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.39 * slot.scale, high ? 24 : 16]} />
        <meshBasicMaterial color="#080403" transparent opacity={0.55} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Dark polished floor: a soft mirror on desktop, a glossy dark plane on phones. */
function Floor({ high }: { high: boolean }) {
  if (high) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]}>
        <planeGeometry args={[120, 80]} />
        <MeshReflectorMaterial
          resolution={512}
          blur={[300, 90]}
          mixBlur={1}
          mixStrength={1.25}
          mirror={0.32}
          roughness={0.86}
          metalness={0.55}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#160c09"
        />
      </mesh>
    )
  }
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]}>
      <planeGeometry args={[120, 80]} />
      <meshStandardMaterial
        color="#170d0a"
        roughness={0.34}
        metalness={0.7}
        envMapIntensity={0.85}
      />
    </mesh>
  )
}

/** Restrained camera: a slow drift, a little pointer lean, and a small move toward the selected lamp. */
function LampCamera({
  activeIndex,
  slots,
  wide,
}: {
  activeIndex: number
  slots: Slot[]
  wide: boolean
}) {
  const lookAt = useRef(new THREE.Vector3(...(wide ? WIDE_CAM.tgt : NARROW_CAM.tgt)))

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const cam = wide ? WIDE_CAM : NARROW_CAM
    const camera = state.camera
    const slot = slots[activeIndex] ?? { x: 0, z: 0 }
    const p = state.pointer

    const px = wide ? p.x * 0.16 + slot.x * 0.05 : 0
    const py = wide ? p.y * 0.07 - (slot.z < -0.4 ? 0.02 : 0) : 0

    const tx = cam.pos[0] + px + Math.sin(t * 0.22) * 0.045
    const ty = cam.pos[1] + py + Math.sin(t * 0.31 + 1) * 0.022
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tx, 1.6, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, ty, 1.6, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cam.pos[2], 1.6, dt)

    const targetX = cam.tgt[0] + slot.x * 0.045
    lookAt.current.x = THREE.MathUtils.damp(lookAt.current.x, targetX, 2, dt)
    lookAt.current.y = THREE.MathUtils.damp(lookAt.current.y, cam.tgt[1], 2, dt)
    lookAt.current.z = cam.tgt[2]
    camera.lookAt(lookAt.current)

    const perspective = camera as THREE.PerspectiveCamera
    if (Math.abs(perspective.fov - cam.fov) > 0.01) {
      perspective.fov = cam.fov
      perspective.updateProjectionMatrix()
    }
  })

  return null
}

/** Warm spotlight that follows the selected lamp. */
function FollowSpot({ activeIndex, slots }: { activeIndex: number; slots: Slot[] }) {
  const lightRef = useRef<THREE.SpotLight>(null)
  const target = useMemo(() => new THREE.Object3D(), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const slot = slots[activeIndex] ?? { x: 0, z: 0 }
    const l = lightRef.current
    if (!l) return
    l.position.x = THREE.MathUtils.damp(l.position.x, slot.x, 3, dt)
    l.position.z = THREE.MathUtils.damp(l.position.z, slot.z + 0.5, 3, dt)
    target.position.x = THREE.MathUtils.damp(target.position.x, slot.x, 3, dt)
    target.position.z = THREE.MathUtils.damp(target.position.z, slot.z, 3, dt)
    l.target = target
    l.intensity = THREE.MathUtils.damp(l.intensity, activeIndex >= 0 ? 55 : 0, 4, dt)
  })

  return (
    <>
      <primitive object={target} />
      <spotLight
        ref={lightRef}
        position={[0, 4.8, 0.5]}
        angle={0.32}
        penumbra={1}
        intensity={0}
        distance={12}
        decay={2}
        color="#ffc98a"
      />
    </>
  )
}

const backdropVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Dark traditional hall behind the lamps. Its bottom edge matches the scene
 * fog exactly, so the polished floor melts into the dark with no hard line.
 */
const backdropFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uLow;
  uniform vec3 uGlow;
  varying vec2 vUv;

  void main() {
    // vUv.y 0.318 is the horizon (world y = 0). At and below it the wall
    // matches the fog colour, so the far edge of the floor melts into the
    // dark. The warm glow sits just above the horizon, behind the lamps.
    float y = vUv.y;
    vec3 col = mix(uLow, uMid, smoothstep(0.318, 0.47, y));
    col = mix(col, uTop, smoothstep(0.5, 0.8, y));
    float d = length(vec2((vUv.x - 0.5) * 5.5, (y - 0.41) * 3.5));
    float g = smoothstep(0.62, 0.0, d) * smoothstep(0.318, 0.36, y);
    col = mix(col, uGlow, g * 0.7);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

function Backdrop() {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color('#0c0806') },
      uMid: { value: new THREE.Color('#2a100d') },
      uLow: { value: new THREE.Color('#140b09') },
      uGlow: { value: new THREE.Color('#63271a') },
    }),
    [],
  )

  return (
    <mesh position={[0, 4, -16]} renderOrder={-2}>
      <planeGeometry args={[70, 22]} />
      <shaderMaterial
        vertexShader={backdropVertex}
        fragmentShader={backdropFragment}
        uniforms={uniforms}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

function Lamps({
  activeIndex,
  onHover,
  onSelect,
  high,
}: {
  activeIndex: number
  onHover: (index: number | null) => void
  onSelect: (index: number) => void
  high: boolean
}) {
  const { size } = useThree()
  const wide = size.width / Math.max(size.height, 1) >= 1.15
  const slots = wide ? WIDE_SLOTS : NARROW_SLOTS

  const roughnessMap = useMemo(() => makeBrassRoughness(), [])
  const glowTexture = useMemo(() => makeGlowTexture(), [])
  const bodyGeometry = useMemo(() => makeDeepamGeometry(high ? 48 : 28), [high])
  const oilGeometry = useMemo(() => new THREE.CircleGeometry(0.248, high ? 32 : 20), [high])
  const wickGeometry = useMemo(() => new THREE.CylinderGeometry(0.015, 0.022, 0.15, 8), [])

  // Clean up GPU objects created by hand when the scene unmounts.
  useEffect(
    () => () => {
      roughnessMap.dispose()
      glowTexture.dispose()
      bodyGeometry.dispose()
      oilGeometry.dispose()
      wickGeometry.dispose()
    },
    [roughnessMap, glowTexture, bodyGeometry, oilGeometry, wickGeometry],
  )

  return (
    <>
      <LampCamera activeIndex={activeIndex} slots={slots} wide={wide} />
      <FollowSpot activeIndex={activeIndex} slots={slots} />
      <Backdrop />
      <Floor high={high} />
      {slots.slice(0, 7).map((slot, i) => (
        <Lamp
          key={i}
          slot={slot}
          index={i}
          active={i === activeIndex}
          high={high}
          bodyGeometry={bodyGeometry}
          oilGeometry={oilGeometry}
          wickGeometry={wickGeometry}
          roughnessMap={roughnessMap}
          glowTexture={glowTexture}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </>
  )
}

export default function ServicesScene({ activeIndex, onHover, onSelect, tier, running }: ServicesSceneProps) {
  const high = tier === 'high'
  return (
    <Canvas
      dpr={[1, high ? 1.75 : 1.25]}
      frameloop={running ? 'always' : 'never'}
      gl={{ antialias: high, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 33, near: 0.1, far: 90, position: [0, 1.56, 6.5] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
      }}
      style={{ position: 'absolute', inset: 0 }}
      onPointerMissed={() => onHover(null)}
    >
      <fog attach="fog" args={['#140b09', 10, 23]} />

      <ambientLight intensity={0.42} color="#6a3018" />
      <directionalLight position={[2.2, 4, 5.5]} intensity={0.58} color="#ffd6a8" />

      {/* Local, offline environment map for the brass reflections */}
      <Environment resolution={high ? 256 : 128} frames={1}>
        <group rotation={[0, 0.3, 0]}>
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#ffd8a6"
            position={[0, 1.6, 6]}
            scale={[6, 2.4, 1]}
            target={[0, 0.6, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.8}
            color="#ffe0b4"
            position={[0, 4.6, 1.5]}
            scale={[9, 1.6, 1]}
            target={[0, 0.5, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.7}
            color="#ffbf80"
            position={[-5, 1.4, 1]}
            scale={[2, 2, 1]}
            target={[0, 0.5, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.7}
            color="#ffbf80"
            position={[5, 1.4, 1]}
            scale={[2, 2, 1]}
            target={[0, 0.5, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.15}
            color="#8a2f22"
            position={[0, 2.6, -5]}
            scale={[10, 5, 1]}
            target={[0, 0.6, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.5}
            color="#3a160e"
            position={[0, -2, 0]}
            scale={[10, 10, 1]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      <Lamps activeIndex={activeIndex} onHover={onHover} onSelect={onSelect} high={high} />
    </Canvas>
  )
}
