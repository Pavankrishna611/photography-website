import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Flame } from './Flame'
import { Garlands } from './Garlands'
import { makeDeepamGeometry } from './deepamProfile'
import { makeBrassRoughness } from '../textures'
import { DECK_Y, MANDAP_SHOW_FROM, MANDAP_Z } from '../mandapConfig'
import { journey } from '../journey'

/** Convert to non-indexed (for clean merging) and optionally recompute flat normals. */
function flat(g: THREE.BufferGeometry, recompute = true): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g
  if (g.index) g.dispose()
  if (recompute) out.computeVertexNormals()
  return out
}

/**
 * One carved pillar: square base, teak shaft, octagonal neck and rings,
 * four brackets and a square capital. Base at y = 0, top at y ≈ 3.62.
 */
function buildPillarGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = []
  const add = (g: THREE.BufferGeometry, x = 0, y = 0, z = 0) => {
    g.translate(x, y, z)
    parts.push(flat(g))
  }
  const box = (w: number, h: number, d: number, x: number, y: number, z = 0) =>
    add(new THREE.BoxGeometry(w, h, d), x, y, z)
  const cyl = (topR: number, botR: number, h: number, seg: number, y: number) =>
    add(new THREE.CylinderGeometry(topR, botR, h, seg), 0, y, 0)

  box(0.64, 0.2, 0.64, 0, 0.1)
  box(0.54, 0.08, 0.54, 0, 0.24)
  box(0.33, 1.7, 0.33, 0, 1.13)
  cyl(0.24, 0.24, 0.16, 8, 2.06)
  cyl(0.13, 0.13, 1.2, 8, 2.72)
  cyl(0.25, 0.17, 0.14, 8, 3.33)
  box(0.5, 0.12, 0.5, 0, 3.46)
  box(0.68, 0.1, 0.68, 0, 3.57)
  box(0.14, 0.3, 0.2, 0.3, 3.33)
  box(0.14, 0.3, 0.2, -0.3, 3.33)
  box(0.2, 0.3, 0.14, 0, 3.33, 0.3)
  box(0.2, 0.3, 0.14, 0, 3.33, -0.3)

  const merged = mergeGeometries(parts, false)
  parts.forEach((p) => p.dispose())
  return merged!
}

/** Roof: slab, three stepped pyramidal tiers, drum and dome — one merged mesh. */
function buildRoofGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = []

  const slab = new THREE.BoxGeometry(9.8, 0.26, 7.8)
  slab.translate(0, 4.6, 0)
  parts.push(flat(slab))

  const tier = (topR: number, botR: number, h: number, y: number) => {
    const g = new THREE.CylinderGeometry(topR, botR, h, 4, 1)
    g.rotateY(Math.PI / 4)
    g.translate(0, y, 0)
    parts.push(flat(g))
  }
  tier(4.55, 6.15, 0.6, 5.03)
  tier(3.05, 4.75, 0.8, 5.73)
  tier(1.4, 3.25, 0.8, 6.53)

  const drum = new THREE.CylinderGeometry(0.52, 0.62, 0.32, 12)
  drum.translate(0, 7.09, 0)
  parts.push(flat(drum))

  const dome = new THREE.SphereGeometry(0.42, 12, 8)
  dome.translate(0, 7.6, 0)
  parts.push(flat(dome, false))

  const merged = mergeGeometries(parts, false)
  parts.forEach((p) => p.dispose())
  return merged!
}

/** Stepped stone plinth that lifts the mandap out of the water. */
function buildPlinthGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = []
  const step = (w: number, h: number, d: number, y: number) => {
    const g = new THREE.BoxGeometry(w, h, d)
    g.translate(0, y, 0)
    parts.push(flat(g))
  }
  step(11.6, 0.28, 9.6, 0.14)
  step(10.6, 0.28, 8.6, 0.42)
  step(9.8, 0.3, 7.8, 0.7)
  const merged = mergeGeometries(parts, false)
  parts.forEach((p) => p.dispose())
  return merged!
}

/** Hanging maroon drape with soft vertical folds. */
function buildDrapeGeometry(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(5.3, 3.3, 28, 1)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, Math.sin(x * 5.2) * 0.07 + Math.sin(x * 2.1 + 0.7) * 0.05)
  }
  g.computeVertexNormals()
  return g
}

const LAMPS: { pos: [number, number, number]; scale: number }[] = [
  { pos: [-2.9, 0.56, 3.9], scale: 0.72 },
  { pos: [2.9, 0.56, 3.9], scale: 0.72 },
  { pos: [-2.6, DECK_Y, 3.3], scale: 0.8 },
  { pos: [2.6, DECK_Y, 3.3], scale: 0.8 },
]

/**
 * The Grand Mandap: stepped plinth in still water, carved pillars in rows
 * for depth, tiered roof with a gold kalasham, maroon drape and aisle runner,
 * marigold garlands and four brass oil lamps. Built from shared low-poly
 * primitives; pillars are one instanced mesh.
 */
export function Mandap({ high }: { high: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const pillarsRef = useRef<THREE.InstancedMesh>(null)

  const roughMap = useMemo(() => makeBrassRoughness(), [])

  const materials = useMemo(() => {
    const wood = new THREE.MeshStandardMaterial({
      color: '#5a3019',
      roughness: 0.58,
      metalness: 0.08,
      roughnessMap: roughMap,
      envMapIntensity: 0.5,
    })
    const stone = new THREE.MeshStandardMaterial({
      color: '#6e5340',
      roughness: 0.92,
      metalness: 0,
      roughnessMap: roughMap,
      envMapIntensity: 0.3,
    })
    const roof = new THREE.MeshStandardMaterial({
      color: '#2c1a14',
      roughness: 0.5,
      metalness: 0.32,
      envMapIntensity: 0.7,
    })
    const gold = new THREE.MeshStandardMaterial({
      color: '#c49a54',
      roughness: 0.3,
      metalness: 1,
      envMapIntensity: 1.4,
    })
    const drape = new THREE.MeshStandardMaterial({
      color: '#4a1216',
      roughness: 0.9,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    const runner = new THREE.MeshStandardMaterial({
      color: '#4e1519',
      roughness: 0.95,
      metalness: 0,
    })
    const brass = new THREE.MeshStandardMaterial({
      color: '#bb8645',
      roughness: 0.6,
      metalness: 1,
      roughnessMap: roughMap,
      envMapIntensity: 1.3,
    })
    const wick = new THREE.MeshStandardMaterial({ color: '#1b120c', roughness: 0.95, metalness: 0 })
    return { wood, stone, roof, gold, drape, runner, brass, wick }
  }, [roughMap])

  const geometries = useMemo(() => {
    return {
      pillar: buildPillarGeometry(),
      roof: buildRoofGeometry(),
      plinth: buildPlinthGeometry(),
      drape: buildDrapeGeometry(),
      lamp: makeDeepamGeometry(high ? 40 : 24),
      wick: new THREE.CylinderGeometry(0.015, 0.022, 0.15, 8),
    }
  }, [high])

  // Release GPU resources when the scene unmounts.
  useEffect(
    () => () => {
      Object.values(geometries).forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
      roughMap.dispose()
    },
    [geometries, materials, roughMap],
  )

  // Pillar grid: four columns, three rows on desktop, two on low tier.
  const pillarPositions = useMemo(() => {
    const rows = high ? [3.2, 0, -3.2] : [3.2, -3.2]
    const cols = [-4.05, -1.35, 1.35, 4.05]
    const out: [number, number, number][] = []
    for (const z of rows) for (const x of cols) out.push([x, DECK_Y, z])
    return out
  }, [high])

  useLayoutEffect(() => {
    const mesh = pillarsRef.current
    if (!mesh) return
    const d = new THREE.Object3D()
    pillarPositions.forEach(([x, y, z], i) => {
      d.position.set(x, y, z)
      d.updateMatrix()
      mesh.setMatrixAt(i, d.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [pillarPositions])

  useFrame(() => {
    const g = groupRef.current
    if (g) g.visible = journey.value > MANDAP_SHOW_FROM
  })

  return (
    <group ref={groupRef} position={[0, 0, MANDAP_Z]} visible={false}>
      {/* Stepped plinth and deck */}
      <mesh geometry={geometries.plinth} material={materials.stone} castShadow={high} receiveShadow />

      {/* Carved pillars */}
      <instancedMesh
        ref={pillarsRef}
        args={[geometries.pillar, materials.wood, pillarPositions.length]}
        castShadow={high}
        receiveShadow
        frustumCulled={false}
      />

      {/* Tiered roof and dome */}
      <mesh geometry={geometries.roof} material={materials.roof} castShadow={high} receiveShadow />

      {/* Gold kalasham finial */}
      <mesh material={materials.gold} position={[0, 8.14, 0]}>
        <sphereGeometry args={[0.13, 10, 8]} />
      </mesh>
      <mesh material={materials.gold} position={[0, 8.48, 0]}>
        <cylinderGeometry args={[0.02, 0.13, 0.55, 8]} />
      </mesh>
      <mesh material={materials.gold} position={[0, 8.8, 0]}>
        <sphereGeometry args={[0.055, 8, 6]} />
      </mesh>

      {/* Maroon drape behind the dais */}
      <mesh geometry={geometries.drape} material={materials.drape} position={[0, 2.85, -2.95]} />

      {/* Wedding dais */}
      <mesh
        material={materials.stone}
        position={[0, DECK_Y + 0.08, -0.4]}
        castShadow={high}
        receiveShadow
      >
        <boxGeometry args={[2.8, 0.16, 2.2]} />
      </mesh>

      {/* Maroon aisle runner down the deck and both steps */}
      <mesh material={materials.runner} position={[0, DECK_Y + 0.012, 0]}>
        <boxGeometry args={[1.8, 0.02, 7.7]} />
      </mesh>
      <mesh material={materials.runner} position={[0, 0.572, 0]}>
        <boxGeometry args={[1.8, 0.02, 8.5]} />
      </mesh>
      <mesh material={materials.runner} position={[0, 0.292, 0]}>
        <boxGeometry args={[1.8, 0.02, 9.5]} />
      </mesh>

      {/* Four brass oil lamps on the steps and deck */}
      {LAMPS.map((lamp, i) => (
        <group key={i} position={lamp.pos} scale={lamp.scale}>
          <mesh geometry={geometries.lamp} material={materials.brass} />
          <mesh
            geometry={geometries.wick}
            material={materials.wick}
            position={[0, 0.872, 0.287]}
            rotation={[0.38, 0, 0]}
          />
          <Flame position={[0, 0.93, 0.318]} scale={1.4} />
        </group>
      ))}

      {/* Marigold garlands and floating flowers */}
      <Garlands high={high} />
    </group>
  )
}
