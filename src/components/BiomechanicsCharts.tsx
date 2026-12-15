
import { useState } from 'react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts'

import type { SwingReport } from '../engine/report'

interface Props {
  report: SwingReport
  onSeek: (time: number) => void
}

const groups = {
  rotation: {
    title: 'Rotational mechanics',
    unit: '°',
    lines: [
      ['shoulderRotation', 'Shoulders', '#c8f55a'],
      ['hipRotation', 'Hips', '#6495dc'],
      ['separationChange', 'Separation', '#f3bd64']
    ]
  },

  velocity: {
    title: 'Rotational speed',
    unit: '°/s',
    lines: [
      ['shoulderSpeed', 'Shoulder speed', '#c8f55a'],
      ['hipSpeed', 'Hip speed', '#6495dc']
    ]
  },

  posture: {
    title: 'Postural mechanics',
    unit: '°',
    lines: [
      ['spineInclination', 'Torso inclination', '#c8f55a'],
      ['leadKneeFlexion', 'Lead knee', '#6495dc'],
      ['trailKneeFlexion', 'Trail knee', '#f3bd64'],
      ['leadArmAngle', 'Lead arm', '#b99cf5']
    ]
  },

  head: {
    title: 'Head displacement',
    unit: '%',
    lines: [
      ['headDisplacement', 'Head movement', '#c8f55a']
    ]
  }
}

type Group = keyof typeof groups

export default function BiomechanicsCharts({
  report,
  onSeek
}: Props) {

  const [group, setGroup] =
    useState<Group>('rotation')

  const [selectedIndex, setSelectedIndex] =
    useState(0)

  const data = report.chartData
  const config = groups[group]

  if (!data.length) return null

  const index = Math.min(
    selectedIndex,
    data.length - 1
  )

  const selectedTime = data[index].time

  function selectFrame(nextIndex: number) {

    const safeIndex = Math.max(
      0,
      Math.min(data.length - 1, nextIndex)
    )

    setSelectedIndex(safeIndex)
    onSeek(data[safeIndex].time)
  }

  function selectTime(time: number) {

    if (!Number.isFinite(time)) return

    let nearest = 0

    for (let i = 1; i < data.length; i++) {
      if (
        Math.abs(data[i].time - time) <
        Math.abs(data[nearest].time - time)
      ) {
        nearest = i
      }
    }

    selectFrame(nearest)
  }

  return (
    <section className="panel charts-panel">

      <div className="section-heading">
        <h2>Swing dynamics</h2>
        <span>Estimated biomechanics</span>
      </div>

      <div className="chart-tabs">
        {(Object.keys(groups) as Group[]).map(key => (
          <button
            key={key}
            className={group === key ? 'selected' : ''}
            onClick={() => setGroup(key)}
          >
            {key === 'head'
              ? 'Head movement'
              : key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      <div className="chart-heading">
        <h3>{config.title}</h3>
        <small>{config.unit}</small>
      </div>

      <div className="chart-container">

        <ResponsiveContainer width="100%" height={300}>

          <LineChart
            data={data}
            onClick={state => {
              const label = state?.activeLabel

              if (
                label !== undefined &&
                label !== null
              ) {
                selectTime(Number(label))
              }
            }}
          >

            <CartesianGrid
              stroke="#303630"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="time"
              type="number"
              domain={['dataMin', 'dataMax']}
              stroke="#929b92"
              tick={{ fontSize: 11 }}
              tickFormatter={v =>
                `${Number(v).toFixed(1)}s`
              }
            />

            <YAxis
              stroke="#929b92"
              tick={{ fontSize: 11 }}
              width={52}
            />

            <Tooltip
              contentStyle={{
                background: '#191c19',
                border: '1px solid #394039',
                borderRadius: 8
              }}
              labelStyle={{ color: '#f4f5f2' }}
              labelFormatter={v =>
                `${Number(v).toFixed(3)}s`
              }
            />

            <Legend />

            <ReferenceLine
              x={selectedTime}
              stroke="#f3bd64"
              strokeDasharray="4 4"
            />

            {config.lines.map(([key, name, color]) => (
              <Line
                key={key}
                dataKey={key}
                name={name}
                stroke={color}
                strokeWidth={2}
                type="linear"
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}

          </LineChart>

        </ResponsiveContainer>

      </div>

      <div className="chart-navigation">

        <div>
          <small>SELECTED FRAME</small>
          <strong>{selectedTime.toFixed(3)}s</strong>
        </div>

        <input
          type="range"
          aria-label="Select analysis frame"
          min={0}
          max={data.length - 1}
          step={1}
          value={index}
          onChange={event =>
            selectFrame(Number(event.target.value))
          }
        />

        <small>
          Frame {index + 1} / {data.length}
        </small>

      </div>

      <div className="chart-readings">

        {config.lines.map(([key, name, color]) => {

          const value =
            data[index][key as keyof typeof data[number]]

          return (
            <div className="chart-reading" key={key}>

              <small style={{ color }}>
                {name}
              </small>

              <strong>
                {typeof value === 'number'
                  ? `${value.toFixed(1)}${config.unit}`
                  : '—'}
              </strong>

            </div>
          )
        })}

      </div>

      <p>
        Select a point on the graph or move the
        slider to inspect that moment in your swing.
      </p>

    </section>
  )
}
