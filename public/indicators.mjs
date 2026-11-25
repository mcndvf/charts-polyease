export const INDICATOR_VERSION = '1.0.0'

const definition = (kind, title, params, max, min = 1) =>
  Object.freeze({ kind, title, params: Object.freeze(params), min, max })

const sma = definition('sma', 'SMA', [20, 50], 8)
export const indicatorDefinitions = Object.freeze({
  MA: sma,
  SMA: sma,
  EMA: definition('ema', 'EMA', [20, 50], 8),
  RSI: definition('rsi', 'RSI', [14], 8),
  MACD: definition('macd', 'MACD', [12, 26, 9], 3, 3),
  ATR: definition('atr', 'ATR', [14], 8),
  VOL: definition('volume', 'Volume', [5, 10, 20], 8, 0),
})

const amount = value => Number.isInteger(value) && value >= 1 && value <= 10_000
const configFor = name => Object.hasOwn(indicatorDefinitions, name) ? indicatorDefinitions[name] : undefined

export function indicatorParams(name, params) {
  const config = configFor(name)
  if (!config) throw new Error(`未知共享指标 ${name}`)
  const values = params ?? config.params
  if (!Array.isArray(values) || values.length < config.min || values.length > config.max ||
      !values.every(amount) || (config.kind === 'macd' && values[0] >= values[1])) {
    throw new Error(`${config.title} 参数无效`)
  }
  return values
}

function average(values, period, alpha) {
  let running = 0
  let count = 0
  let previous
  return values.map((value, index) => {
    if (value === undefined) {
      running = 0
      count = 0
      previous = undefined
      return undefined
    }
    if (count < period) {
      running += value
      count++
      if (count < period) return undefined
      previous = running / period
    } else if (alpha === undefined) {
      running += value - values[index - period]
      previous = running / period
    } else {
      previous += alpha * (value - previous)
    }
    return previous
  })
}

function rsiValues(closes, period) {
  const moves = closes.map((close, i) => i ? close - closes[i - 1] : undefined)
  const gains = average(moves.map(move => move === undefined ? undefined : Math.max(0, move)), period, 1 / period)
  const losses = average(moves.map(move => move === undefined ? undefined : Math.max(0, -move)), period, 1 / period)
  return gains.map((gain, i) => {
    const loss = losses[i]
    if (gain === undefined) return undefined
    if (loss === 0) return gain === 0 ? 50 : 100
    return 100 - 100 / (1 + gain / loss)
  })
}

function calculateSegment(rows, kind, params) {
  const result = rows.map(() => ({}))
  const closes = rows.map(row => row.close)
  const volumes = rows.map(row => row.volume)
  if (kind === 'macd') {
    const [fast, slow, signalPeriod] = params
    const fastValues = average(closes, fast, 2 / (fast + 1))
    const slowValues = average(closes, slow, 2 / (slow + 1))
    const macd = slowValues.map((slowValue, i) => slowValue === undefined ? undefined : fastValues[i] - slowValue)
    const signal = average(macd, signalPeriod, 2 / (signalPeriod + 1))
    return macd.map((value, i) => ({
      macd: value,
      signal: signal[i],
      histogram: signal[i] === undefined ? undefined : value - signal[i],
    }))
  }
  if (kind === 'volume') rows.forEach((row, i) => { result[i].volume = row.volume })
  const trueRanges = kind === 'atr' ? rows.map((row, i) => {
    const previous = rows[i - 1]?.close
    return i ? Math.max(row.high - row.low, Math.abs(row.high - previous), Math.abs(row.low - previous)) :
      row.high - row.low
  }) : null
  params.forEach((period, parameterIndex) => {
    let values
    switch (kind) {
      case 'sma': values = average(closes, period); break
      case 'ema': values = average(closes, period, 2 / (period + 1)); break
      case 'rsi': values = rsiValues(closes, period); break
      case 'atr': values = average(trueRanges, period, 1 / period); break
      case 'volume': values = average(volumes, period); break
    }
    values.forEach((value, i) => { result[i][`p${parameterIndex}`] = value })
  })
  return result
}

// Every value depends only on this candle and preceding candles in its
// contiguous segment. Undefined fields represent warm-up.
export function calculateIndicator(rows, name, params, interval) {
  const { kind } = configFor(name) ?? {}
  const values = indicatorParams(name, params)
  const result = []
  let start = 0
  for (let i = 1; i <= rows.length; i++) {
    if (i === rows.length || (interval && rows[i].timestamp - rows[i - 1].timestamp !== interval)) {
      for (const row of calculateSegment(rows.slice(start, i), kind, values)) result.push(row)
      start = i
    }
  }
  return result
}

function figures(kind, params) {
  if (kind === 'macd') return [
    { key: 'macd', title: 'MACD: ', type: 'line' },
    { key: 'signal', title: 'Signal: ', type: 'line' },
    { key: 'histogram', title: 'Histogram: ', type: 'bar', baseValue: 0 },
  ]
  const lines = params.map((period, i) => ({ key: `p${i}`, title: `${period}: `, type: 'line' }))
  if (kind === 'volume') lines.unshift({ key: 'volume', title: 'Vol: ', type: 'bar', baseValue: 0 })
  return lines
}

export function chartIndicator(setting, strict = false) {
  const config = configFor(setting.name)
  if (!config) {
    if (strict && !setting.calcParams?.every(amount)) throw new Error('指标参数无效')
    return setting.name === 'KLINE_SMA' ? { ...setting, name: 'SMA' } : setting
  }
  let calcParams
  try { calcParams = indicatorParams(setting.name, setting.calcParams) } catch (error) {
    if (strict) throw error
    calcParams = config.params
  }
  return { name: `PE_${config.kind.toUpperCase()}`, calcParams: [...calcParams], extendData: setting.interval }
}

export function registerSharedIndicators(klinecharts) {
  for (const name of ['SMA', 'EMA', 'RSI', 'MACD', 'ATR', 'VOL']) {
    const { kind, title, params } = configFor(name)
    klinecharts.registerIndicator({
      name: `PE_${kind.toUpperCase()}`,
      shortName: title,
      calcParams: [...params],
      precision: kind === 'volume' ? 2 : 6,
      shouldFormatBigNumber: kind === 'volume',
      figures: figures(kind, params),
      regenerateFigures: settings => figures(kind, settings),
      calc: (rows, indicator) => calculateIndicator(rows, name, indicator.calcParams, indicator.extendData),
    })
  }
}
