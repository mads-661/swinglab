
import {
  dot,
  magnitude,
  distance,
  angleBetween,
  subtract
} from '../src/utils/vector'

function check(
  name: string,
  actual: number | null,
  expected: number
) {
  const passed =
    actual !== null &&
    Math.abs(actual - expected) < 0.00001

  if (!passed) {
    throw new Error(
      `FAIL: ${name}. Expected ${expected}, got ${actual}`
    )
  }

  console.log(`PASS: ${name}`)
}

const x = { x: 1, y: 0, z: 0 }
const y = { x: 0, y: 1, z: 0 }
const negativeX = { x: -1, y: 0, z: 0 }
const origin = { x: 0, y: 0, z: 0 }

check('Perpendicular dot product', dot(x, y), 0)

check('Vector magnitude', magnitude({
  x: 3,
  y: 4,
  z: 0
}), 5)

check('Euclidean distance', distance(
  origin,
  { x: 3, y: 4, z: 12 }
), 13)

check('Perpendicular angle', angleBetween(x, y), 90)

check('Parallel angle', angleBetween(x, x), 0)

check('Opposite angle', angleBetween(x, negativeX), 180)

check('Diagonal angle', angleBetween(
  x,
  { x: 1, y: 1, z: 0 }
), 45)

const difference = subtract(
  { x: 5, y: 3, z: 2 },
  { x: 2, y: 1, z: 1 }
)

check('Vector subtraction x', difference.x, 3)
check('Vector subtraction y', difference.y, 2)
check('Vector subtraction z', difference.z, 1)

if (angleBetween(origin, x) !== null) {
  throw new Error('FAIL: Zero vector handling')
}

console.log('PASS: Zero vector handling')

console.log('\nALL 11 MATHEMATICAL TESTS PASSED')
