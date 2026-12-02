import assert from "node:assert/strict";
import test from "node:test";
import { SOURCES, PURPOSES, checkEntitlement } from "../public/data/registry.mjs";
import { createScheduler, ECB_INTERNAL_CONFIG } from "../services/data/scheduler.mjs";

const sourceId = "ecb-reference-fx";
const internal = { sourceId, purpose: "serverInternal", operation: "referenceRates" };
const mock = data => ({ sourceId, visibility: "mock", data });

function setup(adapter, overrides) {
  let clock = 0;
  const scheduler = createScheduler({
    now: () => clock,
    providers: { [sourceId]: { ...ECB_INTERNAL_CONFIG, adapter, ...overrides } },
  });
  return { ...scheduler, advance: value => { clock = value; } };
}

test("lists all concrete sources with dated references and explicit purpose decisions", () => {
  assert.deepEqual(SOURCES.map(source => source.id), [
    "binance-spot", "binance-usdm",
    "hyperliquid-rest", "hyperliquid-ws", "binance-vision", "ecb-reference-fx", "sec-edgar",
    "oanda", "alpaca-iex", "twelve-data", "akshare", "bls-public-series", "us-treasury-yields", "cboe-volatility", "dukascopy",
  ]);
  for (const source of SOURCES) {
    assert.deepEqual(Object.keys(source.rights), Object.keys(PURPOSES));
    assert.match(source.reviewedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(source.links.every(([, href]) => URL.canParse(href) && href.startsWith("https://")));
    assert.equal(checkEntitlement(source.id, "serverPublic").allowed, false);
  }
  assert.deepEqual(checkEntitlement("sec-edgar", "serverPublic"), { status: "unknown", allowed: false });
  assert.deepEqual(checkEntitlement(sourceId, "serverPublic"), { status: "conditional", allowed: false });
  assert.deepEqual(checkEntitlement(sourceId, "toString"), { status: "unknown", allowed: false });
});

test("defaults off and enforces entitlement before adapter, cache, or queue", async () => {
  await assert.rejects(createScheduler().request(internal), /no configured adapter/);
  let calls = 0;
  const scheduler = setup(() => { calls++; return mock(1); });
  const result = scheduler.request(internal);
  await Promise.all(scheduler.drain().started);
  assert.equal((await result).data, 1);
  await assert.rejects(scheduler.request({ ...internal, purpose: "serverPublic" }), /denied: conditional/);
  await assert.rejects(scheduler.request({ ...internal, sourceId: "sec-edgar" }), /denied: conditional/);
  await assert.rejects(scheduler.request({ ...internal, sourceId: "unknown" }), /denied: unknown/);
  await assert.rejects(scheduler.request({ ...internal, purpose: "direct" }), /denied/);
  await assert.rejects(scheduler.request({ ...internal, operation: "unsupported" }), /Unsupported/);
  assert.equal(calls, 1);
});

test("charges weighted calls against every budget and dispatches FIFO", async () => {
  const calls = [];
  const scheduler = setup(({ params }) => {
    calls.push(params.currency);
    return mock(params.currency);
  }, {
    buckets: [{ capacity: 3, refillPerSecond: 2 }, { capacity: 2, refillPerSecond: 1 }],
    operations: { referenceRates: params => params.weight },
    concurrency: 2,
  });
  const submit = (currency, weight) => scheduler.request({ ...internal, params: { currency, weight } });
  const first = submit("USD", 2);
  const second = submit("JPY", 2);
  const third = submit("GBP", 1);
  await assert.rejects(submit("AUD", 3), /weight exceeds/);
  const start = scheduler.drain();
  assert.equal(start.nextWakeAt, 2000);
  await Promise.all(start.started);
  assert.equal((await first).data, "USD");
  scheduler.advance(1000);
  assert.deepEqual(scheduler.drain(), { nextWakeAt: 2000, started: [] });
  scheduler.advance(2000);
  const next = scheduler.drain();
  assert.equal(next.nextWakeAt, 3000);
  await Promise.all(next.started);
  assert.equal((await second).data, "JPY");
  assert.equal(scheduler.drain().nextWakeAt, 3000);
  scheduler.advance(3000);
  await Promise.all(scheduler.drain().started);
  assert.equal((await third).data, "GBP");
  assert.deepEqual(calls, ["USD", "JPY", "GBP"]);
});

test("coalesces queued and running work, caps queue length, isolates copies, and expires cache", async () => {
  let release;
  let calls = 0;
  const scheduler = setup(() => {
    calls++;
    return new Promise(resolve => { release = resolve; });
  }, { queueLimit: 1, ttlMs: 1000 });
  const usd = { ...internal, params: { currency: "USD", window: { start: 1, end: 2 } } };
  const same = { ...internal, params: { window: { end: 2, start: 1 }, currency: "USD" } };
  const first = scheduler.request(usd);
  const queued = scheduler.request(same);
  await assert.rejects(scheduler.request({ ...internal, params: { currency: "EUR" } }), /queue is full/);
  const { started } = scheduler.drain();
  const inFlight = scheduler.request(usd);
  release(mock({ sample: 3 }));
  await Promise.all(started);
  (await first).data.sample = 0;
  assert.equal((await queued).data.sample, 3);
  assert.equal((await inFlight).data.sample, 3);
  assert.deepEqual(await scheduler.request(same), { ...internal, visibility: "mock", data: { sample: 3 } });
  assert.equal(calls, 1);
  scheduler.advance(1000);
  const expired = scheduler.request(same);
  const repeat = scheduler.drain();
  release(mock({ sample: 4 }));
  await Promise.all(repeat.started);
  assert.equal((await expired).data.sample, 4);
  assert.equal(calls, 2);
});

test("rejects private and misattributed data, clears failed requests and retains the spent weight", async () => {
  const outcomes = [
    new Error("upstream unavailable"),
    { ...mock(1), visibility: "private" },
    { ...mock(1), sourceId: "other" },
    mock(4),
  ];
  const scheduler = setup(() => {
    const result = outcomes.shift();
    if (result instanceof Error) throw result;
    return result;
  }, { buckets: [{ capacity: 1, refillPerSecond: 1 }], ttlMs: 0 });
  for (const [index, message] of [/upstream/, /visibility/, /identity/].entries()) {
    const response = scheduler.request(internal);
    if (index) assert.equal(scheduler.drain().nextWakeAt, index * 1000);
    scheduler.advance(index * 1000);
    await Promise.all(scheduler.drain().started);
    await assert.rejects(response, message);
  }
  const response = scheduler.request(internal);
  scheduler.advance(3000);
  await Promise.all(scheduler.drain().started);
  assert.equal((await response).data, 4);
});
