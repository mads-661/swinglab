
import {
  differentiate,
  smoothSeries
} from '../src/utils/signal'

function check(
  name: string,
  actual: number | null,
  expected: number | null
) {

  const passed = expected === null
    ? actual === null
    : actual !== null &&
      Number.isFinite(actual) &&
      Math.abs(actual - expected) < 0.00001

  if (!passed) {
    throw new Error(
      `FAIL: ${name}. Expected ${expected}, got ${actual}`
    )
  }

  console.log(`PASS: ${name}`)
}

// DIFFERENTIATION

const linear = differentiate(
  [0, 0.1, 0.2],
  [0, 10, 20]
)

check('Forward difference', linear[0], 100)
check('Central difference', linear[1], 100)
check('Backward difference', linear[2], 100)

const stationary = differentiate(
  [0, 0.1, 0.2],
  [30, 30, 30]
)

check(
  'Stationary angular position',
  stationary[1],
  0
)

const wrapped = differentiate(
  [0, 0.1, 0.2],
  [170, -170, -150],
  true
)

check(
  'Positive angular boundary crossing',
  wrapped[1],
  200
)

const negative = differentiate(
  [0, 0.1, 0.2],
  [-170, 170, 150],
  true
)

check(
  'Negative angular boundary crossing',
  negative[1],
  -200
)

const missing = differentiate(
  [0, 0.1, 0.2],
  [10, null, 30]
)

check(
  'Missing central measurement',
  missing[1],
  null
)

check(
  'No differentiation across missing data',
  missing[0],
  null
)

const gap = differentiate(
  [0, 1],
  [0, 90],
  true,
  0.075
)

check(
  'Excessive timestamp gap',
  gap[0],
  null
)

// SIGNAL SMOOTHING

const spike = smoothSeries(
  [0, 0, 90, 0, 0]
)

check(
  'Moving average reduces isolated spike',
  spike[2],
  30
)

const constant = smoothSeries(
  [40, 40, 40]
)

check(
  'Constant signal remains unchanged',
  constant[1],
  40
)

const missingSmooth = smoothSeries(
  [0, 10, null, 90, 100]
)

check(
  'Missing measurement remains missing',
  missingSmooth[2],
  null
)

check(
  'Smoothing does not cross missing data',
  missingSmooth[1],
  5
)

const circular = smoothSeries(
  [170, 180, -170],
  1,
  true
)

check(
  'Circular moving average',
  circular[1],
  -180
)

const unsmoothed = smoothSeries(
  [10, 20, 30],
  0
)

check(
  'Zero-radius smoothing',
  unsmoothed[1],
  20
)

console.log(
  '\nALL 15 SIGNAL PROCESSING TESTS PASSED'
)

