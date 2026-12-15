
export interface Vector3 {
  x: number
  y: number
  z: number
}

export function add(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z
  }
}

export function subtract(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z
  }
}

export function scale(v: Vector3, factor: number): Vector3 {
  return {
    x: v.x * factor,
    y: v.y * factor,
    z: v.z * factor
  }
}

export function dot(a: Vector3, b: Vector3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function cross(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  }
}

export function magnitude(v: Vector3): number {
  return Math.hypot(v.x, v.y, v.z)
}

export function distance(a: Vector3, b: Vector3): number {
  return magnitude(subtract(a, b))
}

export function normalize(v: Vector3): Vector3 | null {
  const length = magnitude(v)

  if (!Number.isFinite(length) || length < 1e-8) {
    return null
  }

  return scale(v, 1 / length)
}

export function midpoint(a: Vector3, b: Vector3): Vector3 {
  return scale(add(a, b), 0.5)
}

export function radiansToDegrees(radians: number): number {
  return radians * 180 / Math.PI
}

export function degreesToRadians(degrees: number): number {
  return degrees * Math.PI / 180
}

export function clamp(
  value: number,
  minimum: number,
  maximum: number
): number {
  return Math.max(minimum, Math.min(maximum, value))
}

export function angleBetween(
  a: Vector3,
  b: Vector3
): number | null {

  const denominator = magnitude(a) * magnitude(b)

  if (!Number.isFinite(denominator) || denominator < 1e-8) {
    return null
  }

  const cosine = clamp(
    dot(a, b) / denominator,
    -1,
    1
  )

  return radiansToDegrees(Math.acos(cosine))
}
