
import type {
  PoseFrame,
  BodyLandmark
} from '../types/pose'

import {
  getLandmark,
  getJointAngle,
  LANDMARKS,
  MIN_VISIBILITY
} from './biomechanics'

import {
  midpoint,
  subtract,
  angleBetween
} from '../utils/vector'

export function getSpineInclination(
  frame: PoseFrame
): number | null {

  const ls = getLandmark(
    frame, LANDMARKS.LEFT_SHOULDER
  )

  const rs = getLandmark(
    frame, LANDMARKS.RIGHT_SHOULDER
  )

  const lh = getLandmark(
    frame, LANDMARKS.LEFT_HIP
  )

  const rh = getLandmark(
    frame, LANDMARKS.RIGHT_HIP
  )

  if (!ls || !rs || !lh || !rh) {
    return null
  }

  const shoulders = midpoint(ls, rs)
  const hips = midpoint(lh, rh)

  const torso = subtract(shoulders, hips)

  const upward = {
    x: 0,
    y: -1,
    z: 0
  }

  return angleBetween(torso, upward)
}

export interface HeadBaseline {
  time: number
  x: number
  y: number
  torsoLength: number
  aspectRatio: number
}

export function getImageLandmark(
  frame: PoseFrame,
  index: number
): BodyLandmark | null {

  const point = frame.landmarks[index]

  if (
    !point ||
    !Number.isFinite(point.visibility) ||
    point.visibility < MIN_VISIBILITY ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    return null
  }

  return point
}

export function getHeadPosition(
  frame: PoseFrame
) {
  const left = getImageLandmark(
    frame, LANDMARKS.LEFT_EAR
  )

  const right = getImageLandmark(
    frame, LANDMARKS.RIGHT_EAR
  )

  if (!left || !right) {
    return null
  }

  return midpoint(left, right)
}

export function findHeadBaseline(
  frames: PoseFrame[],
  aspectRatio: number
): HeadBaseline | null {

  if (
    !Number.isFinite(aspectRatio) ||
    aspectRatio <= 0
  ) {
    return null
  }

  for (const frame of frames) {

    const head = getHeadPosition(frame)

    const ls = getImageLandmark(
      frame, LANDMARKS.LEFT_SHOULDER
    )

    const rs = getImageLandmark(
      frame, LANDMARKS.RIGHT_SHOULDER
    )

    const lh = getImageLandmark(
      frame, LANDMARKS.LEFT_HIP
    )

    const rh = getImageLandmark(
      frame, LANDMARKS.RIGHT_HIP
    )

    if (!head || !ls || !rs || !lh || !rh) {
      continue
    }

    const shoulders = midpoint(ls, rs)
    const hips = midpoint(lh, rh)

    const torsoLength = Math.hypot(
      (shoulders.x - hips.x) * aspectRatio,
      shoulders.y - hips.y
    )

    if (torsoLength < 1e-6) {
      continue
    }

    return {
      time: frame.time,
      x: head.x,
      y: head.y,
      torsoLength,
      aspectRatio
    }
  }

  return null
}

export interface HeadDisplacement {
  horizontal: number
  vertical: number
  total: number
}

export function getHeadDisplacement(
  frame: PoseFrame,
  baseline: HeadBaseline
): HeadDisplacement | null {

  if (frame.time < baseline.time) {
    return null
  }

  const head = getHeadPosition(frame)

  if (!head) {
    return null
  }

  const horizontal =
    (head.x - baseline.x) *
    baseline.aspectRatio /
    baseline.torsoLength

  const vertical =
    (baseline.y - head.y) /
    baseline.torsoLength

  return {
    horizontal,
    vertical,
    total: Math.hypot(horizontal, vertical)
  }
}

export type Handedness = 'right' | 'left'

export function getLeadArmAngle(
  frame: PoseFrame,
  handedness: Handedness
): number | null {

  if (handedness === 'right') {

    return getJointAngle(
      frame,
      LANDMARKS.LEFT_SHOULDER,
      LANDMARKS.LEFT_ELBOW,
      LANDMARKS.LEFT_WRIST
    )
  }

  return getJointAngle(
    frame,
    LANDMARKS.RIGHT_SHOULDER,
    LANDMARKS.RIGHT_ELBOW,
    LANDMARKS.RIGHT_WRIST
  )
}

export function getTrailArmAngle(
  frame: PoseFrame,
  handedness: Handedness
): number | null {

  if (handedness === 'right') {

    return getJointAngle(
      frame,
      LANDMARKS.RIGHT_SHOULDER,
      LANDMARKS.RIGHT_ELBOW,
      LANDMARKS.RIGHT_WRIST
    )
  }

  return getJointAngle(
    frame,
    LANDMARKS.LEFT_SHOULDER,
    LANDMARKS.LEFT_ELBOW,
    LANDMARKS.LEFT_WRIST
  )
}

export function getLeadArmFlexion(
  frame: PoseFrame,
  handedness: Handedness
): number | null {

  const angle = getLeadArmAngle(
    frame, handedness
  )

  return angle === null
    ? null
    : 180 - angle
}

export function getKneeFlexion(
  frame: PoseFrame,
  side: 'left' | 'right'
): number | null {

  const angle = side === 'left'

    ? getJointAngle(
        frame,
        LANDMARKS.LEFT_HIP,
        LANDMARKS.LEFT_KNEE,
        LANDMARKS.LEFT_ANKLE
      )

    : getJointAngle(
        frame,
        LANDMARKS.RIGHT_HIP,
        LANDMARKS.RIGHT_KNEE,
        LANDMARKS.RIGHT_ANKLE
      )

  return angle === null
    ? null
    : 180 - angle
}

export function getLeadKneeFlexion(
  frame: PoseFrame,
  handedness: Handedness
): number | null {

  return getKneeFlexion(
    frame,
    handedness === 'right' ? 'left' : 'right'
  )
}

export function getTrailKneeFlexion(
  frame: PoseFrame,
  handedness: Handedness
): number | null {

  return getKneeFlexion(
    frame,
    handedness === 'right' ? 'right' : 'left'
  )
}

export interface PostureSample {
  time: number
  spineInclination: number | null
  spineChange: number | null
  headHorizontal: number | null
  headVertical: number | null
  headDisplacement: number | null
  leadArmAngle: number | null
  trailArmAngle: number | null
  leadArmFlexion: number | null
  leadKneeFlexion: number | null
  trailKneeFlexion: number | null
}

export function analyzePosture(
  frames: PoseFrame[],
  handedness: Handedness,
  aspectRatio: number
): PostureSample[] {

  const headBaseline = findHeadBaseline(
    frames,
    aspectRatio
  )

  let spineBaseline: number | null = null

  return frames.map(frame => {

    const spine = getSpineInclination(frame)

    if (
      spineBaseline === null &&
      spine !== null
    ) {
      spineBaseline = spine
    }

    const head = headBaseline
      ? getHeadDisplacement(frame, headBaseline)
      : null

    return {
      time: frame.time,

      spineInclination: spine,

      spineChange:
        spine !== null &&
        spineBaseline !== null
          ? spine - spineBaseline
          : null,

      headHorizontal: head?.horizontal ?? null,
      headVertical: head?.vertical ?? null,
      headDisplacement: head?.total ?? null,

      leadArmAngle:
        getLeadArmAngle(frame, handedness),

      trailArmAngle:
        getTrailArmAngle(frame, handedness),

      leadArmFlexion:
        getLeadArmFlexion(frame, handedness),

      leadKneeFlexion:
        getLeadKneeFlexion(frame, handedness),

      trailKneeFlexion:
        getTrailKneeFlexion(frame, handedness)
    }
  })
}
