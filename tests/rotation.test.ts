
import type { PoseFrame } from '../src/types/pose'

import {
  wrapAngle,
  getShoulderHeading,
  getHipHeading,
  getSeparation,
  analyzeRotation
} from '../src/engine/rotation'

function check(
  name: string,
  actual: number | null,
  expected: number
) {
  if (
    actual === null ||
    Math.abs(actual - expected) > 0.00001
  ) {
    throw new Error(
      `FAIL: ${name}. Expected ${expected}, got ${actual}`
    )
  }

  console.log(`PASS: ${name}`)
}

function createFrame(
  time: number,
  shoulderAngle: number,
  hipAngle: number
): PoseFrame {

  const landmarks = Array.from(
    { length: 33 },
    () => ({
      x: 0,
      y: 0,
      z: 0,
      visibility: 1
    })
  )

  const s = shoulderAngle * Math.PI / 180
  const h = hipAngle * Math.PI / 180

  landmarks[11] = {
    x: -0.2 * Math.cos(s),
    y: -0.5,
    z: -0.2 * Math.sin(s),
    visibility: 1
  }

  landmarks[12] = {
    x: 0.2 * Math.cos(s),
    y: -0.5,
    z: 0.2 * Math.sin(s),
    visibility: 1
  }

  landmarks[23] = {
    x: -0.15 * Math.cos(h),
    y: 0,
    z: -0.15 * Math.sin(h),
    visibility: 1
  }

  landmarks[24] = {
    x: 0.15 * Math.cos(h),
    y: 0,
    z: 0.15 * Math.sin(h),
    visibility: 1
  }

  return {
    time,
    landmarks: landmarks.map(p => ({ ...p })),
    worldLandmarks: landmarks
  }
}

const address = createFrame(0, 0, 0)
const backswing = createFrame(1, 90, 45)

check('Positive angle wrapping', wrapAngle(190), -170)

check('Negative angle wrapping', wrapAngle(-190), 170)

check('Boundary crossing', wrapAngle(-170 - 170), 20)

check('Address shoulder heading',
  getShoulderHeading(address), 0)

check('Shoulder heading',
  getShoulderHeading(backswing), 90)

check('Hip heading',
  getHipHeading(backswing), 45)

check('Hip shoulder separation',
  getSeparation(backswing), 45)

const results = analyzeRotation([
  address,
  backswing
])

check('Baseline shoulder rotation',
  results[0].shoulderRotation, 0)

check('Backswing shoulder rotation',
  results[1].shoulderRotation, 90)

check('Backswing hip rotation',
  results[1].hipRotation, 45)

check('Backswing separation change',
  results[1].separationChange, 45)

const invalid = createFrame(2, 90, 45)

invalid.worldLandmarks[11].visibility = 0.1

if (getShoulderHeading(invalid) !== null) {
  throw new Error('FAIL: Low visibility handling')
}

console.log('PASS: Low visibility handling')

const shiftedResults = analyzeRotation([
  createFrame(0, 20, 10),
  createFrame(1, 100, 50)
])

check('Nonzero baseline separation change',
  shiftedResults[1].separationChange, 40)

console.log('\nALL 13 ROTATIONAL TESTS PASSED')
