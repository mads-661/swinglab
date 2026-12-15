
import type { RotationSample } from './rotation'
import type { PostureSample } from './posture'

import {
  smoothSeries,
  differentiate
} from '../utils/signal'

export interface MotionSample {
  time: number

  shoulderRotation: number | null
  hipRotation: number | null
  separationChange: number | null

  shoulderVelocity: number | null
  hipVelocity: number | null
  separationVelocity: number | null

  spineInclination: number | null
  spineVelocity: number | null

  leadArmAngle: number | null
  leadArmVelocity: number | null

  headDisplacement: number | null
  headHorizontalVelocity: number | null
  headVerticalVelocity: number | null
}

export function analyzeMotion(
  rotation: RotationSample[],
  posture: PostureSample[]
): MotionSample[] {

  if (
    rotation.length !== posture.length ||
    rotation.some(
      (frame, i) =>
        frame.time !== posture[i]?.time
    )
  ) {
    throw new Error(
      'Rotation and posture data must be synchronized.'
    )
  }

  const times = rotation.map(frame => frame.time)

  const shoulder = smoothSeries(
    rotation.map(f => f.shoulderRotation),
    1,
    true
  )

  const hip = smoothSeries(
    rotation.map(f => f.hipRotation),
    1,
    true
  )

  const separation = smoothSeries(
    rotation.map(f => f.separationChange),
    1,
    true
  )

  const spine = smoothSeries(
    posture.map(f => f.spineInclination)
  )

  const arm = smoothSeries(
    posture.map(f => f.leadArmAngle)
  )

  const head = smoothSeries(
    posture.map(f => f.headDisplacement)
  )

  const headX = smoothSeries(
    posture.map(f => f.headHorizontal)
  )

  const headY = smoothSeries(
    posture.map(f => f.headVertical)
  )

  // Maximum permitted interval between samples.
  const MAX_GAP = 0.075

  const shoulderVelocity = differentiate(
    times, shoulder, true, MAX_GAP
  )

  const hipVelocity = differentiate(
    times, hip, true, MAX_GAP
  )

  const separationVelocity = differentiate(
    times, separation, true, MAX_GAP
  )

  const spineVelocity = differentiate(
    times, spine, false, MAX_GAP
  )

  const armVelocity = differentiate(
    times, arm, false, MAX_GAP
  )

  const headXVelocity = differentiate(
    times, headX, false, MAX_GAP
  )

  const headYVelocity = differentiate(
    times, headY, false, MAX_GAP
  )

  return times.map((time, i) => ({

    time,

    shoulderRotation: shoulder[i],
    hipRotation: hip[i],
    separationChange: separation[i],

    shoulderVelocity: shoulderVelocity[i],
    hipVelocity: hipVelocity[i],
    separationVelocity: separationVelocity[i],

    spineInclination: spine[i],
    spineVelocity: spineVelocity[i],

    leadArmAngle: arm[i],
    leadArmVelocity: armVelocity[i],

    headDisplacement: head[i],

    headHorizontalVelocity:
      headXVelocity[i],

    headVerticalVelocity:
      headYVelocity[i]
  }))
}

