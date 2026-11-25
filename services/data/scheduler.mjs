import { checkEntitlement, getSource } from "../../public/data/registry.mjs";

export const ECB_INTERNAL_CONFIG = Object.freeze({
  buckets: Object.freeze([Object.freeze({ capacity: 2, refillPerSecond: 0.5 })]),
  operations: Object.freeze({ referenceRates: 1 }),
  concurrency: 1,
  queueLimit: 16,
  cacheLimit: 32,
  ttlMs: 300_000,
});

function validNumber(value, min, integer = false) {
  return Number.isFinite(value) && value >= min && (!integer || Number.isSafeInteger(value));
}

function buildProvider(profile, time) {
  const { buckets, operations, concurrency, queueLimit, cacheLimit, ttlMs, adapter } = profile;
  if (!Array.isArray(buckets) || !buckets.length || typeof adapter !== "function" ||
      !operations || !Object.keys(operations).length ||
      !validNumber(concurrency, 1, true) || !validNumber(queueLimit, 1, true) ||
      !validNumber(cacheLimit, 0, true) || !validNumber(ttlMs, 0)) {
    throw new TypeError("Invalid provider configuration");
  }
  const budgets = buckets.map(({ capacity, refillPerSecond }) => {
    if (!validNumber(capacity, 1) || !validNumber(refillPerSecond, Number.MIN_VALUE) ||
        refillPerSecond / 1000 === 0) {
      throw new TypeError("Invalid token bucket");
    }
    return { capacity, refillPerMs: refillPerSecond / 1000, tokens: capacity, time };
  });
  const costs = new Map(Object.entries(operations));
  for (const cost of costs.values()) {
    if (typeof cost !== "function" && (!validNumber(cost, 1) || budgets.some(b => cost > b.capacity))) {
      throw new TypeError("Invalid operation weight");
    }
  }
  return {
    budgets, costs, concurrency, queueLimit, cacheLimit, ttlMs, adapter,
    queue: [], pending: new Map(), cache: new Map(), active: 0,
  };
}

// Restrict request parameters to JSON values and use the same snapshot for lookup and dispatch.
function canonicalJson(value, depth = 0) {
  if (depth > 20) throw new TypeError("Request parameters are nested too deeply");
  if (value === null || typeof value === "string" || typeof value === "boolean" ||
      Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) {
    return "[" + Array.from(value, item => canonicalJson(item, depth + 1)).join(",") + "]";
  }
  if (typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const fields = Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ":" + canonicalJson(value[key], depth + 1));
    return "{" + fields.join(",") + "}";
  }
  throw new TypeError("Request parameters must be JSON data");
}

function dispatch(provider, job, now) {
  provider.active++;
  for (const budget of provider.budgets) budget.tokens -= job.cost;
  const complete = async () => {
    try {
      const result = await provider.adapter(job.request);
      if (result?.sourceId !== job.request.sourceId ||
          (result.visibility !== "public" &&
           !(job.request.purpose === "serverInternal" && result.visibility === "mock")) ||
          !Object.hasOwn(result, "data")) {
        throw new Error("Adapter result has invalid source identity or visibility");
      }
      const entry = structuredClone({
        sourceId: result.sourceId,
        operation: job.request.operation,
        purpose: job.request.purpose,
        visibility: result.visibility,
        data: result.data,
      });
      if (provider.cacheLimit && provider.ttlMs) {
        provider.cache.set(job.key, { entry, expires: now() + provider.ttlMs });
        if (provider.cache.size > provider.cacheLimit) {
          provider.cache.delete(provider.cache.keys().next().value);
        }
      }
      job.resolve(entry);
    } catch (error) {
      job.reject(error);
    } finally {
      provider.pending.delete(job.key);
      provider.active--;
    }
  };
  return complete();
}

export function createScheduler({ providers = {}, now = () => performance.now() } = {}) {
  const configured = new Map(Object.entries(providers).map(([sourceId, profile]) => {
    if (!getSource(sourceId)) throw new TypeError("Unknown data source: " + sourceId);
    return [sourceId, buildProvider(profile, now())];
  }));

  async function request({ sourceId, purpose, operation, params = {} }) {
    const entitlement = checkEntitlement(sourceId, purpose, {operation,params});
    if ((purpose !== "serverInternal" && purpose !== "serverPublic") || !entitlement.allowed) {
      throw new Error("Scheduler entitlement denied: " + entitlement.status);
    }
    const provider = configured.get(sourceId);
    if (!provider) throw new Error("Data provider has no configured adapter");
    if (!provider.costs.has(operation)) throw new Error("Unsupported provider operation");

    const serialized = canonicalJson(params);
    const key = JSON.stringify([purpose, operation, serialized]);
    const cached = provider.cache.get(key);
    if (cached) {
      provider.cache.delete(key);
      if (now() < cached.expires) {
        provider.cache.set(key, cached);
        return structuredClone(cached.entry);
      }
    }
    const pending = provider.pending.get(key);
    if (pending) return structuredClone(await pending);
    if (provider.queue.length >= provider.queueLimit) throw new Error("Provider request queue is full");

    const input = JSON.parse(serialized);
    const weight = provider.costs.get(operation);
    const cost = typeof weight === "function" ? weight(JSON.parse(serialized)) : weight;
    if (!validNumber(cost, 1) || provider.budgets.some(budget => cost > budget.capacity)) {
      throw new RangeError("Request weight exceeds provider budget or is invalid");
    }
    const response = new Promise((resolve, reject) => {
      const request = Object.freeze({ sourceId, purpose, operation, params: input });
      provider.queue.push({ key, cost, request, resolve, reject });
    });
    provider.pending.set(key, response);
    return structuredClone(await response);
  }

  // A host drives dispatch using this monotonic time and the returned completion signals.
  function drain() {
    const time = now();
    let nextWakeAt = null;
    const started = [];
    for (const provider of configured.values()) {
      for (const budget of provider.budgets) {
        budget.tokens = Math.min(budget.capacity, budget.tokens + (time - budget.time) * budget.refillPerMs);
        budget.time = time;
      }
      while (provider.active < provider.concurrency && provider.queue.length) {
        const job = provider.queue[0];
        const wait = Math.max(...provider.budgets.map(b => (job.cost - b.tokens) / b.refillPerMs));
        if (wait > 0) {
          const wake = time + Math.max(1, Math.ceil(wait));
          nextWakeAt = nextWakeAt === null ? wake : Math.min(wake, nextWakeAt);
          break;
        }
        provider.queue.shift();
        started.push(dispatch(provider, job, now));
      }
    }
    return { nextWakeAt, started };
  }

  return { request, drain };
}
