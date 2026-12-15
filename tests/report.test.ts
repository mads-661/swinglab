
import type { PoseFrame, PoseAnalysis } from '../src/types/pose'

import {
  buildReport,
  maximum,
  minimum,
  maximumAbsolute
} from '../src/engine/report'

let passed = 0

function check(
  name: string,
  actual: unknown,
  expected: unknown
) {
  if (actual !== expected) {
    throw new Error(
      `FAIL: ${name}. Expected ${expected}, got ${actual}`
    )
  }

  passed++
  console.log(`PASS: ${name}`)
}

function createFrame(
  time: number,
  shoulderAngle: number,
  hipAngle: number,
  headShift: number
): PoseFrame {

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

  const s = shoulderAngle * Math.PI / 180
  const h = hipAngle * Math.PI / 180

  point(11, -0.2 * Math.cos(s), -0.5,
    -0.2 * Math.sin(s))

  point(12, 0.2 * Math.cos(s), -0.5,
    0.2 * Math.sin(s))

  point(23, -0.15 * Math.cos(h), 0,
    -0.15 * Math.sin(h))

  point(24, 0.15 * Math.cos(h), 0,
    0.15 * Math.sin(h))

  point(7, -0.1, -0.7)
  point(8, 0.1, -0.7)

  point(13, points[11].x - 0.2, -0.5,
    points[11].z)

  point(15, points[11].x - 0.4, -0.5,
    points[11].z)

  point(14, points[12].x + 0.2, -0.5,
    points[12].z)

  point(16, points[12].x + 0.2, -0.3,
    points[12].z)

  point(25, points[23].x, 0.4, points[23].z)
  point(27, points[23].x, 0.8, points[23].z)

  point(26, points[24].x, 0.4, points[24].z)
  point(28, points[24].x, 0.8, points[24].z)

  const imagePoints = points.map(p => ({
    ...p,
    x: 0.5 + p.x * 0.5,
    y: 0.5 + p.y * 0.5
  }))

  imagePoints[7].x += headShift
  imagePoints[8].x += headShift

  return {
    time,
    landmarks: imagePoints,
    worldLandmarks: points
  }
}

// Synthetic swing with known measurements

const analysis: PoseAnalysis = {
  frames: [
    createFrame(0, 0, 0, 0),
    createFrame(0.05, 30, 15, 0.01),
    createFrame(0.10, 60, 30, 0.02)
  ],
  sampleRate: 20,
  detectionRate: 1,
  duration: 0.15
}

const report = buildReport(
  analysis,
  'right',
  2
)

check(
  'Maximum shoulder rotation',
  report.values['Shoulder rotation'],
  '60°'
)

check(
  'Maximum hip rotation',
  report.values['Hip rotation'],
  '30°'
)

check(
  'Hip shoulder separation',
  report.values['Hip–shoulder separation'],
  '30°'
)

check(
  'Initial spine inclination',
  report.values['Spine angle'],
  '0°'
)

check(
  'Normalized head displacement',
  report.values['Head displacement'],
  '16%'
)

check(
  'Lead arm angle',
  report.values['Lead arm angle'],
  '180°'
)

check(
  'Lead knee flexion',
  report.values['Lead knee flexion'],
  '0°'
)

check(
  'Peak shoulder speed',
  report.values['Peak shoulder speed'],
  '300°/s'
)

check(
  'Peak hip speed',
  report.values['Peak hip speed'],
  '150°/s'
)

check(
  'Correct chart length',
  report.chartData.length,
  3
)

check(
  'Correct chart timestamp',
  report.chartData[2].time,
  0.10
)

check(
  'Tempo remains unavailable',
  report.values['Swing tempo'],
  '—'
)

// Handedness validation

const leftReport = buildReport(
  analysis,
  'left',
  2
)

check(
  'Left-handed lead arm selection',
  leftReport.values['Lead arm angle'],
  '90°'
)

// Missing measurements

check(
  'Maximum ignores missing data',
  maximum([null, 10, 20]),
  20
)

check(
  'Minimum ignores missing data',
  minimum([null, 10, 20]),
  10
)

check(
  'Absolute maximum',
  maximumAbsolute([-90, 45, null]),
  90
)

check(
  'All missing data',
  maximum([null, null]),
  null
)

const emptyReport = buildReport(
  {
    frames: [],
    sampleRate: 20,
    detectionRate: 0,
    duration: 0
  },
  'right',
  2
)

check(
  'Empty analysis handled safely',
  emptyReport.values['Shoulder rotation'],
  '—'
)

check(
  'Empty chart handled safely',
  emptyReport.chartData.length,
  0
)

console.log(
  `\nALL ${passed} INTEGRATION TESTS PASSED`
)
