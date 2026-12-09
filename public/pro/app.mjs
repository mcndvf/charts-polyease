import {installPullRefresh} from '../pull-refresh.mjs'
import {mountStandaloneIdle,pageSleeping} from '../idle-session.mjs'
import {mountMarketPicker,typeLabel,entryLabel} from '../market-picker.mjs';
import {isSpotMarket} from '../market.mjs';
import {marketTransport} from '../market-transport.mjs';
import {openPublicMarketSocket} from '../public-market-ws.mjs';
import {t as uiText,tr as uiFormat,initLocaleUI,locale} from '../i18n/runtime.mjs';
initLocaleUI();
import {
  MINUTE, TRADE_LIMIT, WINDOW_MS, createTradeWindow, updateTradeWindow, summarizeTrades, footprint,
  normalizeTrades, normalizeBook, normalizeContext, feedStatus, recentGaps,
} from './market.mjs';

const FEEDS = ['trades', 'l2Book', 'activeAssetCtx'];
const REFRESH_MS = 250;
const HANDSHAKE_MS = 12_000;
const PING_MS = 25_000;
const SILENCE_MS = 55_000;
const BOOK_LEVELS = 10;
const $ = id => document.getElementById(id);
const market = $('market');
const button = $('connect');
const picker=mountMarketPicker(market);

let connection = null;
let connectionNote = uiText('Connect to open the public market feed directly from this browser.');
let connectionError = false;
let tradeWindow = createTradeWindow(market.value);
let pendingTrades = [];
let lastTrade = null;
let tradeSample = null;
let book = null;
let context = null;
let gaps = [];
let renderTimer = null;
let renderedTrades;
let renderedBook;
let renderedGaps;

function scheduleRender() {
  if (renderTimer !== null) return;
  renderTimer = setTimeout(render, REFRESH_MS);
}

function flushTrades(now) {
  tradeWindow = updateTradeWindow(tradeWindow, pendingTrades, now);
  const latest = tradeWindow.trades.at(-1);
  if (latest) lastTrade = latest;
  pendingTrades = [];
}

function startGap(session, start) {
  if (session.subscribed !== null && gaps.at(-1)?.end !== null) gaps.push({ start, end: null });
}

function finish(session) {
  if (connection !== session) return;
  if (!session.ending) startGap(session, Date.now());
  connection = null;
  connectionNote = session.ending?.note ?? uiText('The market socket closed. Connect to resume.');
  connectionError = session.ending?.error ?? true;
  render();
}

function close(session, note, error = false, gapStart = Date.now()) {
  if (session.ending) return;
  flushTrades(Date.now());
  startGap(session, gapStart);
  session.ending = { note, error };
  session.socket.close();
  if (session.socket.readyState === WebSocket.CLOSED) finish(session);
  else render();
}

function send(session, message) {
  try {
    session.socket.send(JSON.stringify(message));
    return true;
  } catch {
    close(session, uiText('Could not send to the market socket. Connect to retry.'), true);
    return false;
  }
}

let resolvingTransport=false;
async function connect() {
  if(pageSleeping()||resolvingTransport||!market.value)return;resolvingTransport=true;
  let socket;
  try {
    const transport=await marketTransport();if(pageSleeping())return;socket = openPublicMarketSocket(transport.ws);
  } catch {
    connectionError = true;
    connectionNote = uiText('The browser could not open the market socket.');
    render();
    return;
  } finally {resolvingTransport=false}
  const session = {
    socket, coin: market.value, started: Date.now(), subscribed: null, ending: null,
    lastMessage: null, lastPing: null, current: new Set(),
  };
  connection = session;
  connectionError = false;
  tradeSample = null;
  socket.addEventListener('open', () => {
    if (connection !== session || session.ending) return;
    for (const type of FEEDS.filter(f=>!isSpotMarket(session.coin)||f!=='activeAssetCtx')) {
      if (!send(session, { method: 'subscribe', subscription: { type, coin: session.coin } })) return;
    }
    const now = Date.now();
    session.subscribed = session.lastMessage = session.lastPing = now;
    if (gaps.at(-1)?.end === null) gaps.at(-1).end = now;
    render();
  });
  socket.addEventListener('message', event => onMessage(session, event.data));
  socket.addEventListener('error', () => {
    if (connection === session) close(session, uiText('Market socket error. Connect to retry.'), true);
  });
  socket.addEventListener('close', () => finish(session));
  render();
}

function onMessage(session, raw) {
  if (connection !== session || session.ending) return;
  let message;
  try {
    message = JSON.parse(raw);
  } catch {
    return;
  }
  const now = Date.now();
  const channel = message?.channel;
  const observedAt=Number.isSafeInteger(message.sourceObservedAt)?Math.min(now,message.sourceObservedAt):now;
  if (channel === 'error') {
    close(session, uiText('Hyperliquid reported a feed error. Connect to retry.'), true);
    return;
  }
  if (channel === 'pong' || channel === 'subscriptionResponse') {
    session.lastMessage = now;
    return;
  }
  if (channel === 'trades') {
    const trades = normalizeTrades(message.data, session.coin);
    if (!trades.length) return;
    for (const trade of trades) {
      if (trade.time > now + MINUTE) continue;
      pendingTrades.push(trade);
      if (!tradeSample || trade.time > tradeSample.time) tradeSample = { time: trade.time, received: now };
    }
    if (tradeSample) session.current.add(channel);
    if (pendingTrades.length >= 1_000) flushTrades(now);
  } else if (channel === 'l2Book') {
    const snapshot = normalizeBook(message.data, session.coin);
    if (!snapshot) return;
    if (!book || snapshot.time >= book.time) {
      book = { ...snapshot, received: observedAt };
      session.current.add(channel);
    }
  } else if (channel === 'activeAssetCtx') {
    const snapshot = normalizeContext(message.data, session.coin);
    if (!snapshot) return;
    context = { ...snapshot, received: observedAt };
    session.current.add(channel);
  } else {
    return;
  }
  session.lastMessage = now;
  scheduleRender();
}

function tick() {
  const now = Date.now();
  const session = connection;
  if (session && !session.ending) {
    if (session.subscribed === null && now - session.started >= HANDSHAKE_MS) {
      close(session, uiText('Market socket connection timed out. Connect to retry.'), true);
    } else if (session.subscribed !== null) {
      if (now - session.lastMessage >= SILENCE_MS) {
        close(session, uiText('Market socket stopped responding. Connect to resume.'), true, session.lastMessage);
      } else if (now - session.lastPing >= PING_MS) {
        session.lastPing = now;
        send(session, { method: 'ping' });
      }
    }
  }
  render();
}

const prices = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 });
const amounts = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const percentages = new Intl.NumberFormat('en-US', {
  style: 'percent', maximumFractionDigits: 6, signDisplay: 'exceptZero',
});
const signed = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6, signDisplay: 'exceptZero' });
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const coinAmount = value => `${amounts.format(value)} ${tradeWindow.coin}`;
const utc = time => timeFormat.format(time);
const number = (value, formatter) => value == null ? '—' : formatter.format(value);

function text(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function status(id, state, label) {
  const node = $(id);
  node.dataset.state = state;
  text(node, label);
}

function renderConnection(connected) {
  const ending = connection?.ending;
  const state = ending ? 'waiting' : connected ? 'live' : connection ? 'waiting' : connectionError ? 'error' : 'idle';
  const label = ending ? 'Closing' : connected ? 'Connected' : connection ? 'Connecting' : 'Disconnected';
  status('connection-status', state, uiText(label));
  text($('connection-note'), ending?.note ?? (connected ? (picker.entries().find(e=>e.coin===tradeWindow.coin)?entryLabel(picker.entries().find(e=>e.coin===tradeWindow.coin)):tradeWindow.coin+' · '+typeLabel(tradeWindow.coin)) :
    connection ? uiText('Opening the Hyperliquid market socket…') : connectionNote));
  for(const el of picker.wrap.querySelectorAll('input,select'))el.disabled=connection!==null;
  button.disabled = Boolean(ending)||(!connection&&!market.value);
  button.dataset.active = String(connection !== null);
  text(button, uiText(ending ? 'Closing…' : connected ? 'Disconnect' : connection ? 'Cancel' : 'Connect'));
}

const feedLabels = {
  idle: 'Offline', offline: uiText('Offline · last sample'), missing: uiText('No recent data'),
  waiting: uiText('Waiting for data'), stale: uiText('Stale · last sample'), live: 'Live',
};

function renderFeed(id, channel, sample, connected, now, threshold) {
  const current = connection?.current.has(channel);
  const state = feedStatus({ connected, sample, since: connection?.subscribed, current, now, threshold });
  let label = feedLabels[state];
  if (sample && !current && connected) label += uiText(' · previous sample');
  status(id, state, uiText(label));
  $(id).title = uiFormat`Freshness threshold ${threshold / 1_000} seconds`;
}

function renderContext() {
  text($('mark'), number(context?.mark, prices));
  text($('oracle'), number(context?.oracle, prices));
  text($('basis'), number(context?.basis, percentages));
  text($('open-interest'), context?.openInterest == null ? '—' : coinAmount(context.openInterest));
  text($('funding'), number(context?.funding, percentages));
  text($('context-time'), context ? uiFormat`Received ${utc(context.received)} UTC` : uiText('Waiting for market context.'));
}

function cell(row, tag, value) {
  const node = document.createElement(tag);
  if (tag === 'th') node.scope = 'row';
  if (value !== undefined) node.textContent = value;
  row.append(node);
  return node;
}

function bookRows(levels, side) {
  return levels.map(level => {
    const row = document.createElement('tr');
    cell(row, 'th', prices.format(level.price)).className = side;
    cell(row, 'td', amounts.format(level.size));
    cell(row, 'td', amounts.format(level.orders));
    return row;
  });
}

function renderBook() {
  if (renderedBook === book) return;
  renderedBook = book;
  text($('book-time'), book ? uiFormat`Snapshot ${utc(book.time)} UTC` : uiText('Waiting for a snapshot.'));
  $('book-ladder').hidden = !book;
  $('book-empty').hidden = Boolean(book);
  if (!book) return;
  $('asks').replaceChildren(...bookRows(book.asks.slice(0, BOOK_LEVELS).reverse(), 'ask'));
  $('bids').replaceChildren(...bookRows(book.bids.slice(0, BOOK_LEVELS), 'bid'));
  text($('spread'), number(book.spread, prices));
}

function barCell(row, value, max, name, format) {
  const wrapper = document.createElement('div');
  wrapper.className = 'bar-cell';
  const meter = document.createElement('meter');
  meter.className = `${name}-meter`;
  meter.max = max;
  meter.value = value;
  meter.setAttribute('aria-hidden', 'true');
  wrapper.append(meter, format.format(value));
  cell(row, 'td').append(wrapper);
}

function deltaStyle(node, value) {
  node.className = value > 0 ? 'positive' : value < 0 ? 'negative' : '';
}

function renderFootprint(trades) {
  const result=footprint(trades,Number($('footprint-frame').value),5);
  const header=document.createElement('tr');cell(header,'th',uiText('Price band'));
  for(const frame of result.frames)cell(header,'th',new Date(frame.time).toISOString().slice(11,19)+' UTC');
  $('footprint-head').replaceChildren(header);
  $('footprint-rows').replaceChildren(...result.levels.map(level=>{
    const row=document.createElement('tr');cell(row,'th',prices.format(level.low)+' – '+prices.format(level.high));
    for(const x of level.cells){
      const node=cell(row,'td',x.count?amounts.format(x.sell)+' / '+amounts.format(x.buy)+(x.unknown?' + ?'+amounts.format(x.unknown):''):'—');
      if(x.count)node.classList.add(x.buy>x.sell?'positive':x.sell>x.buy?'negative':'neutral');
    }
    return row;
  }));
  const cvd=document.createElement('tr');cell(cvd,'th',uiText('CVD (observed)'));
  for(const f of result.cvd)deltaStyle(cell(cvd,'td',number(f.value,signed)),f.value);
  $('footprint-cvd').replaceChildren(cvd);
  text($('footprint-note'),result.frames.length?uiText('Observed buckets only · ')+result.frames.reduce((n,f)=>n+f.count,0)+uiText(' trades · bin width ')+prices.format(result.width)+' · '+result.frames.filter(f=>f.count).length+'/'+result.frames.length+uiText(' buckets received trades.'):uiText('Connect to receive trades. No historical backfill.'));
}
$('footprint-frame').onchange=()=>renderFootprint(tradeWindow.trades);

function renderProfile() {
  const { trades } = tradeWindow;
  if (renderedTrades === trades) return;
  renderedTrades = trades;
  const profile = summarizeTrades(trades);
  renderFootprint(trades);
  const { width, bins, minutes, observedMinutes, volume, delta, unknown } = profile;
  const first = trades[0];
  const last = trades.at(-1);
  text($('coverage-range'), first ? uiFormat`${amounts.format(trades.length)} retained trades · ${utc(first.time)} to ${utc(last.time)} UTC` :
    uiFormat`No retained trades · up to ${WINDOW_MS / MINUTE} minutes or ${amounts.format(TRADE_LIMIT)} trades.`);
  const missing = minutes.length - observedMinutes;
  text($('coverage-minutes'), first ? uiFormat`${observedMinutes} of ${minutes.length} spanned UTC minutes observed · ${missing} with no trades received` :
    uiText('No trade minutes observed.'));
  const strip = $('coverage-strip');
  strip.hidden = !first;
  strip.replaceChildren(...minutes.map(({ time, observed }) => {
    const node = document.createElement('li');
    node.dataset.observed = String(observed);
    node.title = `${utc(time)} UTC · ${observed ? uiText('Trades observed') : uiText('No trades received')}`;
    node.setAttribute('aria-label', node.title);
    return node;
  }));
  text($('volume'), first ? coinAmount(volume) : '—');
  text($('delta'), delta === null ? '—' : `${signed.format(delta)} ${tradeWindow.coin}`);
  deltaStyle($('delta'), delta);
  text($('bin-width'), number(width, prices));
  $('profile-empty').hidden = Boolean(first);
  $('profile-table').hidden = !first;
  $('unknown-sides').hidden = unknown === 0;
  text($('unknown-sides'), unknown ? uiFormat`${coinAmount(unknown)} with unknown aggressor side excluded from delta.` : '');
  const maxVolume = Math.max(0, ...bins.map(bin => bin.volume));
  const maxTpo = Math.max(0, ...bins.map(bin => bin.tpo));
  $('profile-rows').replaceChildren(...bins.map(bin => {
    const row = document.createElement('tr');
    cell(row, 'th', `${prices.format(bin.low)} – ${prices.format(bin.high)}`);
    barCell(row, bin.volume, maxVolume, 'volume', amounts);
    barCell(row, bin.tpo, maxTpo, 'tpo', amounts);
    deltaStyle(cell(row, 'td', number(bin.delta, signed)), bin.delta);
    return row;
  }));
}

function renderGaps(now) {
  while (gaps[0]?.end != null && gaps[0].end <= now - WINDOW_MS) gaps.shift();
  const ranges = recentGaps(gaps, now);
  const labels = ranges.map(gap => uiFormat`${utc(gap.start)} UTC to ${gap.end === null ? 'now' : `${utc(gap.end)} UTC`}`);
  const key = labels.join('\n');
  if (key === renderedGaps) return;
  renderedGaps = key;
  $('gap-details').hidden = !ranges.length;
  text($('gap-summary'), uiFormat`${ranges.length} connection ${ranges.length === 1 ? 'gap' : 'gaps'} in the last 30 min${
    ranges.at(-1)?.end === null ? ' · ongoing' : ''}`);
  $('gap-list').replaceChildren(...labels.map(label => {
    const item = document.createElement('li');
    item.textContent = label;
    return item;
  }));
}

function render() {
  clearTimeout(renderTimer);
  renderTimer = null;
  const now = Date.now();
  flushTrades(now);
  const connected = connection !== null && connection.subscribed !== null && !connection.ending;
  renderConnection(connected);
  $('context-title').closest('section').hidden=isSpotMarket(tradeWindow.coin);
  if(!isSpotMarket(tradeWindow.coin))renderFeed('context-status', 'activeAssetCtx', context, connected, now, 30_000);
  renderFeed('book-status', 'l2Book', book, connected, now, 20_000);
  renderFeed('trades-status', 'trades', tradeSample ?? lastTrade, connected, now, 30_000);
  renderContext();
  renderBook();
  renderProfile();
  renderGaps(now);
  const cap = tradeWindow.capThrough;
  $('coverage-cap').hidden = !cap;
  text($('coverage-cap'), cap ? uiFormat`Trade cap clipped the window through at least ${utc(cap.time)} UTC.` : '');
  $('trade-time').hidden = !lastTrade;
  text($('trade-time'), lastTrade ? uiFormat`Last trade event ${utc(lastTrade.time)} UTC` : '');
}

installPullRefresh(document, {locale:()=>locale, resolve(target){
  const surface=target.closest('main section.panel');
  if (!surface || !(book || context || pendingTrades.length || tradeWindow.trades.length)) return null;
  // Flush and aggregate the existing subscription's pending trades immediately.
  // The page has no REST snapshot; success requires a live, responsive subscription.
  return {surface,key:tradeWindow.coin,refresh(){
    render();
    const session=connection;
    return !!session&&!session.ending&&session.subscribed!==null&&session.coin===tradeWindow.coin&&Date.now()-session.lastMessage<SILENCE_MS;
  }};
}});

button.addEventListener('click', () => {
  if (connection) close(connection, uiText('Disconnected by you. Connect to resume.'));
  else connect();
});
market.addEventListener('change', () => {
  tradeWindow = createTradeWindow(market.value);
  pendingTrades = [];
  lastTrade = tradeSample = book = context = null;
  gaps = [];
  connectionError = false;
  connectionNote = uiText('Connect to open the public market feed directly from this browser.');
  render();
});
window.addEventListener('offline', () => {
  if (connection) close(connection, uiText('Browser is offline. Connect when your network returns.'), true);
});
window.addEventListener('pagehide', () => {
  if (connection) close(connection, uiText('Page left the market feed. Connect to resume.'));
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick();
});
setInterval(tick, 1_000);
render();

let resumePro=false
mountStandaloneIdle({t:uiText,onPause(){resumePro=!!connection||resolvingTransport;if(connection)close(connection,uiText('工作区已休眠'));clearTimeout(renderTimer);renderTimer=null},onResume(){if(resumePro&&!connection)void connect()}})
