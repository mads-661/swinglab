
import type { PoseFrame } from '../types/pose'

interface PoseOverlayProps {
  frame: PoseFrame
  width: number
  height: number
}

const CONNECTIONS = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],

  [15, 17],
  [15, 19],
  [15, 21],

  [16, 18],
  [16, 20],
  [16, 22],

  [11, 23],
  [12, 24],
  [23, 24],

  [23, 25],
  [25, 27],
  [27, 29],
  [29, 31],
  [27, 31],

  [24, 26],
  [26, 28],
  [28, 30],
  [30, 32],
  [28, 32]
]

export default function PoseOverlay({
  frame,
  width,
  height
}: PoseOverlayProps) {

  const points = frame.landmarks

  if (!points.length || !width || !height) {
    return null
  }

  const scale = Math.min(width, height)

  return (
    <svg
      className="pose-overlay"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {CONNECTIONS.map(([a, b]) => {
        const start = points[a]
        const end = points[b]

        if (
          !start ||
          !end ||
          start.visibility < 0.5 ||
          end.visibility < 0.5
        ) {
          return null
        }

        return (
          <line
            key={`${a}-${b}`}
            x1={start.x * width}
            y1={start.y * height}
            x2={end.x * width}
            y2={end.y * height}
            stroke="#c8f55a"
            strokeWidth={scale * 0.004}
            strokeLinecap="round"
          />
        )
      })}

      {points.map((point, index) => {
        if (point.visibility < 0.5) return null

        return (
          <circle
            key={index}
            cx={point.x * width}
            cy={point.y * height}
            r={scale * 0.006}
            fill="#e5ffac"
            stroke="#101210"
            strokeWidth={scale * 0.0015}
          />
        )
      })}
    </svg>
  )
}
