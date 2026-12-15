
import type { PoseAnalysis } from '../types/pose'

import { analyzeRotation } from './rotation'

import {
  analyzePosture
} from './posture'

import type { Handedness } from './posture'

import { analyzeMotion } from './motion'

function validNumbers(
  values: (number | null)[]
): number[] {

  return values.filter(
    (value): value is number =>
      value !== null &&
      Number.isFinite(value)
  )
}

export function maximum(
  values: (number | null)[]
): number | null {

  const valid = validNumbers(values)

  return valid.length
    ? Math.max(...valid)
    : null
}

export function minimum(
  values: (number | null)[]
): number | null {

  const valid = validNumbers(values)

  return valid.length
    ? Math.min(...valid)
    : null
}

export function maximumAbsolute(
  values: (number | null)[]
): number | null {

  const valid = validNumbers(values)

  return valid.length
    ? Math.max(...valid.map(Math.abs))
    : null
}

function firstValid(
  values: (number | null)[]
): number | null {

  return validNumbers(values)[0] ?? null
}

function format(
  value: number | null,
  suffix = '',
  decimals = 0
): string {

  if (
    value === null ||
    !Number.isFinite(value)
  ) {
    return '—'
  }

  return `${value.toFixed(decimals)}${suffix}`
}

export function buildReport(
  analysis: PoseAnalysis,
  handedness: Handedness,
  aspectRatio: number
) {

  const rotation = analyzeRotation(
    analysis.frames
  )

  const posture = analyzePosture(
    analysis.frames,
    handedness,
    aspectRatio
  )

  const motion = analyzeMotion(
    rotation,
    posture
  )

  const headMaximum = maximum(
    posture.map(f => f.headDisplacement)
  )

  const values: Record<string, string> = {

    'Swing tempo': '—',

    'Shoulder rotation': format(
      maximumAbsolute(
        rotation.map(f => f.shoulderRotation)
      ),
      '°'
    ),

    'Hip rotation': format(
      maximumAbsolute(
        rotation.map(f => f.hipRotation)
      ),
      '°'
    ),

    'Hip–shoulder separation': format(
      maximumAbsolute(
        rotation.map(f => f.separationChange)
      ),
      '°'
    ),

    'Spine angle': format(
      firstValid(
        posture.map(f => f.spineInclination)
      ),
      '°'
    ),

    'Head displacement': format(
      headMaximum === null
        ? null
        : headMaximum * 100,
      '%'
    ),

    'Lead arm angle': format(
      minimum(
        posture.map(f => f.leadArmAngle)
      ),
      '°'
    ),

    'Lead knee flexion': format(
      maximum(
        posture.map(f => f.leadKneeFlexion)
      ),
      '°'
    ),

    'Trail knee flexion': format(
      maximum(
        posture.map(f => f.trailKneeFlexion)
      ),
      '°'
    ),

    'Peak hip speed': format(
      maximumAbsolute(
        motion.map(f => f.hipVelocity)
      ),
      '°/s'
    ),

    'Peak shoulder speed': format(
      maximumAbsolute(
        motion.map(f => f.shoulderVelocity)
      ),
      '°/s'
    )
  }

  const chartData = motion.map((frame, i) => ({

    time: frame.time,

    shoulderRotation:
      rotation[i].shoulderRotation,

    hipRotation:
      rotation[i].hipRotation,

    separationChange:
      rotation[i].separationChange,

    shoulderSpeed:
      frame.shoulderVelocity === null
        ? null
        : Math.abs(frame.shoulderVelocity),

    hipSpeed:
      frame.hipVelocity === null
        ? null
        : Math.abs(frame.hipVelocity),

    spineInclination:
      posture[i].spineInclination,

    leadArmAngle:
      posture[i].leadArmAngle,

    leadKneeFlexion:
      posture[i].leadKneeFlexion,

    trailKneeFlexion:
      posture[i].trailKneeFlexion,

    headDisplacement:
      posture[i].headDisplacement === null
        ? null
        : posture[i].headDisplacement! * 100

  }))

  return {
    values,
    chartData,
    rotation,
    posture,
    motion
  }
}

export type SwingReport =
  ReturnType<typeof buildReport>
