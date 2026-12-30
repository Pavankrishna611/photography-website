import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { photoFrames } from '../../content/photos'
import { JOURNEY_END, journey, passProgress } from '../journey'

/** Width of the antique-gold frame around each print, in metres. */
const BORDER = 0.07
/** Scroll progress at which image loading starts (well before the ripple opens Chapter 03). */
const LOAD_FROM = 0.16

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * One photograph as a framed print:
 * - cover-fit so replaced photos of any shape never stretch
 * - warm, bright grade with a light inner vignette
 * - the part below the waterline dissolves softly while the frame rises
 * - a quiet warm placeholder print shows while the texture is still loading
 *   (or if a file is missing), so a frame is never black, white or empty
 */
const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uFailed;
  uniform float uOpacity;
  uniform float uBoost;
  uniform float uTime;
  uniform float uCenterY;
  uniform float uHeight;
  uniform float uImageAspect;
  uniform float uPlaneAspect;
  varying vec2 vUv;

  void main() {
    // Cover fit the image inside the print.
    vec2 p = vUv - 0.5;
    if (uPlaneAspect > uImageAspect) p.y *= uImageAspect / uPlaneAspect;
    else p.x *= uPlaneAspect / uImageAspect;
    vec2 uv = p + 0.5;

    // Very slow breathing zoom inside the frame, like a held breath.
    uv = (uv - 0.5) * 0.988 + 0.5;
    uv.x += 0.003 * sin(uTime * 0.05);

    // The photograph: warm grade, lifted mids, soft vignette.
    vec3 photo = texture2D(uMap, clamp(uv, 0.001, 0.999)).rgb;
    photo *= vec3(1.04, 0.985, 0.92);
    photo = mix(photo, smoothstep(0.0, 1.0, photo), 0.16);
    photo *= 1.07 + uBoost;
    float vg = 1.0 - smoothstep(0.4, 0.95, length(vUv - 0.5));
    photo *= mix(0.78, 1.0, vg);
    float sheen = 1.0 - smoothstep(0.0, 1.0, abs(vUv.x * 0.9 + vUv.y * 0.45 - 0.72));
    photo += vec3(0.035, 0.024, 0.012) * sheen * 0.25;

    // Loading / missing image: a soft aged-paper print with a slow shimmer.
    vec3 placeholder = mix(vec3(0.21, 0.145, 0.085), vec3(0.065, 0.04, 0.024), vUv.y);
    float pulse = 0.78 + 0.22 * sin(uTime * 1.7);
    float band = 1.0 - smoothstep(0.0, 0.55, abs(fract(uTime * 0.11 + vUv.x * 0.55 - vUv.y * 0.3) - 0.5));
    placeholder *= pulse * (1.0 - 0.5 * uFailed);
    placeholder += vec3(0.09, 0.06, 0.028) * band * 0.3 * (1.0 - uFailed);

    vec3 col = mix(placeholder, photo, uHasMap);

    // Soft dissolve at the waterline while the frame rises.
    float worldY = uCenterY + (vUv.y - 0.5) * uHeight;
    float above = smoothstep(0.0, 0.2, worldY);
    float alpha = above * uOpacity;

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/**
 * Mirrored pond reflection directly underneath each floating photograph.
 * Softly ripples horizontally in sync with the evening pond water and fades
 * downward into the dark lotus pool of the courtyard image.
 */
const reflectionFragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uImageAspect;
  uniform float uPlaneAspect;
  varying vec2 vUv;

  void main() {
    // Flip Y for mirror reflection directly beneath the print.
    vec2 rUv = vec2(vUv.x, 1.0 - vUv.y);
    float dist = 1.0 - vUv.y; // 0 right at the frame bottom, 1 deeper in the pond.

    // Gentle dual-octave liquid wavering.
    float wave = sin(rUv.y * 56.0 + uTime * 1.45) * 0.012
               + sin(rUv.x * 24.0 - rUv.y * 34.0 + uTime * 1.05) * 0.007;
    rUv.x += wave * (0.4 + 1.4 * dist);

    // Cover fit matching the main print.
    vec2 p = rUv - 0.5;
    if (uPlaneAspect > uImageAspect) p.y *= uImageAspect / uPlaneAspect;
    else p.x *= uPlaneAspect / uImageAspect;
    vec2 uv = clamp(p + 0.5, 0.001, 0.999);

    vec3 col = texture2D(uMap, uv).rgb * vec3(0.76, 0.66, 0.54);
    float falloff = smoothstep(0.95, 0.0, dist);
    float alpha = falloff * uOpacity * uHasMap * 0.36;

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

type FrameItem = (typeof photoFrames)[number] & { phase: number }

/** Calm factor for the floating drift; 0 during the pass-through, 1 otherwise. */
function driftSafe(pass: number): number {
  return THREE.MathUtils.smoothstep(pass, 0, 0.4)
}

/**
 * Seven floating photographic prints that rise from the water in front of the
 * mandap and form a gallery wall. Each print reflects in the same water
 * surface as the mandap.
 *
 * - All seven images load asynchronously once the visitor has scrolled towards
 *   the mandap (LOAD_FROM), so the opening stays light. Phones load and show
 *   the three portrait-friendly prints only.
 * - Scroll progress drives emergence, height and opacity in useFrame; no React
 *   state is touched in the frame loop.
 * - While a texture is still on its way, the frame shows a warm placeholder
 *   print. A failed request keeps that calm placeholder instead of a black box.
 */
export function PhotoFrames() {
  const { size, gl } = useThree()
  const [active, setActive] = useState(false)

  const portrait = THREE.MathUtils.clamp((1.3 - size.width / Math.max(size.height, 1)) / 0.8, 0, 1)
  const narrow = portrait > 0.5

  const items = useMemo<FrameItem[]>(
    () =>
      photoFrames
        .filter((frame) => !(frame.desktopOnly && narrow))
        .map((frame, i) => ({ ...frame, phase: 0.6 + i * 1.71 })),
    [narrow],
  )

  const texturesRef = useRef<Record<string, THREE.Texture>>({})
  const failedRef = useRef<Record<string, boolean>>({})
  const groupsRef = useRef(new Map<string, THREE.Group>())
  const startedRef = useRef(false)

  const unitPlane = useMemo(() => new THREE.PlaneGeometry(1, 1), [])

  // One material per print; shared geometry.
  const materials = useMemo(() => {
    const map = new Map<string, THREE.ShaderMaterial>()
    for (const item of items) {
      map.set(
        item.id,
        new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uMap: { value: null },
            uHasMap: { value: 0 },
            uFailed: { value: 0 },
            uOpacity: { value: 0 },
            uBoost: { value: item.featured ? 0.1 : 0 },
            uTime: { value: 0 },
            uCenterY: { value: item.position[1] },
            uHeight: { value: item.size[1] },
            uImageAspect: { value: item.width / item.height },
            uPlaneAspect: { value: item.size[0] / item.size[1] },
          },
          transparent: true,
          depthWrite: true,
        }),
      )
    }
    return map
  }, [items])

  // Subtle mirrored pond reflection material per print.
  const reflMaterials = useMemo(() => {
    const map = new Map<string, THREE.ShaderMaterial>()
    for (const item of items) {
      map.set(
        item.id,
        new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader: reflectionFragmentShader,
          uniforms: {
            uMap: { value: null },
            uHasMap: { value: 0 },
            uOpacity: { value: 0 },
            uTime: { value: 0 },
            uImageAspect: { value: item.width / item.height },
            uPlaneAspect: { value: item.size[0] / item.size[1] },
          },
          transparent: true,
          depthWrite: false,
        }),
      )
    }
    return map
  }, [items])

  const borderMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#caa05a',
        metalness: 0.85,
        roughness: 0.4,
        emissive: '#4a2f12',
        emissiveIntensity: 0.35,
        envMapIntensity: 1.0,
      }),
    [],
  )

  // Start loading images once the visitor is on the way to the mandap.
  useFrame(() => {
    if (!startedRef.current && journey.target / JOURNEY_END > LOAD_FROM) {
      startedRef.current = true
      setActive(true)
    }
  })

  // Load textures asynchronously; one set per layout.
  useEffect(() => {
    if (!active) return
    let cancelled = false
    const loader = new THREE.TextureLoader()
    const maxAniso = Math.min(4, gl.capabilities.getMaxAnisotropy())

    for (const item of items) {
      if (texturesRef.current[item.id] || failedRef.current[item.id]) continue
      loader.load(
        item.src,
        (tex) => {
          if (cancelled) {
            tex.dispose()
            return
          }
          tex.colorSpace = THREE.SRGBColorSpace
          tex.anisotropy = maxAniso
          tex.generateMipmaps = true
          tex.minFilter = THREE.LinearMipmapLinearFilter
          tex.magFilter = THREE.LinearFilter
          tex.needsUpdate = true
          texturesRef.current[item.id] = tex
        },
        undefined,
        () => {
          // Missing file: keep the calm placeholder print. No console noise.
          failedRef.current[item.id] = true
        },
      )
    }

    return () => {
      cancelled = true
    }
  }, [active, items, gl])

  // Release GPU resources on unmount.
  useEffect(
    () => () => {
      Object.values(texturesRef.current).forEach((t) => t.dispose())
      texturesRef.current = {}
      failedRef.current = {}
    },
    [],
  )
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])
  useEffect(() => () => reflMaterials.forEach((m) => m.dispose()), [reflMaterials])
  useEffect(
    () => () => {
      unitPlane.dispose()
      borderMaterial.dispose()
    },
    [unitPlane, borderMaterial],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const raw = THREE.MathUtils.clamp(journey.value, 0, 1)
    const p = THREE.MathUtils.clamp(raw / JOURNEY_END, 0, 1)
    // Pass-through progress: 0 at the gallery wall, 1 through the print.
    const pass = passProgress(raw)

    for (const item of items) {
      const group = groupsRef.current.get(item.id)
      const material = materials.get(item.id)
      const reflMaterial = reflMaterials.get(item.id)
      if (!group || !material) continue

      // Emergence timed right after the water drop ripples open Chapter 03.
      // Shifts the original 0.79–0.86 emergence window earlier to p = 0.62–0.73.
      const emergeStart = item.emergeAt - 0.17
      const e = THREE.MathUtils.smoothstep(p, emergeStart, emergeStart + 0.08)
      if (e <= 0.001 || pass > 0.72) {
        group.visible = false
        continue
      }
      group.visible = true

      const u = material.uniforms
      const texture = texturesRef.current[item.id]
      if (texture && u.uMap.value !== texture) {
        u.uMap.value = texture
      }
      u.uHasMap.value = texture ? 1 : 0
      u.uFailed.value = !texture && failedRef.current[item.id] ? 1 : 0

      if (reflMaterial) {
        const ru = reflMaterial.uniforms
        if (texture && ru.uMap.value !== texture) ru.uMap.value = texture
        ru.uHasMap.value = texture ? 1 : 0
      }

      const h = item.size[1]
      const startY = -h * 0.5 - 0.55
      const finalY = item.position[1]
      let opacity = e
      let y = startY + (finalY - startY) * e + Math.sin(t * 0.42 + item.phase) * 0.03 * e
      let x = item.position[0] + Math.sin(t * 0.21 + item.phase * 1.7) * 0.035 * e
      let z = item.position[2] + Math.cos(t * 0.17 + item.phase) * 0.025 * e
      let yaw = item.yaw

      if (pass > 0) {
        const drift = THREE.MathUtils.smoothstep(pass, 0, 0.8)
        if (item.featured) {
          // The central print becomes the doorway. It fades as the camera crosses it.
          opacity *= 1 - THREE.MathUtils.smoothstep(pass, 0.46, 0.6)
          yaw *= 1 - drift
        } else {
          // The other prints drift toward the camera and the doorway, then fade.
          x = THREE.MathUtils.lerp(x, item.position[0] * 0.35, drift)
          y = THREE.MathUtils.lerp(y, finalY + (1.42 - finalY) * 0.5, drift)
          z += 2.4 * drift
          yaw *= 1 - drift
          opacity *= 1 - THREE.MathUtils.smoothstep(pass, 0.1, 0.48)
        }
      }

      group.position.set(x, y, z)
      group.rotation.set(
        Math.sin(t * 0.16 + item.phase * 0.6) * 0.005 * e,
        yaw + Math.sin(t * 0.2 + item.phase) * 0.01 * e * (1 - driftSafe(pass)),
        0,
      )

      u.uOpacity.value = opacity
      u.uTime.value = t
      u.uCenterY.value = y

      if (reflMaterial) {
        reflMaterial.uniforms.uOpacity.value = opacity
        reflMaterial.uniforms.uTime.value = t
      }
    }
  })

  return (
    <>
      {items.map((item) => (
        <group
          key={item.id}
          ref={(g) => {
            if (g) groupsRef.current.set(item.id, g)
            else groupsRef.current.delete(item.id)
          }}
          visible={false}
        >
          {/* Antique-gold frame */}
          <mesh
            geometry={unitPlane}
            material={borderMaterial}
            position={[0, 0, -0.012]}
            scale={[item.size[0] + BORDER, item.size[1] + BORDER, 1]}
          />
          {/* The photograph */}
          <mesh
            geometry={unitPlane}
            material={materials.get(item.id)}
            scale={[item.size[0], item.size[1], 1]}
            frustumCulled={false}
          />
          {/* Subtle ripple-wavering pond reflection beneath the frame */}
          <mesh
            geometry={unitPlane}
            material={reflMaterials.get(item.id)}
            position={[0, -item.size[1] * 0.94, -0.02]}
            scale={[item.size[0] * 0.96, item.size[1] * 0.72, 1]}
            frustumCulled={false}
          />
        </group>
      ))}
    </>
  )
}
