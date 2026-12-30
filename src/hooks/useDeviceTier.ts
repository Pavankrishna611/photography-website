import { useState } from 'react'

export type DeviceTier = 'high' | 'low' | 'fallback'

let cachedTier: DeviceTier | null = null

function detectTier(): DeviceTier {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'fallback'
  }

  // Check for WebGL before we load any 3D code.
  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null
  try {
    const canvas = document.createElement('canvas')
    gl = (canvas.getContext('webgl2') ??
      canvas.getContext('webgl')) as WebGLRenderingContext | WebGL2RenderingContext | null
  } catch {
    gl = null
  }

  if (!gl) return 'fallback'

  try {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    // Not important.
  }

  const nav = navigator as Navigator & { deviceMemory?: number }
  const width = window.innerWidth
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const memory = nav.deviceMemory ?? 8
  const cores = nav.hardwareConcurrency ?? 8

  const strongDesktop = width >= 1024 && !coarse && memory >= 4 && cores >= 4
  return strongDesktop ? 'high' : 'low'
}

/**
 * Picks the quality level once, before the 3D scene loads:
 * - high: desktop with a mouse, enough memory and cores
 * - low: phones, tablets and weaker laptops (lighter water and shadows)
 * - fallback: no WebGL — the static scene is shown instead
 */
export function useDeviceTier(): DeviceTier {
  const [tier] = useState<DeviceTier>(() => {
    if (cachedTier === null) cachedTier = detectTier()
    return cachedTier
  })
  return tier
}
