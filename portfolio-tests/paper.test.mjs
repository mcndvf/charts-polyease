import assert from 'node:assert/strict'
import test from 'node:test'
import { emptyPaper, PAPER_KEY, readPaper, recordFill, saveFill } from '../public/portfolio/paper.mjs'

const buy = { coin: 'btc', side: 'buy', price: 100, quantity: 10, fee: 5, time: 1 }

test('manual fills account for fees, partial sales and weighted average basis', () => {
  const initial = emptyPaper()
  const opened = recordFill(initial, buy)
  assert.equal(initial.cash, 10_000)
  assert.equal(initial.positions.size, 0)
  const added = recordFill(opened, { ...buy, price: 120, fee: 0, time: 2 })
  const partial = recordFill(added, { ...buy, price: 160, side: 'sell', fee: 10, time: 3 })
  assert.equal(partial.cash, 9385)
  assert.deepEqual(partial.positions.get('BTC'), { quantity: 10, basis: 1102.5 })
  assert.equal(partial.realized, 487.5)
  const closed = recordFill(partial, { ...buy, price: 100, side: 'sell', fee: 0, time: 4 })
  assert.equal(closed.positions.size, 0)
  assert.equal(closed.realized, 385)
  assert.equal(closed.cash, 10385)
})

test('reject over-spend, over-sell, absent cost and a sale that would create negative cash', () => {
  const empty = emptyPaper()
  assert.throws(() => recordFill(empty, { ...buy, quantity: 100 }), /Insufficient cash/)
  assert.throws(() => recordFill(empty, { ...buy, side: 'sell' }), /Insufficient asset/)
  assert.throws(() => recordFill(empty, { ...buy, fee: undefined }), /valid asset/)
  const spent = recordFill(empty, { ...buy, quantity: 100, fee: 0 })
  assert.equal(spent.cash, 0)
  assert.throws(() => recordFill(spent, { ...buy, side: 'sell', price: 1, fee: 11 }), /sell cost/)
})

test('a fractional holding can be closed after a partial sale', () => {
  const opened = recordFill(emptyPaper(), { ...buy, quantity: 0.3, fee: 0 })
  const partial = recordFill(opened, { ...buy, side: 'sell', quantity: 0.1, fee: 0 })
  const closed = recordFill(partial, { ...buy, side: 'sell', quantity: 0.2, fee: 0 })
  assert.equal(closed.positions.size, 0)
  assert.equal(closed.cash, 10_000)
  assert.ok(Math.abs(closed.realized) < 1e-12)
})

test('persistence replays the ledger, reads latest state and leaves rejected writes unchanged', () => {
  const stored = new Map()
  const storage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  }
  assert.deepEqual(readPaper(storage), emptyPaper())
  saveFill(storage, buy)
  const final = saveFill(storage, { ...buy, side: 'sell', quantity: 5, time: 2 })
  assert.deepEqual(readPaper(storage), final)
  const value = stored.get(PAPER_KEY)
  assert.throws(() => saveFill(storage, { ...buy, side: 'sell' }), /Insufficient asset/)
  assert.equal(stored.get(PAPER_KEY), value)
  storage.setItem(PAPER_KEY, '{}')
  assert.throws(() => saveFill(storage, buy), /invalid/)
  assert.equal(stored.get(PAPER_KEY), '{}')
})
