export const LIMITS = Object.freeze({ fileBytes: 512 * 1024, sourceLength: 16_384, rows: 2_000, plots: 12 })
const minutes = { '1': 1, '5': 5, '15': 15, '30': 30, '60': 60, '240': 240, '1D': 1_440 }

export function parseDataset(text) {
  if (typeof text !== 'string' || text.length > LIMITS.fileBytes ||
      new TextEncoder().encode(text).length > LIMITS.fileBytes) {
    throw new Error('OHLCV file exceeds 512 KiB.')
  }
  let data
  try { data = JSON.parse(text) } catch { throw new Error('OHLCV file must contain valid JSON.') }
  const { datasetId, source, symbol, timeframe, rows } = data ?? {}
  const identityField = value => typeof value === 'string' && value.length <= 120 &&
    value.trim() && !/[\u0000-\u001f\u007f]/.test(value)
  if (!identityField(datasetId) || !identityField(source) || !identityField(symbol) ||
      typeof timeframe !== 'string' || !Object.hasOwn(minutes, timeframe)) {
    throw new Error('Provide datasetId, source, symbol, and timeframe (1, 5, 15, 30, 60, 240, or 1D).')
  }
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > LIMITS.rows) {
    throw new Error(`Provide 1 to ${LIMITS.rows} OHLCV rows.`)
  }

  const interval = minutes[timeframe] * 60_000
  let nextOpen = 0
  const candles = rows.map((row, index) => {
    const { timestamp, open, high, low, close, volume } = row ?? {}
    if (!Number.isSafeInteger(timestamp) || timestamp < nextOpen ||
        timestamp + interval > 8.64e15 ||
        ![open, high, low, close, volume].every(Number.isFinite) ||
        high < Math.max(open, low, close) || low > Math.min(open, close) || volume < 0) {
      throw new Error(`Invalid OHLCV or overlapping timestamp in row ${index + 1}.`)
    }
    nextOpen = timestamp + interval
    return { openTime: timestamp, closeTime: nextOpen, open, high, low, close, volume }
  })
  return { identity: { datasetId, source, symbol, timeframe }, candles }
}

export function nativeIndicator(source) {
  if (typeof source !== 'string' || source.length > LIMITS.sourceLength) {
    throw new Error('Pine source exceeds 16,384 characters.')
  }
  const code = source.replace(/\r\n?/g, '\n').trimStart()
  const version = /^\/\/@version=(5|6)[ \t]*\n/.exec(code)
  if (!version || /^\s*\/\/\s*@version\b/m.test(code.slice(version[0].length))) {
    throw new Error('Start with a single //@version=5 or //@version=6 directive.')
  }
  // Ignore text inside Pine strings and line comments when checking scope.
  const body = code.slice(version[0].length)
    .replace(/"(?:\\[^\n]|[^"\\\n])*"|'(?:\\[^\n]|[^'\\\n])*'|\/\/[^\n]*/g,
      token => token.startsWith('//') ? '' : '""')
  if (!/^\s*indicator\s*\(/.test(body)) {
    throw new Error('An indicator() declaration must be the first Pine statement.')
  }
  if (/\b(?:import\s|(?:request|strategy|library)\s*\.|(?:strategy|library|alert|alertcondition)\s*\(|timeframe(?:_gaps)?\s*=)/.test(body)) {
    throw new Error('Imports, requests, timeframe overrides, alerts, and strategies are outside the local indicator scope.')
  }
  return { code, version: Number(version[1]) }
}

function numericPlots(plots, barCount) {
  const result = []
  for (const [key, plot] of Object.entries(plots)) {
    if (key.startsWith('__') || !plot.data?.some(point => typeof point.value === 'number')) continue
    if (result.length >= LIMITS.plots || plot.data.length > barCount) {
      throw new Error('Output exceeds the numeric plot limit (12 series, one value per bar).')
    }
    result.push({
      title: String(plot.title ?? key).slice(0, 120),
      points: plot.data.map(({ time, value }) => ({
        timestamp: Number.isSafeInteger(time) && Math.abs(time) <= 8.64e15 ? time : null,
        value: Number.isFinite(value) ? value : null,
      })),
    })
  }
  return result
}

export async function runIndicator(engine, { source, dataset }, reportParse = () => {}) {
  let inputs
  try {
    inputs = parseDataset(dataset)
  } catch (error) {
    return { parse: 'not run', execution: 'not run', error: error.message }
  }

  let indicator
  let version
  try {
    const native = nativeIndicator(source)
    version = native.version
    indicator = new engine.Indicator(native.code)
    await indicator.resolveImports(null)
    // The native transpiler's closed-world verifier is enabled by default.
    const { fn } = indicator.prepare()
    if (fn._pineVersion !== version || indicator.getDeclarationType() !== 'indicator') {
      throw new Error('PineTS did not prepare the requested native indicator version.')
    }
  } catch (error) {
    return { parse: 'failed', execution: 'not run', error: String(error.message).slice(0, 500) }
  }

  reportParse()
  try {
    const { identity, candles } = inputs
    const pine = new engine.PineTS(candles, identity.symbol, identity.timeframe)
    pine.setMaxLoops(1_000)
    const { plots } = await pine.run(indicator)
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(dataset))
    return {
      parse: 'passed', execution: 'passed', version,
      data: {
        ...identity,
        sha256: Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join(''),
        rows: candles.length,
        firstOpen: candles[0].openTime,
        lastOpen: candles.at(-1).openTime,
      },
      plots: numericPlots(plots, candles.length),
    }
  } catch (error) {
    return { parse: 'passed', execution: 'failed', error: String(error.message).slice(0, 500) }
  }
}

if (typeof DedicatedWorkerGlobalScope !== 'undefined' && globalThis instanceof DedicatedWorkerGlobalScope) {
  // This source runs only as part of the single CSP-protected Worker response.
  // CSP also blocks script loads and connections if an API is added by a browser.
  for (const name of [
    'fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'EventSource', 'WebTransport',
    'RTCPeerConnection', 'webkitRTCPeerConnection', 'importScripts', 'Worker', 'SharedWorker',
    'BroadcastChannel', 'indexedDB', 'caches',
  ]) {
    Object.defineProperty(globalThis, name, { value: undefined, configurable: false, writable: false })
  }
  if ('serviceWorker' in navigator) {
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined, configurable: false, writable: false })
  }
  globalThis.addEventListener('message', async ({ data, ports: [port] }) => {
    if (!port) return
    const result = await runIndicator(globalThis.PineTSLib, data, () => port.postMessage({ type: 'parsed' }))
    port.postMessage({ type: 'result', result })
    port.close()
  }, { once: true })
}
