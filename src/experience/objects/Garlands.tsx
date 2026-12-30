import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const MARIGOLD: [number, number, number][] = [
  [0.7, 0.29, 0.035],
  [0.82, 0.4, 0.07],
  [0.6, 0.2, 0.025],
  [0.76, 0.34, 0.05],
]
const JASMINE: [number, number, number] = [0.9, 0.84, 0.72]

type Flower = { x: number; y: number; z: number; s: number; c: [number, number, number] }
type FloatFlower = { x: number; z: number; phase: number; s: number; c: [number, number, number] }

function rand(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Marigold garlands for the mandap (in mandap-local coordinates).
 * Three toran swags between the front pillars, hanging strands on the front
 * pillars, and one small bunch under the centre swag. Kept light: every
 * flower is one instance of a single low-poly mesh.
 */
function buildGarland(): Flower[] {
  const rnd = rand(11)
  const out: Flower[] = []
  const color = (): [number, number, number] => {
    if (rnd() < 0.05) return [JASMINE[0] * (0.9 + rnd() * 0.1), JASMINE[1], JASMINE[2]]
    return MARIGOLD[Math.floor(rnd() * MARIGOLD.length)]
  }

  // Sagging swag with two close rows of flowers
  const swag = (x0: number, x1: number, yTop: number, sag: number, z: number) => {
    const steps = Math.max(6, Math.round(Math.abs(x1 - x0) / 0.12))
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const x = x0 + (x1 - x0) * u
      const drop = sag * (1 - Math.pow(2 * u - 1, 2))
      for (let row = 0; row < 2; row++) {
        out.push({
          x: x + (rnd() - 0.5) * 0.05,
          y: yTop - drop - 0.06 - row * 0.085 + (rnd() - 0.5) * 0.04,
          z: z + (rnd() - 0.5) * 0.07 + row * 0.03,
          s: 0.85 + rnd() * 0.35,
          c: color(),
        })
      }
    }
  }

  // Vertical strand on a pillar face
  const strand = (x: number, yTop: number, yBottom: number, z: number) => {
    const steps = Math.round((yTop - yBottom) / 0.105)
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      out.push({
        x: x + (rnd() - 0.5) * 0.07,
        y: yTop - (yTop - yBottom) * u,
        z: z + (rnd() - 0.5) * 0.05,
        s: 0.8 + rnd() * 0.3,
        c: color(),
      })
    }
  }

  // Front toran: three swags between the front pillars (x = -4.05, -1.35, 1.35, 4.05)
  swag(-3.7, -1.7, 4.3, 0.48, 3.58)
  swag(-1.0, 1.0, 4.3, 0.56, 3.58)
  swag(1.7, 3.7, 4.3, 0.48, 3.58)

  // Hanging strands on the four front pillars
  strand(-4.05, 4.25, 3.05, 3.62)
  strand(-1.35, 4.25, 2.95, 3.62)
  strand(1.35, 4.25, 2.95, 3.62)
  strand(4.05, 4.25, 3.05, 3.62)

  // Central hanging bunch under the middle swag
  for (let i = 0; i < 13; i++) {
    const u = i / 12
    const ang = i * 2.3
    const r = Math.sin(Math.PI * u) * 0.13
    out.push({
      x: Math.cos(ang) * r,
      y: 3.62 - u * 0.95,
      z: 3.62 + Math.sin(ang) * r,
      s: 0.8 + rnd() * 0.3,
      c: color(),
    })
  }

  return out
}

/** A few marigold and jasmine flowers drifting on the water before the steps. */
function buildFloating(): FloatFlower[] {
  const rnd = rand(29)
  const out: FloatFlower[] = []
  for (let i = 0; i < 14; i++) {
    const jasmine = i % 5 === 4
    out.push({
      x: (rnd() - 0.5) * 7.4,
      z: 5.0 + rnd() * 3.4,
      phase: rnd() * Math.PI * 2,
      s: (jasmine ? 0.75 : 0.95) + rnd() * 0.35,
      c: jasmine ? JASMINE : MARIGOLD[Math.floor(rnd() * MARIGOLD.length)],
    })
  }
  return out
}

const dummy = new THREE.Object3D()
const tmpColor = new THREE.Color()

export function Garlands({ high }: { high: boolean }) {
  const garlandRef = useRef<THREE.InstancedMesh>(null)
  const floatingRef = useRef<THREE.InstancedMesh>(null)

  const garland = useMemo(buildGarland, [])
  const floating = useMemo(buildFloating, [])

  const { geo, mat } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.075, high ? 1 : 0)
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.82,
      metalness: 0,
      envMapIntensity: 0.35,
    })
    return { geo, mat }
  }, [high])

  useEffect(
    () => () => {
      geo.dispose()
      mat.dispose()
    },
    [geo, mat],
  )

  useLayoutEffect(() => {
    const mesh = garlandRef.current
    if (!mesh) return
    garland.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z)
      dummy.rotation.set(f.x * 2.1, f.y * 1.7, f.z * 1.3)
      dummy.scale.setScalar(f.s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, tmpColor.setRGB(f.c[0], f.c[1], f.c[2]))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [garland])

  useLayoutEffect(() => {
    const mesh = floatingRef.current
    if (!mesh) return
    floating.forEach((f, i) => {
      mesh.setColorAt(i, tmpColor.setRGB(f.c[0], f.c[1], f.c[2]))
    })
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [floating])

  // Gentle drift and bob of the floating flowers.
  useFrame((state) => {
    const mesh = floatingRef.current
    if (!mesh) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < floating.length; i++) {
      const f = floating[i]
      dummy.position.set(
        f.x + Math.sin(t * 0.22 + f.phase) * 0.14,
        0.035 + Math.sin(t * 0.9 + f.phase) * 0.006,
        f.z + Math.cos(t * 0.18 + f.phase * 1.3) * 0.12,
      )
      dummy.rotation.set(0, t * 0.05 + f.phase, 0)
      dummy.scale.set(f.s * 1.15, f.s * 0.36, f.s * 1.15)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh
        ref={garlandRef}
        args={[geo, mat, garland.length]}
        frustumCulled={false}
        castShadow={false}
      />
      <instancedMesh
        ref={floatingRef}
        args={[geo, mat, floating.length]}
        frustumCulled={false}
        castShadow={false}
      />
    </>
  )
}
