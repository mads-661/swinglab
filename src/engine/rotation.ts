
import type { PoseFrame } from '../types/pose'

import {
  getLandmark,
  LANDMARKS
} from './biomechanics'

import {
  subtract,
  magnitude,
  radiansToDegrees
} from '../utils/vector'

export function wrapAngle(angle: number): number {
  return ((angle + 180) % 360 + 360) % 360 - 180
}

export function getHorizontalHeading(
  frame: PoseFrame,
  leftIndex: number,
  rightIndex: number
): number | null {

  const left = getLandmark(frame, leftIndex)
  const right = getLandmark(frame, rightIndex)

  if (!left || !right) {
    return null
  }

  const vector = subtract(right, left)

  const fullLength = magnitude(vector)

  const horizontalLength = Math.hypot(
    vector.x,
    vector.z
  )

  if (
    fullLength < 1e-8 ||
    horizontalLength / fullLength < 0.35
  ) {
    return null
  }

  return radiansToDegrees(
    Math.atan2(vector.z, vector.x)
  )
}

export function getShoulderHeading(
  frame: PoseFrame
): number | null {

  return getHorizontalHeading(
    frame,
    LANDMARKS.LEFT_SHOULDER,
    LANDMARKS.RIGHT_SHOULDER
  )
}

export function getShoulderRotation(
  frame: PoseFrame,
  baselineHeading: number
): number | null {

  const heading = getShoulderHeading(frame)

  if (heading === null) {
    return null
  }

  return wrapAngle(heading - baselineHeading)
}

export function getHipHeading(
  frame: PoseFrame
): number | null {

  return getHorizontalHeading(
    frame,
    LANDMARKS.LEFT_HIP,
    LANDMARKS.RIGHT_HIP
  )
}

export function getHipRotation(
  frame: PoseFrame,
  baselineHeading: number
): number | null {

  const heading = getHipHeading(frame)

  if (heading === null) {
    return null
  }

  return wrapAngle(heading - baselineHeading)
}

export interface RotationBaseline {
  time: number
  shoulderHeading: number
  hipHeading: number
}

export interface RotationSample {
  time: number
  shoulderRotation: number | null
  hipRotation: number | null
  separation: number | null
  separationChange: number | null
}

export function findRotationBaseline(
  frames: PoseFrame[]
): RotationBaseline | null {

  for (const frame of frames) {

    const shoulder = getShoulderHeading(frame)
    const hip = getHipHeading(frame)

    if (shoulder !== null && hip !== null) {

      return {
        time: frame.time,
        shoulderHeading: shoulder,
        hipHeading: hip
      }
    }
  }

  return null
}

export function getSeparation(
  frame: PoseFrame
): number | null {

  const shoulder = getShoulderHeading(frame)
  const hip = getHipHeading(frame)

  if (shoulder === null || hip === null) {
    return null
  }

  return wrapAngle(shoulder - hip)
}

export function analyzeRotation(
  frames: PoseFrame[]
): RotationSample[] {

  const baseline = findRotationBaseline(frames)

  return frames.map(frame => {

    const separation = getSeparation(frame)

    const validBaseline =
      baseline !== null &&
      frame.time >= baseline.time

    const shoulder = validBaseline
      ? getShoulderRotation(
          frame,
          baseline.shoulderHeading
        )
      : null

    const hip = validBaseline
      ? getHipRotation(
          frame,
          baseline.hipHeading
        )
      : null

    return {
      time: frame.time,
      shoulderRotation: shoulder,
      hipRotation: hip,
      separation,

      separationChange:
        shoulder !== null && hip !== null
          ? wrapAngle(shoulder - hip)
          : null
    }
  })
}
