
import { wrapAngle } from '../engine/rotation'

export type SignalValue = number | null

function isValid(
  value: SignalValue | undefined
): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  )
}

export function differentiate(
  times: number[],
  values: SignalValue[],
  angular = false,
  maxGap = Infinity
): SignalValue[] {

  if (times.length !== values.length) {
    throw new Error(
      'Times and values must have equal lengths.'
    )
  }

  function difference(a: number, b: number) {
    return angular
      ? wrapAngle(b - a)
      : b - a
  }

  return values.map((current, i) => {

    if (!isValid(current)) {
      return null
    }

    const previous = values[i - 1]
    const next = values[i + 1]

    const dtPrevious = times[i] - times[i - 1]
    const dtNext = times[i + 1] - times[i]

    const beforeValid =
      isValid(previous) &&
      dtPrevious > 0 &&
      dtPrevious <= maxGap

    const afterValid =
      isValid(next) &&
      dtNext > 0 &&
      dtNext <= maxGap

    // Central difference
    if (beforeValid && afterValid) {

      const change =
        difference(previous, current) +
        difference(current, next)

      return change / (dtPrevious + dtNext)
    }

    // Forward difference
    if (afterValid) {
      return difference(current, next) / dtNext
    }

    // Backward difference
    if (beforeValid) {
      return difference(previous, current) / dtPrevious
    }

    return null
  })
}

export function smoothSeries(
  values: SignalValue[],
  radius = 1,
  angular = false
): SignalValue[] {

  const windowRadius = Math.max(
    0,
    Math.floor(radius)
  )

  return values.map((current, i) => {

    if (!isValid(current)) {
      return null
    }

    const samples: number[] = [current]

    // Collect previous valid samples.
    for (let offset = 1;
      offset <= windowRadius;
      offset++
    ) {

      const value = values[i - offset]

      if (!isValid(value)) {
        break
      }

      samples.push(value)
    }

    // Collect following valid samples.
    for (let offset = 1;
      offset <= windowRadius;
      offset++
    ) {

      const value = values[i + offset]

      if (!isValid(value)) {
        break
      }

      samples.push(value)
    }

    if (angular) {

      const averageChange = samples.reduce(
        (sum, value) =>
          sum + wrapAngle(value - current),
        0
      ) / samples.length

      return wrapAngle(current + averageChange)
    }

    return samples.reduce(
      (sum, value) => sum + value,
      0
    ) / samples.length
  })
}
