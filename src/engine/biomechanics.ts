
import type { PoseFrame } from '../types/pose'

import {
  subtract,
  angleBetween
} from '../utils/vector'

export const LANDMARKS = {
  NOSE: 0,

  LEFT_EAR: 7,
  RIGHT_EAR: 8,

  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,

  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,

  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,

  LEFT_HIP: 23,
  RIGHT_HIP: 24,

  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,

  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,

  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,

  LEFT_FOOT: 31,
  RIGHT_FOOT: 32
} as const

export const MIN_VISIBILITY = 0.6

export function getLandmark(
  frame: PoseFrame,
  index: number
) {

  const point = frame.worldLandmarks[index]
  const imagePoint = frame.landmarks[index]

  if (!point || !imagePoint) {
    return null
  }

  if (
    !Number.isFinite(point.visibility) ||
    !Number.isFinite(imagePoint.visibility) ||
    point.visibility < MIN_VISIBILITY ||
    imagePoint.visibility < MIN_VISIBILITY
  ) {
    return null
  }

  if (
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    !Number.isFinite(point.z)
  ) {
    return null
  }

  return point
}

export function getJointAngle(
  frame: PoseFrame,
  first: number,
  joint: number,
  last: number
): number | null {

  const a = getLandmark(frame, first)
  const b = getLandmark(frame, joint)
  const c = getLandmark(frame, last)

  if (!a || !b || !c) {
    return null
  }

  const vectorAB = subtract(a, b)
  const vectorCB = subtract(c, b)

  return angleBetween(vectorAB, vectorCB)
}
