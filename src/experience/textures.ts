import * as THREE from 'three'

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Small tileable value-noise generator. */
function valueNoise(cells: number, seed: number) {
  const rand = mulberry32(seed)
  const grid = new Float32Array(cells * cells)
  for (let i = 0; i < grid.length; i++) grid[i] = rand()
  const smooth = (t: number) => t * t * (3 - 2 * t)
  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const x0 = ((xi % cells) + cells) % cells
    const x1 = (x0 + 1) % cells
    const y0 = ((yi % cells) + cells) % cells
    const y1 = (y0 + 1) % cells
    const v00 = grid[y0 * cells + x0]
    const v10 = grid[y0 * cells + x1]
    const v01 = grid[y1 * cells + x0]
    const v11 = grid[y1 * cells + x1]
    const u = smooth(xf)
    const v = smooth(yf)
    return (v00 * (1 - u) + v10 * u) * (1 - v) + (v01 * (1 - u) + v11 * u) * v
  }
}

/**
 * Roughness map for hammered brass: soft dents plus fine grain.
 * Multiplied with the material roughness, so the metal gets gentle variation
 * instead of one flat mirror finish.
 */
export function makeBrassRoughness(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const n1 = valueNoise(16, 7)
  const n2 = valueNoise(48, 19)
  const n3 = valueNoise(96, 41)

  if (ctx) {
    const img = ctx.createImageData(size, size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size
        const v = y / size
        const h =
          n1(u * 16, v * 16) * 0.55 + n2(u * 48, v * 48) * 0.3 + n3(u * 96, v * 96) * 0.15
        const shade = Math.round(100 + h * 105)
        const i = (y * size + x) * 4
        img.data[i] = shade
        img.data[i + 1] = shade
        img.data[i + 2] = shade
        img.data[i + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.colorSpace = THREE.NoColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/**
 * Tileable normal map of very gentle ripples for the still water.
 * Built from a few sine waves, so no image asset is needed.
 */
export function makeWaterNormalTexture(): THREE.DataTexture {
  const size = 128
  const data = new Uint8Array(size * size * 4)
  const TAU = Math.PI * 2

  const height = (u: number, v: number) =>
    Math.sin(TAU * (u * 2 + Math.sin(TAU * v) * 0.15)) * 0.45 +
    Math.sin(TAU * (v * 3 + u) + 1.3) * 0.3 +
    Math.sin(TAU * (u * 5 - v * 2) + 0.4) * 0.15 +
    Math.sin(TAU * (u * 7 + v * 4) + 2.1) * 0.1

  const eps = 1 / size
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const dx = (height(u + eps, v) - height(u - eps, v)) * 7
      const dy = (height(u, v + eps) - height(u, v - eps)) * 7
      const nx = -dx
      const ny = -dy
      const nz = 1
      const len = Math.hypot(nx, ny, nz)
      const i = (y * size + x) * 4
      data[i] = Math.round((nx / len) * 0.5 * 255 + 127.5)
      data[i + 1] = Math.round((ny / len) * 0.5 * 255 + 127.5)
      data[i + 2] = Math.round((nz / len) * 0.5 * 255 + 127.5)
      data[i + 3] = 255
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}
