import * as THREE from 'three'

/**
 * Traditional South Indian standing brass deepam (oil lamp).
 * Profile in metres: [radius, height], base at y = 0, bowl rim at y ≈ 0.82.
 */
export const DEEPAM_PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.2, 0.0],
  [0.335, 0.006],
  [0.368, 0.022],
  [0.358, 0.05],
  [0.325, 0.064],
  [0.22, 0.08],
  [0.13, 0.106],
  [0.088, 0.146],
  [0.07, 0.2],
  [0.095, 0.236],
  [0.114, 0.256],
  [0.095, 0.278],
  [0.062, 0.3],
  [0.056, 0.4],
  [0.075, 0.442],
  [0.112, 0.472],
  [0.132, 0.502],
  [0.1, 0.532],
  [0.068, 0.556],
  [0.086, 0.616],
  [0.15, 0.656],
  [0.226, 0.706],
  [0.27, 0.756],
  [0.292, 0.8],
  [0.3, 0.822],
  [0.283, 0.827],
  [0.262, 0.795],
  [0.225, 0.746],
  [0.13, 0.705],
  [0.0, 0.695],
]

export function makeDeepamGeometry(segments: number): THREE.LatheGeometry {
  const points = DEEPAM_PROFILE.map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(points, segments)
}
