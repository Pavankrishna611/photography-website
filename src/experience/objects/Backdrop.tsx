import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journey } from '../journey'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * One far backdrop for both worlds.
 * uReveal = 0 : the quiet oxblood haze of the opening.
 * uReveal = 1 : a muted Godavari sunset — amber horizon glow, dark river bank silhouette.
 * The deep tone matches the scene fog exactly, so the water horizon has no seam.
 */
const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uReveal;
  varying vec2 vUv;

  float bankHeight(float x) {
    return 0.011 + 0.008 * sin(x * 37.0) + 0.005 * sin(x * 89.0 + 1.3) + 0.003 * sin(x * 171.0 + 0.4);
  }

  void main() {
    float horizon = 0.411;
    vec3 deep = vec3(0.0070, 0.00335, 0.00243);

    // ---- Lamp phase: soft oxblood haze above the waterline ----
    vec2 p0 = vUv - vec2(0.5, 0.52);
    p0.x *= 1.7;
    float r0 = length(p0);
    float up0 = smoothstep(horizon - 0.01, horizon + 0.11, vUv.y);
    vec3 lampSky = mix(deep, vec3(0.030, 0.008, 0.008), smoothstep(0.60, 0.0, r0) * up0 * 0.85);
    lampSky = mix(lampSky, vec3(0.075, 0.019, 0.009), smoothstep(0.25, 0.0, r0) * up0 * 0.4);

    // ---- Mandap phase: Godavari sunset ----
    float h = clamp((vUv.y - horizon) / (1.0 - horizon), 0.0, 1.0);
    vec3 skyLow = vec3(0.095, 0.026, 0.011);
    vec3 skyMid = vec3(0.026, 0.008, 0.008);
    vec3 skyTop = vec3(0.006, 0.003, 0.004);
    vec3 sky = mix(skyLow, skyMid, smoothstep(0.0, 0.24, h));
    sky = mix(sky, skyTop, smoothstep(0.18, 0.74, h));

    // Low sun glow behind the mandap
    vec2 sg = vec2((vUv.x - 0.5) * 3.4, (vUv.y - (horizon + 0.052)) * 13.0);
    float d = length(sg);
    sky = mix(sky, vec3(0.46, 0.15, 0.04), smoothstep(0.9, 0.0, d) * 0.82);
    sky = mix(sky, vec3(0.84, 0.42, 0.16), smoothstep(0.4, 0.0, d) * 0.7);

    // Very faint dusk streaks
    float streaks = 0.5 + 0.5 * sin(vUv.x * 26.0 + sin(vUv.y * 44.0) * 1.4);
    sky *= 1.0 + 0.06 * streaks * smoothstep(0.0, 0.1, h) * (1.0 - smoothstep(0.1, 0.34, h));

    // Distant river bank / low hills
    float bank = horizon + bankHeight(vUv.x);
    float above = smoothstep(bank - 0.0015, bank + 0.0035, vUv.y);
    vec3 bankCol = mix(deep, vec3(0.011, 0.004, 0.004), 0.7);
    vec3 sunset = mix(bankCol, sky, above);

    // Far water: dark, with a faint warm mirror of the sun
    float lowGlow = smoothstep(0.95, 0.0, length(vec2((vUv.x - 0.5) * 3.2, (vUv.y - (horizon - 0.03)) * 14.0)));
    vec3 low = deep + vec3(0.022, 0.007, 0.003) * lowGlow * 0.6;
    sunset = mix(low, sunset, smoothstep(horizon - 0.002, horizon + 0.003, vUv.y));

    vec3 col = mix(lampSky, sunset, uReveal);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/**
 * Large backdrop plane far behind the mandap. Its colours cross-fade from the
 * dark lamp world to the sunset river world as the camera passes the water.
 */
export function Backdrop() {
  const geometry = useMemo(() => new THREE.PlaneGeometry(220, 90), [])
  const uniforms = useMemo(() => ({ uReveal: { value: 0 } }), [])
  const matRef = useRef<THREE.ShaderMaterial>(null)

  useFrame(() => {
    const m = matRef.current
    // Cross-fade to the sunset while the camera is still inside the veil.
    if (m) m.uniforms.uReveal.value = THREE.MathUtils.smoothstep(journey.value, 0.285, 0.42)
  })

  return (
    <mesh geometry={geometry} position={[0, 8, -75]} renderOrder={-1}>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
