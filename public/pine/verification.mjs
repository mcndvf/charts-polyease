import { calculateIndicator } from '../indicators.mjs'

export const fixtureScript = `//@version=6
indicator("PolyEase fixture")
plot(ta.sma(close, 3), "SMA")
plot(ta.rsi(close, 3), "RSI")`

export function verifyFixture(dataset, plots) {
  const tolerance = 1e-8
  const { rows } = JSON.parse(dataset)
  return ['SMA', 'RSI'].map(name => {
    const points = plots.find(plot => plot.title === name)?.points
    const expected = calculateIndicator(rows, name, [3], 60_000)
    let maxError = 0
    let mismatches = 0

    expected.forEach(({ p0 }, index) => {
      const point = points?.[index]
      if (point?.timestamp !== rows[index].timestamp) {
        mismatches++
        return
      }
      if (p0 === undefined ? point.value !== null : !Number.isFinite(point.value)) {
        mismatches++
        return
      }
      if (p0 !== undefined) {
        const delta = Math.abs(point.value - p0)
        maxError = Math.max(maxError, delta)
        if (delta > tolerance) mismatches++
      }
    })
    mismatches += Math.max(0, (points?.length ?? 0) - expected.length)
    return { name, passed: mismatches === 0, bars: expected.length, mismatches, maxError, tolerance }
  })
}
