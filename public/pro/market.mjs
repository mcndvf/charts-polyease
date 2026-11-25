export const MINUTE = 60_000;
export const WINDOW_MS = 30 * MINUTE;
export const TRADE_LIMIT = 10_000;

function numeric(value) {
  if (typeof value === 'string' && /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(value)) {
    value = Number(value);
  }
  return Number.isFinite(value) ? value : null;
}

function positive(value) {
  const number = numeric(value);
  return number > 0 ? number : null;
}

function timestamp(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= 8.64e15;
}

export function normalizeTrades(data, coin) {
  if (!Array.isArray(data)) return [];
  const trades = [];
  for (const entry of data) {
    if (entry?.coin !== coin || !timestamp(entry.time) ||
        !Number.isSafeInteger(entry.tid) || entry.tid < 0) continue;
    const price = positive(entry.px);
    const size = positive(entry.sz);
    if (price === null || size === null) continue;
    const side = entry.side === 'B' || entry.side === 'A' ? entry.side : null;
    trades.push({ coin, time: entry.time, tid: entry.tid, price, size, side });
  }
  return trades;
}

export function createTradeWindow(coin, limit = TRADE_LIMIT, duration = WINDOW_MS) {
  return { coin, limit, duration, trades: [], capThrough: null };
}

function compareTrades(a, b) {
  return a.time - b.time || a.tid - b.tid;
}

function tradeKey({ coin, time, tid }) {
  return `${coin}/${time}/${tid}`;
}

export function updateTradeWindow(window, incoming, now) {
  // Allow small clock skew without expanding the retained event-time span.
  const latestAllowed = now + MINUTE;
  let end = Math.max(now, window.trades.at(-1)?.time ?? now);
  for (const trade of incoming) {
    if (trade.coin === window.coin && trade.time <= latestAllowed) end = Math.max(end, trade.time);
  }
  const cutoff = end - window.duration;
  let { trades, capThrough } = window;
  const first = trades.findIndex(trade => trade.time >= cutoff);
  if (first !== 0 && trades.length) trades = first < 0 ? [] : trades.slice(first);
  if (capThrough && capThrough.time < cutoff) capThrough = null;

  if (incoming.length) {
    const seen = new Set(trades.map(tradeKey));
    const additions = [];
    for (const trade of incoming) {
      if (trade.coin !== window.coin || trade.time < cutoff || trade.time > latestAllowed ||
          (capThrough && compareTrades(trade, capThrough) <= 0)) continue;
      const key = tradeKey(trade);
      if (seen.has(key)) continue;
      seen.add(key);
      additions.push(trade);
    }
    if (additions.length) {
      trades = trades.concat(additions).sort(compareTrades);
      const excess = trades.length - window.limit;
      if (excess > 0) {
        capThrough = trades[excess - 1];
        trades = trades.slice(excess);
      }
    }
  }

  if (trades === window.trades && capThrough === window.capThrough) return window;
  return { ...window, trades, capThrough };
}

function binWidth(low, high) {
  const target = Math.max((high - low) / 20, high / 100_000);
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 5].find(candidate => candidate * magnitude >= target) ?? 10;
  return Number((step * magnitude).toPrecision(12));
}

function binIndex(price, width) {
  const units = price / width;
  const boundary = Math.round(units);
  if (Math.abs(units - boundary) <= 2 * Number.EPSILON * units) return boundary;
  return Math.floor(units);
}

export function summarizeTrades(trades) {
  const rows = new Map();
  const observed = new Set();
  let volume = 0;
  let buy = 0;
  let sell = 0;
  let unknown = 0;
  let low = Infinity;
  let high = 0;
  for (const { price } of trades) {
    low = Math.min(low, price);
    high = Math.max(high, price);
  }
  const width = trades.length ? binWidth(low, high) : null;

  for (const { price, size, side, time } of trades) {
    const index = binIndex(price, width);
    const minute = Math.floor(time / MINUTE) * MINUTE;
    let row = rows.get(index);
    if (!row) {
      row = { volume: 0, buy: 0, sell: 0, minutes: new Set() };
      rows.set(index, row);
    }
    observed.add(minute);
    row.minutes.add(minute);
    row.volume += size;
    volume += size;
    if (side === 'B') {
      row.buy += size;
      buy += size;
    } else if (side === 'A') {
      row.sell += size;
      sell += size;
    } else {
      unknown += size;
    }
  }

  const bins = [...rows.keys()].sort((a, b) => b - a).map(index => {
    const row = rows.get(index);
    return {
      low: Number((index * width).toPrecision(14)),
      high: Number(((index + 1) * width).toPrecision(14)),
      volume: row.volume,
      tpo: row.minutes.size,
      delta: row.buy || row.sell ? row.buy - row.sell : null,
    };
  });
  // The retained window bounds the number of minute buckets, including empty ones.
  const minutes = [];
  if (observed.size) {
    const times = [...observed];
    const last = Math.max(...times);
    for (let time = Math.min(...times); time <= last; time += MINUTE) {
      minutes.push({ time, observed: observed.has(time) });
    }
  }
  return { width, bins, minutes, observedMinutes: observed.size, volume, buy, sell, unknown,
    delta: buy || sell ? buy - sell : null };
}

function normalizeLevel(level) {
  const price = positive(level?.px);
  const size = positive(level?.sz);
  return price !== null && size !== null && Number.isSafeInteger(level.n) && level.n >= 0
    ? { price, size, orders: level.n }
    : null;
}

export function normalizeBook(data, coin) {
  if (data?.coin !== coin || !timestamp(data.time) || !Array.isArray(data.levels) ||
      data.levels.length !== 2 || !data.levels.every(Array.isArray)) return null;
  const [bids, asks] = data.levels.map(side => side.map(normalizeLevel));
  if (bids.includes(null) || asks.includes(null)) return null;
  bids.sort((a, b) => b.price - a.price);
  asks.sort((a, b) => a.price - b.price);
  const spread = bids.length && asks.length ? asks[0].price - bids[0].price : null;
  return { time: data.time, bids, asks, spread };
}

export function normalizeContext(data, coin) {
  if (data?.coin !== coin || !data.ctx) return null;
  const mark = positive(data.ctx.markPx);
  const oracle = positive(data.ctx.oraclePx);
  const funding = numeric(data.ctx.funding);
  const oi = numeric(data.ctx.openInterest);
  const openInterest = oi !== null && oi >= 0 ? oi : null;
  if ([mark, oracle, funding, openInterest].every(value => value === null)) return null;
  return {
    mark, oracle, funding, openInterest,
    basis: mark !== null && oracle !== null ? (mark - oracle) / oracle : null,
  };
}

export function feedStatus({ connected, sample, since, current, now, threshold }) {
  if (!connected) return sample ? 'offline' : 'idle';
  if (!sample || !current) return now - since >= threshold ? 'missing' : 'waiting';
  const updated = Math.min(sample.time ?? sample.received, sample.received);
  return now - updated >= threshold ? 'stale' : 'live';
}

export function recentGaps(gaps, now, duration = WINDOW_MS) {
  const cutoff = now - duration;
  return gaps.filter(gap => gap.end === null || gap.end > cutoff).map(gap => ({
    start: Math.max(cutoff, gap.start), end: gap.end,
  }));
}

// Observed trades only; never infer zero market volume from missing data.
export function footprint(trades, frameMs=60_000, frames=5) {
  if (![1000,5000,60000,300000].includes(frameMs) || !Number.isInteger(frames) || frames<1 || frames>12) throw Error('Invalid footprint window');
  if (!trades.length) return {width:null,frames:[],levels:[],cvd:[]};
  const end=Math.floor(Math.max(...trades.map(t=>t.time))/frameMs)*frameMs;
  const start=end-(frames-1)*frameMs;
  const recent=trades.filter(t=>t.time>=start);
  const low=Math.min(...recent.map(t=>t.price)),high=Math.max(...recent.map(t=>t.price));
  const width=binWidth(low,high);
  const times=Array.from({length:frames},(_,i)=>({time:start+i*frameMs,count:0,volume:0,delta:0,unknown:0}));
  const levels=new Map(),seen=new Set();
  for(const t of recent) {
    const key=tradeKey(t);if(seen.has(key))continue;seen.add(key);
    const col=Math.floor((t.time-start)/frameMs),idx=binIndex(t.price,width);
    let cells=levels.get(idx);if(!cells){cells=Array.from({length:frames},()=>({buy:0,sell:0,unknown:0,count:0}));levels.set(idx,cells)}
    const cell=cells[col],frame=times[col];cell.count++;frame.count++;frame.volume+=t.size;
    if(t.side==='B'){cell.buy+=t.size;frame.delta+=t.size}
    else if(t.side==='A'){cell.sell+=t.size;frame.delta-=t.size}
    else{cell.unknown+=t.size;frame.unknown+=t.size}
  }
  let total=0;
  const cvd=times.map(f=>{total+=f.delta;return {time:f.time,observed:f.count>0,value:f.count?total:null}});
  return {width,frames:times,levels:[...levels].sort((a,b)=>b[0]-a[0]).map(([idx,cells])=>({low:Number((idx*width).toPrecision(14)),high:Number(((idx+1)*width).toPrecision(14)),cells})),cvd};
}
