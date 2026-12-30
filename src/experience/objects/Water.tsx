import { useMemo } from 'react'
import { MeshReflectorMaterial } from '@react-three/drei'
import { makeWaterNormalTexture } from '../textures'

/**
 * One continuous still water surface for the whole journey: it holds the lamp
 * reflection at the start and the mandap reflection at the end.
 * Desktop: real planar reflection (one extra scene render per frame).
 * Mobile/low tier: same material at low resolution, without blur.
 * The gentle ripple comes from a procedural normal map.
 */
export function Water({ high }: { high: boolean }) {
  const rippleMap = useMemo(() => makeWaterNormalTexture(), [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5]} receiveShadow>
      <planeGeometry args={[220, 140]} />
      <MeshReflectorMaterial
        mirror={0.92}
        blur={high ? [40, 14] : [0, 0]}
        mixBlur={high ? 0.25 : 0}
        mixStrength={2.0}
        mixContrast={1.05}
        resolution={high ? 768 : 256}
        depthScale={0.35}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#6a5a4b"
        metalness={0.3}
        roughness={0.55}
        distortion={0.14}
        distortionMap={rippleMap}
      />
    </mesh>
  )
}
