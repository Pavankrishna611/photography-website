import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;

  void main() {
    float y = clamp(vUv.y, 0.0, 1.0);
    float x = vUv.x - 0.5;

    // Slow organic sway, stronger near the tip.
    float sway = (
      sin(uTime * 2.7 + y * 5.0) * 0.030 +
      sin(uTime * 5.9 + y * 11.0 + 1.2) * 0.014
    ) * smoothstep(0.05, 0.9, y);
    x -= sway;

    // Teardrop silhouette: narrow at the wick, widest low, tapering to the tip.
    float profile = pow(max(y, 0.0), 0.58) * pow(max(1.0 - y, 0.0), 1.35);
    float width = 0.30 * (profile / 0.302);
    width *= 1.0 + 0.05 * sin(uTime * 9.0 + y * 24.0);

    float d = abs(x) / max(width, 0.0001);
    // Heat shimmer along the edge.
    d += 0.055 * sin(y * 26.0 - uTime * 8.0) * smoothstep(0.3, 1.0, y);

    float body = 1.0 - smoothstep(0.42, 1.0, d);
    float alpha = body * smoothstep(0.0, 0.11, y) * (1.0 - smoothstep(0.86, 1.0, y));
    alpha *= 0.78 * uStrength;

    vec3 outer = vec3(0.72, 0.17, 0.02);
    vec3 mid = vec3(1.0, 0.46, 0.11);
    vec3 core = vec3(1.0, 0.8, 0.5);

    vec3 col = mix(outer, mid, smoothstep(1.0, 0.5, d));
    float inner = exp(-d * d * 5.5) * smoothstep(0.09, 0.36, y) * (1.0 - smoothstep(0.45, 0.9, y));
    col = mix(col, core, inner * 0.72);

    // Deeper tone at the very base, where the wick burns.
    col *= mix(0.8, 1.0, smoothstep(0.0, 0.3, y));

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/**
 * One small, animated flame. A vertical plane with a shader that draws the
 * teardrop shape, the sway and the colour falloff. The plane faces the camera
 * path (+Z), so the same flame also shows up correctly in the water reflection.
 */
export function Flame({
  position,
  scale = 1,
  boost = 1,
  phase = 0,
}: {
  position: [number, number, number]
  scale?: number
  /** Brightness multiplier, e.g. 1.35 for a selected lamp. */
  boost?: number
  /** Offset in seconds, so several flames flicker out of step. */
  phase?: number
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uStrength: { value: 1 },
    }),
    [],
  )

  // Origin at the bottom of the plane, so the flame grows from the wick.
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.086, 0.215)
    g.translate(0, 0.1075, 0)
    return g
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime + phase
    uniforms.uTime.value = t
    uniforms.uStrength.value =
      (0.95 + Math.sin(t * 7.3) * 0.035 + Math.sin(t * 13.1 + 0.8) * 0.025) * boost
  })

  return (
    <mesh geometry={geometry} position={position} scale={scale} frustumCulled={false} renderOrder={2}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
