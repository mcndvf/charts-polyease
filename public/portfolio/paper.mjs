export const STARTING_CASH = 10_000
export const MAX_FILLS = 1_000
export const PAPER_KEY = 'charts-polyease.portfolio.paper.v1'
import {isSpotMarket} from '../market.mjs'
const symbolPattern = /^[A-Z0-9._:-]{1,120}$/
const amountInRange = (value, min) => Number.isFinite(value) && value >= min && value <= 1e12

export function emptyPaper() {
  return { cash: STARTING_CASH, positions: new Map(), fills: [], realized: 0 }
}

export function recordFill(state, input) {
  const { side, quantity: requestedQuantity, price, fee, time } = input
  const coin = typeof input.coin === 'string' ? input.coin.trim().toUpperCase() : ''
  if (!(isSpotMarket(coin)||symbolPattern.test(coin)) || !['buy', 'sell'].includes(side) ||
      !amountInRange(requestedQuantity, 1e-12) || !amountInRange(price, 1e-12) || !amountInRange(fee, 0) ||
      !Number.isSafeInteger(time) || time < 0 || time > 8.64e15) {
    throw new Error('Enter a valid asset, side, quantity, fill price and USD cost.')
  }
  if (state.fills.length >= MAX_FILLS) throw new Error(`The ledger limit is ${MAX_FILLS} fills.`)

  const { quantity: held, basis } = state.positions.get(coin) ?? { quantity: 0, basis: 0 }
  // Treat equivalent decimal quantities as a full close despite floating-point subtraction.
  const fullClose = side === 'sell' && Math.abs(held - requestedQuantity) <= held * 2 * Number.EPSILON
  const quantity = fullClose ? held : requestedQuantity
  const notional = quantity * price
  const positions = new Map(state.positions)
  let cash
  let realized = 0
  if (side === 'buy') {
    const cost = notional + fee
    if (cost > state.cash) throw new Error('Insufficient cash including costs.')
    cash = state.cash - cost
    positions.set(coin, { quantity: held + quantity, basis: basis + cost })
  } else {
    if (quantity > held) throw new Error('Insufficient asset quantity.')
    cash = state.cash + (notional - fee)
    if (cash < 0) throw new Error('Insufficient cash to cover the sell cost.')
    const remainingBasis = basis * ((held - quantity) / held)
    realized = notional - fee - (basis - remainingBasis)
    if (quantity === held) positions.delete(coin)
    else positions.set(coin, { quantity: held - quantity, basis: remainingBasis })
  }

  const fill = { time, coin, side, quantity: requestedQuantity, price, fee, cash, realized }
  return { cash, positions, fills: [...state.fills, fill], realized: state.realized + realized }
}

export function readPaper(storage) {
  const saved = storage.getItem(PAPER_KEY)
  if (saved === null) return emptyPaper()
  const fills = JSON.parse(saved)
  if (!Array.isArray(fills) || fills.length > MAX_FILLS) throw new Error('The stored ledger is invalid.')
  return fills.reduce(recordFill, emptyPaper())
}

export function saveFill(storage, input) {
  const state = recordFill(readPaper(storage), input)
  storage.setItem(PAPER_KEY, JSON.stringify(state.fills))
  return state
}
