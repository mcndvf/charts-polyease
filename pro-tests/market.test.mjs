import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MINUTE, TRADE_LIMIT, WINDOW_MS, createTradeWindow, updateTradeWindow, normalizeTrades,
  summarizeTrades, normalizeBook, normalizeContext, feedStatus, recentGaps,
} from '../public/pro/market.mjs';

const start = Date.UTC(2026, 0, 1, 12);
const trade = (tid, offset, patch = {}) => ({
  coin: 'BTC', time: start + offset, tid, px: '100', sz: '1', side: 'B', ...patch,
});
const btc = (...entries) => normalizeTrades(entries, 'BTC');

test('trade parsing ignores other coins, invalid fields and account identifiers', () => {
  const trades = btc(null, trade(1, 0, { users: ['fixture-a', 'fixture-b'], hash: 'unused' }),
    trade(2, 0, { coin: 'ETH' }), trade(3, 0, { px: '' }), trade(4, 0, { sz: '-1' }),
    trade(5, 0, { time: Infinity }), trade(2 ** 53, 0), trade(6, 0, { side: '?' }));
  assert.deepEqual(trades, [
    { coin: 'BTC', time: start, tid: 1, price: 100, size: 1, side: 'B' },
    { coin: 'BTC', time: start, tid: 6, price: 100, size: 1, side: null },
  ]);
  assert.deepEqual(normalizeTrades({ isSnapshot: true }, 'BTC'), []);
});

test('trade identity is coin, event timestamp and tid across and within batches', () => {
  const batch = btc(trade(4, 2_000), trade(4, 1_000), trade(4, 2_000), trade(5, 2_000));
  const empty = createTradeWindow('BTC');
  const now = start + MINUTE;
  const window = updateTradeWindow(empty, batch, now);
  assert.deepEqual(window.trades.map(({ time, tid }) => [time - start, tid]), [[1_000, 4], [2_000, 4], [2_000, 5]]);
  assert.equal(updateTradeWindow(window, batch, now), window);
  const eth = normalizeTrades([trade(4, 2_000, { coin: 'ETH' })], 'ETH');
  assert.equal(updateTradeWindow(window, eth, now), window);
  assert.equal(updateTradeWindow(createTradeWindow('ETH'), eth, now).trades.length, 1);
  assert.equal(empty.trades.length, 0);
});

test('count cap keeps the newest records and prevents evicted trades from reappearing', () => {
  const initial = btc(trade(2, 0), trade(1, 0), trade(1, 1), trade(2, 2));
  const capped = updateTradeWindow(createTradeWindow('BTC', 3, MINUTE), initial, start + 2);
  assert.deepEqual(capped.trades.map(({ time, tid }) => [time - start, tid]), [[0, 2], [1, 1], [2, 2]]);
  assert.equal(capped.capThrough.tid, 1);
  assert.equal(updateTradeWindow(capped, initial, start + 3), capped);
  const late = updateTradeWindow(capped, btc(trade(3, 0)), start + 3);
  assert.deepEqual(late.trades.map(record => record.tid), [3, 1, 2]);
  assert.equal(late.capThrough.tid, 2);
  const expired = updateTradeWindow(late, initial, start + MINUTE + 1);
  assert.deepEqual(expired.trades.map(({ time }) => time - start), [1, 2]);
  assert.equal(expired.capThrough, null);
});

test('default window is bounded by time and count even without incoming updates', () => {
  const initial = createTradeWindow('BTC');
  assert.equal(initial.limit, 10_000);
  assert.equal(initial.limit, TRADE_LIMIT);
  assert.equal(initial.duration, WINDOW_MS);
  const now = start + WINDOW_MS;
  const window = updateTradeWindow(initial, btc(trade(1, -1), trade(2, 0),
    trade(3, WINDOW_MS + MINUTE + 1)), now);
  assert.deepEqual(window.trades.map(record => record.tid), [2]);
  assert.deepEqual(updateTradeWindow(window, [], now + 1).trades, []);
  const skewed = updateTradeWindow(window, btc(trade(4, WINDOW_MS + MINUTE)), now);
  assert.deepEqual(skewed.trades.map(record => record.tid), [4]);
});

test('profile sums base volume and aggressor delta, with one TPO per price band per UTC minute', () => {
  const window = updateTradeWindow(createTradeWindow('BTC'), btc(
    trade(1, 500, { sz: '2' }), trade(2, 2_000, { px: '100.4', sz: '0.5', side: 'A' }),
    trade(3, 2 * MINUTE, { px: '100.1', sz: '1.5', side: 'A' }),
    trade(4, 2 * MINUTE, { px: '110', sz: '3', side: '?' })), start + 2 * MINUTE);
  const summary = summarizeTrades(window.trades);
  assert.equal(summary.width, 0.5);
  assert.deepEqual(summary.bins, [
    { low: 110, high: 110.5, volume: 3, tpo: 1, delta: null },
    { low: 100, high: 100.5, volume: 4, tpo: 2, delta: 0 },
  ]);
  assert.deepEqual(summary.minutes, [
    { time: start, observed: true }, { time: start + MINUTE, observed: false },
    { time: start + 2 * MINUTE, observed: true },
  ]);
  assert.equal(summary.observedMinutes, 2);
  assert.deepEqual([summary.volume, summary.buy, summary.sell, summary.unknown, summary.delta], [7, 2, 2, 3, 0]);
});

test('decimal bin boundaries are inclusive at the low end and empty profiles stay empty', () => {
  const summary = summarizeTrades(btc(
    trade(1, 0, { px: '0.299', side: 'A' }), trade(2, 0, { px: '0.3' }), trade(3, 0, { px: '0.499' })));
  assert.equal(summary.width, 0.01);
  assert.deepEqual(summary.bins.map(({ low, high, tpo }) => [low, high, tpo]), [
    [0.49, 0.5, 1], [0.3, 0.31, 1], [0.29, 0.3, 1],
  ]);
  assert.equal(summarizeTrades(btc(trade(1, 0, { px: '0.00123' }))).bins.length, 1);
  assert.deepEqual(summarizeTrades([]), {
    width: null, bins: [], minutes: [], observedMinutes: 0, volume: 0, buy: 0, sell: 0, unknown: 0, delta: null,
  });
});

test('book parses a complete snapshot, keeps order counts and signs spread ask minus bid', () => {
  const level = (px, sz, n) => ({ px, sz, n });
  const snapshot = { coin: 'BTC', time: start, levels: [
    [level('98', '2', 5), level('99', '3', 1)], [level('102', '0.4', 4), level('101', '1', 2)],
  ] };
  assert.deepEqual(normalizeBook(snapshot, 'BTC'), {
    time: start,
    bids: [{ price: 99, size: 3, orders: 1 }, { price: 98, size: 2, orders: 5 }],
    asks: [{ price: 101, size: 1, orders: 2 }, { price: 102, size: 0.4, orders: 4 }],
    spread: 2,
  });
  assert.equal(normalizeBook({ ...snapshot, levels: [[], snapshot.levels[1]] }, 'BTC').spread, null);
  assert.equal(normalizeBook({ ...snapshot, levels: [[level('', '2', 1)], []] }, 'BTC'), null);
  assert.equal(normalizeBook(snapshot, 'ETH'), null);
});

test('market context preserves rate and coin units and derives basis from the oracle', () => {
  const sample = { coin: 'BTC', ctx: { markPx: '101', oraclePx: '100', funding: '-0.0000125', openInterest: '0' } };
  assert.deepEqual(normalizeContext(sample, 'BTC'), { mark: 101, oracle: 100, funding: -0.0000125, openInterest: 0, basis: 0.01 });
  assert.deepEqual(normalizeContext({ ...sample, ctx: { ...sample.ctx, oraclePx: 0, openInterest: null } }, 'BTC'),
    { mark: 101, oracle: null, funding: -0.0000125, openInterest: null, basis: null });
  assert.equal(normalizeContext({ ...sample, ctx: {} }, 'BTC'), null);
  assert.equal(normalizeContext(sample, 'ETH'), null);
});

test('freshness distinguishes offline, waiting, silent and stale feeds from live data', () => {
  const status = (patch = {}) => feedStatus({
    connected: true, since: start, current: true, now: start + 9_999, threshold: 10_000,
    sample: { time: start, received: start + 5_000 }, ...patch,
  });
  assert.equal(status(), 'live');
  assert.equal(status({ now: start + 10_000 }), 'stale');
  assert.equal(status({ sample: { received: start + 5_000 }, now: start + 10_000 }), 'live');
  assert.equal(status({ current: false }), 'waiting');
  assert.equal(status({ sample: null, now: start + 10_000 }), 'missing');
  assert.equal(status({ connected: false }), 'offline');
  assert.equal(status({ connected: false, sample: null }), 'idle');
});

test('disconnect gaps preserve ongoing intervals and clip older gaps to the time window', () => {
  const gaps = [
    { start: start - 3 * MINUTE, end: start - 2 * MINUTE },
    { start: start - MINUTE, end: start + 1_000 },
    { start: start + 2_000, end: null },
  ];
  assert.deepEqual(recentGaps(gaps, start + MINUTE, MINUTE), [
    { start, end: start + 1_000 }, { start: start + 2_000, end: null },
  ]);
  assert.deepEqual(recentGaps(gaps, start + 2 * MINUTE, MINUTE), [{ start: start + MINUTE, end: null }]);
});
