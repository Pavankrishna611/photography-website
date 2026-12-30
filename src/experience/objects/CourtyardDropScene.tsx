import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { journey } from '../journey'

const HERO_IMAGE_SRC = '/media/hero/mandap-courtyard.jpg'
const HERO_ASPECT = 1672 / 941
const COUPLE_IMAGE_SRC = '/media/placeholder/hero-couple.jpg'
const COUPLE_ASPECT = 1024 / 683

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Full-screen clip-space quad.
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

/**
 * Full-screen opening shader:
 *   0.00 – 0.12  Golden-sunset temple courtyard with subtle living pond shimmer.
 *   0.08 – 0.34  Gravity water drop falls toward the center mirror reflection.
 *   0.12 – 0.62  Camera smoothly tracks down and plunges into the exact impact
 *                point as splash droplets and concentric ripples expand.
 *   0.46 – 0.72  Silky, organic pearl-white wavering mist washes smoothly over
 *                the ripples (no hard stripes or flat white stall).
 *   0.62 – 0.84  The white wavering immediately parts to reveal the LARGE main
 *                couple photograph (hero-couple.jpg) right on screen — no extra
 *                scrolling required.
 *   0.84 – 1.00  Settles crisply on the large photo with subtle breathing motion
 *                ready to flow straight into the 60/40 side-by-side gallery.
 */
const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform sampler2D uCoupleMap;
  uniform float uHasCouple;
  uniform float uTime;
  uniform float uScroll;
  uniform float uImgAspect;
  uniform float uCoupleAspect;
  uniform vec2 uResolution;
  uniform vec2 uPointer;

  varying vec2 vUv;

  // Map screen UV (0..1) to cover-fit image UV centered on a chosen focus
  // point, with exact bounds clamping so zooming toward the pond impact point
  // never exposes image edges or stretches pixels.
  vec2 coverUvFocused(vec2 uv, vec2 focus, float aspect, float zoom, vec2 shift) {
    float viewAspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 scale = vec2(1.0);
    if (viewAspect > aspect) {
      scale.y = aspect / viewAspect;
    } else {
      scale.x = viewAspect / aspect;
    }
    vec2 span = scale / max(zoom, 1.0);
    vec2 halfSpan = span * 0.5;
    vec2 center = focus + shift;
    center.x = clamp(center.x, halfSpan.x, 1.0 - halfSpan.x);
    center.y = clamp(center.y, halfSpan.y, 1.0 - halfSpan.y);
    return center + (uv - 0.5) * span;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // Perspective-projected distance on the horizontal pond surface.
  float pondDist(vec2 p, vec2 center) {
    vec2 d = p - center;
    d.x *= uImgAspect;
    d.y *= 2.55;
    return length(d);
  }

  // Teardrop signed distance shape (bottom plump, upper tail tapering cleanly).
  float teardrop(vec2 p, vec2 center, float radius, float stretch) {
    vec2 d = p - center;
    d.x *= uImgAspect;
    float yNorm = d.y / max(radius * stretch, 0.0001);
    float taper = mix(1.0, 0.28, smoothstep(-0.3, 1.35, yNorm));
    float tail = clamp(yNorm, -1.5, 2.2);
    vec2 q = vec2(d.x / max(taper, 0.16), d.y / max(stretch, 0.6));
    float body = length(q) - radius;
    float cap = smoothstep(1.9, 1.1, tail);
    return mix(body + 0.02, body, cap);
  }

  void main() {
    float viewAspect = uResolution.x / max(uResolution.y, 1.0);

    // Impact point sits in the open center reflection of the golden mandap.
    vec2 impact = vec2(0.495, 0.205);

    // Scroll phase parameters across the opening track (0 -> 1).
    float fallProg = clamp((uScroll - 0.08) / 0.26, 0.0, 1.0);          // 0.08 -> 0.34
    float hitT = max(0.0, (uScroll - 0.34) / 0.44);                     // 0 -> 1 over 0.34 -> 0.78
    float rippleAlive = step(0.34, uScroll) * (1.0 - smoothstep(0.68, 0.88, uScroll));

    // Camera smoothly follows the drop down and plunges into the impact spot.
    float diveFollow = smoothstep(0.12, 0.34, uScroll);
    float divePlunge = smoothstep(0.32, 0.64, uScroll);
    float breath = 1.0 + 0.01 * sin(uTime * 0.22);
    float zoom = (1.0 + 0.56 * diveFollow + 2.30 * divePlunge) * breath;

    float focusWeight = clamp(0.38 * diveFollow + 0.62 * divePlunge, 0.0, 1.0);
    vec2 focusTarget = mix(vec2(0.5, 0.5), impact, focusWeight);

    float ptrCalm = 1.0 - 0.85 * divePlunge;
    vec2 shift = uPointer * vec2(0.012, 0.007) * ptrCalm;

    vec2 imgUv = coverUvFocused(vUv, focusTarget, uImgAspect, zoom, shift);

    // Straight stone pool ledge (~0.34 from bottom in the courtyard image).
    float waterLine = 0.34;
    float inWater = smoothstep(waterLine + 0.016, waterLine - 0.016, imgUv.y);
    float depthFromEdge = clamp((waterLine - imgUv.y) / max(waterLine, 0.001), 0.0, 1.0);

    // ---- 1. Continuous ambient pond wavering ----
    float ambAmp = (0.0011 + 0.0020 * depthFromEdge) * (0.85 + 0.35 * sin(uTime * 0.4));
    float w1 = sin(imgUv.y * 125.0 + uTime * 1.15 + noise(imgUv * vec2(12.0, 26.0) + uTime * 0.12) * 3.5);
    float w2 = sin(imgUv.x * 46.0 - imgUv.y * 82.0 + uTime * 0.92);
    float w3 = cos(imgUv.x * 29.0 + imgUv.y * 62.0 - uTime * 0.78);
    vec2 ambientOffset = vec2(
      w1 * 0.65 + w2 * 0.35,
      w2 * 0.45 + w3 * 0.55
    ) * ambAmp * inWater;

    // ---- 2. Physically-inspired concentric ripples ----
    vec2 rippleOffset = vec2(0.0);
    float rippleCrest = 0.0;
    float rippleSpec = 0.0;

    if (hitT > 0.0) {
      float r = pondDist(imgUv, impact);
      float front = pow(max(hitT, 0.0001), 0.78) * 2.15;
      float fArg = (r - front) * 7.2;
      float primaryEnv = exp(-(fArg * fArg)) * smoothstep(0.0, 0.03, hitT);
      float trailEnv = smoothstep(front + 0.05, front - 0.16, r) * exp(-max(0.0, front - r) * 3.0);
      float radialDecay = 1.0 / (1.0 + r * 2.4);
      float timeFade = exp(-hitT * 1.55);

      float phase = r * 42.0 - hitT * 26.0;
      float h1 = sin(phase) * (primaryEnv * 1.4 + trailEnv * 0.78);
      float d1 = cos(phase) * (primaryEnv * 1.4 + trailEnv * 0.78);

      float hit2 = max(0.0, hitT - 0.24);
      float front2 = pow(max(hit2, 0.0001), 0.8) * 1.55;
      float f2Arg = (r - front2) * 8.5;
      float env2 = exp(-(f2Arg * f2Arg)) * step(0.001, hit2) * exp(-hit2 * 2.1);
      float phase2 = r * 54.0 - hit2 * 30.0;
      float h2 = sin(phase2) * env2 * 0.85;
      float d2 = cos(phase2) * env2 * 0.85;

      float capEnv = exp(-r * 6.5) * exp(-hitT * 2.4) * smoothstep(0.0, 0.06, hitT);
      float dCap = cos(r * 78.0 - hitT * 38.0) * capEnv * 0.45;

      float waveHeight = (h1 + h2) * radialDecay * timeFade;
      float waveSlope = (d1 + d2 + dCap) * radialDecay * timeFade;

      vec2 dir = imgUv - impact;
      dir.x *= uImgAspect;
      dir.y *= 2.55;
      float lenD = max(length(dir), 0.0005);
      dir /= lenD;

      float transitionSpread = smoothstep(0.24, 0.72, hitT);
      float mask = max(inWater, transitionSpread * smoothstep(front + 0.22, front - 0.14, r) * 0.55);

      float refrStrength = mix(0.019, 0.012, transitionSpread * 0.6);
      rippleOffset = vec2(dir.x / uImgAspect, dir.y / 2.55) * waveSlope * refrStrength * mask;

      rippleCrest = max(0.0, waveHeight) * mask;
      vec2 lightDir = normalize(vec2(0.08, 0.92));
      float facing = clamp(dot(dir * waveSlope, lightDir) * 0.5 + 0.5, 0.0, 1.0);
      rippleSpec = pow(facing, 3.0) * abs(waveSlope) * mask * (0.65 + 0.45 * inWater);
    }

    vec2 finalUv = clamp(imgUv + ambientOffset + rippleOffset, 0.002, 0.998);
    vec3 col = texture2D(uMap, finalUv).rgb;
    if (uHasMap < 0.5) {
      col = mix(vec3(0.04, 0.025, 0.02), vec3(0.18, 0.11, 0.07), smoothstep(0.0, 0.8, vUv.y));
    }

    if (rippleAlive > 0.001 && length(rippleOffset) > 0.0015) {
      vec3 colR = texture2D(uMap, clamp(finalUv + rippleOffset * 0.32, 0.002, 0.998)).rgb;
      vec3 colB = texture2D(uMap, clamp(finalUv - rippleOffset * 0.32, 0.002, 0.998)).rgb;
      col.r = mix(col.r, colR.r, 0.45 * rippleAlive);
      col.b = mix(col.b, colB.b, 0.45 * rippleAlive);
    }

    vec3 skyTint = vec3(0.95, 0.80, 0.62);
    vec3 goldTint = vec3(1.0, 0.72, 0.34);
    col += skyTint * rippleSpec * 0.52;
    col += goldTint * (rippleCrest * 0.28);

    float shimmer = pow(max(0.0, w1 * 0.5 + 0.5), 4.0) * inWater;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col += goldTint * shimmer * smoothstep(0.18, 0.72, lum) * 0.08;

    // ---- 3. Falling drop, impact flash, crown splash & rebound bead ----
    float dropGlow = 0.0;

    if (fallProg > 0.25 && hitT <= 0.001) {
      float pre = smoothstep(0.25, 1.0, fallProg);
      float dPre = pondDist(imgUv, impact);
      float sArg = dPre / max(mix(0.095, 0.022, pre), 0.001);
      float shadow = exp(-(sArg * sArg)) * pre * 0.34;
      col *= (1.0 - shadow);
      float cArg = dPre / max(mix(0.05, 0.012, pre), 0.001);
      float catchLight = exp(-(cArg * cArg)) * pre * 0.22;
      col += goldTint * catchLight;
    }

    if (fallProg > 0.001 && fallProg < 0.999) {
      float t = fallProg;
      float dropY = mix(0.96, impact.y, t * t);
      float dropX = impact.x + sin(t * 3.14159) * 0.002;
      vec2 dropCenter = vec2(dropX, dropY);
      float stretch = 1.15 + t * 1.15;
      float rad = mix(0.009, 0.0135, t);
      float sdf = teardrop(imgUv, dropCenter, rad, stretch);

      vec2 trailDiff = imgUv - dropCenter;
      trailDiff.x *= uImgAspect;
      float trailLen = 0.055 + t * 0.095;
      float inTrail = smoothstep(trailLen, 0.0, trailDiff.y) * smoothstep(-0.004, 0.006, trailDiff.y);
      float trArg = trailDiff.x / max(rad * 0.42, 0.0005);
      float trailW = exp(-(trArg * trArg));
      col = mix(col, mix(vec3(0.95, 0.85, 0.72), col, 0.25), inTrail * trailW * t * 0.22);

      float dropMask = 1.0 - smoothstep(-0.0012, 0.0018, sdf);
      if (dropMask > 0.001) {
        vec2 local = imgUv - dropCenter;
        local.x *= uImgAspect;
        vec2 refrUv = clamp(imgUv - local * 2.2, 0.002, 0.998);
        vec3 lensCol = texture2D(uMap, refrUv).rgb * 1.18;
        float rim = smoothstep(-rad * 0.8, 0.0, sdf);
        vec3 body = mix(lensCol * vec3(0.92, 0.96, 1.04), vec3(1.0, 0.88, 0.68), rim * 0.72);
        float stLen = length((local - vec2(-rad * 0.34, rad * 0.12)) / vec2(rad * 0.32, rad * 0.55));
        float sbLen = length((local - vec2(rad * 0.2, -rad * 0.46)) / vec2(rad * 0.52, rad * 0.26));
        body += vec3(1.0, 0.98, 0.94) * exp(-(stLen * stLen)) * 0.95;
        body += vec3(1.0, 0.76, 0.40) * exp(-(sbLen * sbLen)) * 0.65;
        col = mix(col, body, dropMask * smoothstep(0.0, 0.14, t));
      }
    }

    if (hitT > 0.0 && hitT < 0.48) {
      float flashT = hitT / 0.14;
      if (flashT < 1.0) {
        float flArg = pondDist(imgUv, impact) / max(mix(0.015, 0.085, flashT), 0.001);
        col += vec3(1.0, 0.91, 0.74) * exp(-(flArg * flArg)) * (1.0 - flashT) * 0.62;
      }

      float splashT = hitT / 0.36;
      if (splashT < 1.0) {
        float fade = 1.0 - smoothstep(0.55, 1.0, splashT);
        for (int i = 0; i < 8; i++) {
          float fi = float(i);
          float angle = (fi / 8.0) * 6.2831853 + 0.35;
          float speedX = 0.075 + 0.03 * sin(fi * 2.7);
          float speedY = 0.195 + 0.055 * cos(fi * 1.9);
          float vx = cos(angle) * speedX;
          float vy = sin(angle) * speedX * 0.36 + speedY;
          vec2 dp = imgUv - vec2(
            impact.x + (vx * splashT) / uImgAspect,
            impact.y + vy * splashT - 0.34 * splashT * splashT
          );
          dp.x *= uImgAspect;
          float dmArg = length(dp) / max(mix(0.0046, 0.0022, splashT), 0.0005);
          dropGlow += exp(-(dmArg * dmArg)) * fade * 0.92;
        }
        float crownR = 0.02 + splashT * 0.09;
        float crArg = (pondDist(imgUv, impact) - crownR) * 32.0;
        dropGlow += exp(-(crArg * crArg)) * (1.0 - splashT) * smoothstep(impact.y - 0.008, impact.y + 0.004, imgUv.y) * 0.42;
      }

      float jetT = (hitT - 0.06) / 0.24;
      if (jetT > 0.0 && jetT < 1.0) {
        float jetY = impact.y + 0.115 * jetT - 0.115 * jetT * jetT;
        vec2 jp = imgUv - vec2(impact.x, jetY);
        jp.x *= uImgAspect;
        float jmArg = length(jp) / max(0.0068 * (1.0 - 0.35 * jetT), 0.0005);
        dropGlow += exp(-(jmArg * jmArg)) * smoothstep(0.0, 0.12, jetT) * (1.0 - smoothstep(0.82, 1.0, jetT)) * 0.95;
      }

      col += vec3(1.0, 0.92, 0.78) * dropGlow;
    }

    // Subtle upper dusk vignette on arrival for "JUSTIN DEV PHOTOGRAPHY" legibility.
    float topScrim = smoothstep(0.56, 1.0, vUv.y) * 0.38 * (1.0 - divePlunge);
    float edgeVig = smoothstep(0.48, 1.05, length((vUv - vec2(0.5, 0.48)) * vec2(1.08, 1.02))) * 0.34 * (1.0 - divePlunge);
    col *= (1.0 - topScrim) * (1.0 - edgeVig);

    // ---- 4. Large main photo (hero-couple.jpg) swaps in right underneath the white wavering ----
    // Focus vertically around 0.58 so the couple's faces are always beautifully centered.
    float coupleReveal = smoothstep(0.62, 0.74, uScroll);
    if (coupleReveal > 0.001) {
      float coupleZoom = mix(1.07, 1.015, smoothstep(0.62, 0.96, uScroll)) * (1.0 + 0.008 * sin(uTime * 0.25));
      float settleShift = (1.0 - smoothstep(0.62, 0.88, uScroll)) * 0.014;
      vec2 coupleUv = coverUvFocused(
        vUv,
        vec2(0.5, 0.58),
        uCoupleAspect,
        coupleZoom,
        uPointer * vec2(0.006, 0.004) + vec2(0.0, settleShift * sin(uTime * 0.8))
      );
      // Soft liquid shimmer wave dissipating right as the photo clears.
      float clearWaver = (1.0 - smoothstep(0.64, 0.86, uScroll)) * 0.0085;
      coupleUv.x += sin(vUv.y * 18.0 + uTime * 2.1) * clearWaver;
      coupleUv.y += cos(vUv.x * 14.0 - uTime * 1.6) * clearWaver * 0.5;
      vec3 coupleCol = texture2D(uCoupleMap, clamp(coupleUv, 0.002, 0.998)).rgb;
      if (uHasCouple < 0.5) coupleCol = vec3(0.08, 0.05, 0.03);

      // Gentle cinematic bottom vignette so the overlay caption reads crisply.
      float botScrim = smoothstep(0.42, 0.0, vUv.y) * 0.62;
      float frameVig = smoothstep(0.52, 1.08, length((vUv - vec2(0.5, 0.5)) * vec2(1.06, 1.0))) * 0.28;
      coupleCol *= (1.0 - botScrim) * (1.0 - frameVig);

      col = mix(col, coupleCol, coupleReveal);
    }

    // ---- 5. Smooth, stripe-free pearl-white wavering mist peak ----
    // Rises softly right around the dive-through (0.48 -> 0.66), then parts
    // immediately (0.68 -> 0.84) to unveil the full-screen large photo with
    // zero extra scrolling needed.
    float wIn  = smoothstep(0.48, 0.64, uScroll);
    float wOut = 1.0 - smoothstep(0.67, 0.84, uScroll);
    float whitePeak = wIn * wOut;
    if (whitePeak > 0.001) {
      vec2 wc = (vUv - 0.5) * vec2(viewAspect, 1.0);
      float n1 = noise(wc * 3.8 + vec2(uTime * 0.28, -uTime * 0.22));
      float n2 = noise(wc * 7.2 - vec2(uTime * 0.18, uTime * 0.34));
      float mist = mix(n1, n2, 0.45);
      // Soft radial pearlescent glow — silky organic mist, zero harsh bands.
      float radial = smoothstep(1.35, 0.0, length(wc));
      float softGlow = clamp(whitePeak * (0.86 + 0.24 * mist + 0.18 * radial), 0.0, 1.0);
      vec3 pearl = mix(vec3(0.92, 0.89, 0.84), vec3(1.0, 0.99, 0.96), mist * 0.6 + radial * 0.3);
      col = mix(col, pearl, softGlow);
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function CourtyardDropScene() {
  const { size, gl } = useThree()
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  const uniforms = useMemo(
    () => ({
      uMap: { value: null as THREE.Texture | null },
      uHasMap: { value: 0 },
      uCoupleMap: { value: null as THREE.Texture | null },
      uHasCouple: { value: 0 },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uImgAspect: { value: HERO_ASPECT },
      uCoupleAspect: { value: COUPLE_ASPECT },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [],
  )

  useEffect(() => {
    let cancelled = false
    let heroTex: THREE.Texture | null = null
    let coupleTex: THREE.Texture | null = null
    const loader = new THREE.TextureLoader()
    const maxAniso = Math.min(4, gl.capabilities.getMaxAnisotropy())

    const configure = (tex: THREE.Texture) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = maxAniso
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.needsUpdate = true
    }

    loader.load(HERO_IMAGE_SRC, (tex) => {
      if (cancelled) {
        tex.dispose()
        return
      }
      heroTex = tex
      configure(tex)
      if (matRef.current) {
        matRef.current.uniforms.uMap.value = tex
        matRef.current.uniforms.uHasMap.value = 1
        if (tex.image?.width && tex.image?.height) {
          matRef.current.uniforms.uImgAspect.value = tex.image.width / tex.image.height
        }
      }
    })

    loader.load(COUPLE_IMAGE_SRC, (tex) => {
      if (cancelled) {
        tex.dispose()
        return
      }
      coupleTex = tex
      configure(tex)
      if (matRef.current) {
        matRef.current.uniforms.uCoupleMap.value = tex
        matRef.current.uniforms.uHasCouple.value = 1
        if (tex.image?.width && tex.image?.height) {
          matRef.current.uniforms.uCoupleAspect.value = tex.image.width / tex.image.height
        }
      }
    })

    return () => {
      cancelled = true
      heroTex?.dispose()
      coupleTex?.dispose()
      if (matRef.current) {
        matRef.current.uniforms.uMap.value = null
        matRef.current.uniforms.uHasMap.value = 0
        matRef.current.uniforms.uCoupleMap.value = null
        matRef.current.uniforms.uHasCouple.value = 0
      }
    }
  }, [gl])

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const onMove = (event: PointerEvent) => {
      pointer.current.tx = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.ty = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    const m = matRef.current
    if (!m) return
    const dt = Math.min(delta, 0.05)

    journey.value = THREE.MathUtils.damp(journey.value, journey.target, 3.0, dt)

    const ptr = pointer.current
    ptr.x = THREE.MathUtils.damp(ptr.x, ptr.tx, 2.2, dt)
    ptr.y = THREE.MathUtils.damp(ptr.y, ptr.ty, 2.2, dt)

    m.uniforms.uTime.value = state.clock.elapsedTime
    m.uniforms.uScroll.value = THREE.MathUtils.clamp(journey.value, 0, 1)
    m.uniforms.uResolution.value.set(Math.max(1, size.width), Math.max(1, size.height))
    m.uniforms.uPointer.value.set(ptr.x, -ptr.y)
  })

  return (
    <mesh renderOrder={-100} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
