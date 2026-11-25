import { createSnapshot } from '../research.mjs'

export const MAX_BARS = 5_000
export const MAX_ASSETS = 8
export const MAX_FILE_BYTES = 8_000_000

export async function importHistory({ assets, capturedAt }, now = Date.now()) {
  if (!Array.isArray(assets) || assets.length < 2 || assets.length > MAX_ASSETS) {
    throw new Error(`Provide 2–${MAX_ASSETS} assets.`)
  }
  capturedAt ??= now
  if (!Number.isSafeInteger(capturedAt) || capturedAt < 0 || capturedAt > now) {
    throw new Error('Capture time must be a past or current Unix millisecond timestamp.')
  }
  const symbols = new Set()
  for (const asset of assets) {
    if (!asset || typeof asset.coin !== 'string' || !Array.isArray(asset.rows) ||
        !asset.rows.length || asset.rows.length > MAX_BARS) {
      throw new Error(`Each asset needs coin, period and 1–${MAX_BARS} OHLCV rows.`)
    }
    const symbol = asset.coin.toUpperCase()
    if (symbols.has(symbol)) throw new Error(`Duplicate asset: ${asset.coin}.`)
    symbols.add(symbol)
    if (asset.period !== assets[0].period) throw new Error('Use the same period for every asset.')
    for (const row of asset.rows) {
      // Keep arithmetic well within Number's range while supporting small quote prices.
      if (!row || row.low < 1e-12 || row.high > 1e12) {
        throw new Error(`${asset.coin}: supported OHLC prices are 1e-12 through 1e12.`)
      }
    }
  }
  return Promise.all(assets.map(async asset => {
    try {
      return await createSnapshot(asset, asset.rows, { capturedAt, source: 'file' })
    } catch (error) {
      throw new Error(`${asset.coin}: ${error.message}`, { cause: error })
    }
  }))
}

export function alignHistory(snapshots) {
  const interval = snapshots[0].metadata.interval
  const start = Math.max(...snapshots.map(({ metadata }) => metadata.firstOpen))
  const end = Math.min(...snapshots.map(({ metadata }) => metadata.lastClose))
  if (start >= end) throw new Error('The assets have no common completed history.')
  const length = Math.floor((end - start + 1) / interval)
  if (!length) throw new Error('The assets have no common completed bar.')
  const assets = snapshots.map(({ id, metadata, rows }) => {
    const { coin } = metadata.market
    if (metadata.gaps.length) throw new Error(`${coin}: the snapshot has gaps or shifted bars.`)
    const offset = (start - metadata.firstOpen) / interval
    if (!Number.isInteger(offset)) throw new Error(`${coin}: bar opens must align across assets.`)
    return { coin, id, metadata, rows: rows.slice(offset, offset + length) }
  })
  return { assets, interval, length }
}
