
import type { PoseFrame } from '../src/types/pose'

import {
  getSpineInclination,
  getLeadArmAngle,
  getTrailArmAngle,
  getLeadArmFlexion,
  getKneeFlexion,
  getLeadKneeFlexion,
  findHeadBaseline,
  getHeadDisplacement,
  analyzePosture
} from '../src/engine/posture'

function check(
  name: string,
  actual: number | null,
  expected: number
) {

  if (
    actual === null ||
    !Number.isFinite(actual) ||
    Math.abs(actual - expected) > 0.00001
  ) {
    throw new Error(
      `FAIL: ${name}. Expected ${expected}, got ${actual}`
    )
  }

  console.log(`PASS: ${name}`)
}

function createFrame(): PoseFrame {

  const points = Array.from(
    { length: 33 },
    () => ({
      x: 0,
      y: 0,
      z: 0,
      visibility: 1
    })
  )

  function point(
    index: number,
    x: number,
    y: number,
    z = 0
  ) {

    points[index] = {
      x, y, z,
      visibility: 1
    }
  }

  point(7, -0.1, -0.7)
  point(8, 0.1, -0.7)

  point(11, -0.2, -0.5)
  point(12, 0.2, -0.5)

  point(13, -0.4, -0.5)
  point(14, 0.4, -0.5)

  point(15, -0.6, -0.5)
  point(16, 0.4, -0.3)

  point(23, -0.15, 0)
  point(24, 0.15, 0)

  point(25, -0.15, 0.4)
  point(26, 0.15, 0.4)

  point(27, -0.15, 0.8)
  point(28, 0.15, 0.8)

  const imagePoints = points.map(p => ({
    ...p,
    x: 0.5 + p.x * 0.5,
    y: 0.5 + p.y * 0.5
  }))

  return {
    time: 0,
    landmarks: imagePoints,
    worldLandmarks: points
  }
}

const frame = createFrame()

check(
  'Vertical torso',
  getSpineInclination(frame),
  0
)

const tilted = createFrame()

tilted.worldLandmarks[11].z = 0.5
tilted.worldLandmarks[12].z = 0.5

check(
  '45 degree torso inclination',
  getSpineInclination(tilted),
  45
)

check(
  'Right-handed lead arm',
  getLeadArmAngle(frame, 'right'),
  180
)

check(
  'Left-handed lead arm',
  getLeadArmAngle(frame, 'left'),
  90
)

check(
  'Right-handed trail arm',
  getTrailArmAngle(frame, 'right'),
  90
)

check(
  'Lead arm flexion',
  getLeadArmFlexion(frame, 'right'),
  0
)

check(
  'Straight left knee',
  getKneeFlexion(frame, 'left'),
  0
)

const bent = createFrame()

bent.worldLandmarks[27] = {
  x: -0.55,
  y: 0.4,
  z: 0,
  visibility: 1
}

check(
  '90 degree knee flexion',
  getKneeFlexion(bent, 'left'),
  90
)

check(
  'Handedness-aware knee selection',
  getLeadKneeFlexion(bent, 'right'),
  90
)

const baseline = findHeadBaseline([frame], 2)

if (!baseline) {
  throw new Error('FAIL: Head baseline')
}

check(
  'Projected torso length',
  baseline.torsoLength,
  0.25
)

const moved = createFrame()

moved.time = 1

moved.landmarks[7].x += 0.05
moved.landmarks[8].x += 0.05

const displacement = getHeadDisplacement(
  moved,
  baseline
)

check(
  'Normalized horizontal displacement',
  displacement?.horizontal ?? null,
  0.4
)

check(
  'Total normalized displacement',
  displacement?.total ?? null,
  0.4
)

const invalid = createFrame()

invalid.worldLandmarks[11].visibility = 0.1

if (
  getSpineInclination(invalid) !== null
) {
  throw new Error('FAIL: Low visibility')
}

console.log('PASS: Low visibility handling')

const results = analyzePosture(
  [frame, tilted],
  'right',
  2
)

check(
  'Spine change from baseline',
  results[1].spineChange,
  45
)

console.log('\nALL 14 POSTURE TESTS PASSED')
