import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizePortfolioHistory, normalizePortfolioLedger, portfolioView} from '../public/portfolio-history.mjs'

const hour = 3600000, day = 24 * hour, start = Date.UTC(2026, 10, 28)
const master = '0x' + 'a'.repeat(40), sub = '0x' + 'b'.repeat(40)
const pair = ([offset, value]) => [start + offset, value]
const rows = (equity, pnl = equity) => [['month', {accountValueHistory: equity.map(pair), pnlHistory: pnl.map(pair)}]]
function account(address, raw, now = start + day) {
  return {address, portfolioHistory: normalizePortfolioHistory(raw, now)}
}
function entry(time, delta, index = 1) {
  return {time: start + time, hash: '0x' + String(index).padStart(64, '0'), delta}
}
function ledger(address, entries, options) {
  return normalizePortfolioLedger(entries, {address, from: start, to: start + day, complete: true, ...options})
}
const view = (accounts, options) => portfolioView(accounts, {now: start + day, ...options})

test('normalization retains four combined-account periods and finite observed zero, with no perp double count', () => {
  const history = normalizePortfolioHistory([
    ...rows([[day, '13'], [0, '0'], [hour, '5'], [hour, 5], [hour * 2, 8], [hour * 2, 9], [hour * 3, null], [hour * 4, ' '], [hour * 5, false], [2 * day, 999]]),
    ['day', {pnlHistory: [[start, '-7']]}], ['week', {accountValueHistory: [[start, 12]]}],
    ['allTime', {accountValueHistory: [[start, 1]]}], ['perpDay', {accountValueHistory: [[start, 100]]}]
  ], start + day)
  assert.deepEqual(Object.keys(history.periods).sort(), ['24h', '30d', '7d', 'all'].sort())
  assert.deepEqual(history.periods['30d'].equity, [[start, 0], [start + hour, 5], [start + day, 13]])
  assert.deepEqual(history.periods['24h'].pnl, [[start, -7]])
  assert.equal(normalizePortfolioHistory(null), null)
  assert.equal(normalizePortfolioHistory([...rows([[0, 1]]), ...rows([[0, 2]])]), null)
})

test('all accounts require confirmed discovery and aligned observations on every contributing account', () => {
  const a = account(master, rows([[0, 100], [hour, 200], [day, 150]], [[0, 6], [hour, 7], [day, 8]]))
  const b = account(sub, rows([[0, 20], [2 * hour, 60], [day, 40]], [[0, 2], [day, -3]]))
  const result = view([a, b])
  assert.deepEqual(result.series.equity, [[start, 120], [start + hour, 260], [start + day, 190]])
  assert.equal(result.approximate,true)
  assert.deepEqual(result.series.pnl, [[start, 0], [start + day, -3]])
  assert.equal(result.from, start)
  assert.equal(result.to, start + day)
  for (const invalid of [[a, {address: sub}], [a, {...b, provisional: true}], [a, a]]) {
    assert.equal(view(invalid).status, 'missing')
  }
  assert.equal(view([a], {complete: false}).equity, null)
  assert.equal(view([b]).netPnl, -5)
  assert.equal(view([a], {period: '24h'}).status, 'missing')
  const skewed = account(sub, rows([[1, 5], [day - 1, 6]]))
  assert.equal(view([a, skewed]).status, 'ready')
  assert.equal(view([a, skewed]).approximate,true)
})

test('UTC daily bars include a partial first day, actual zero, and midnight close; no allocation across missing days', () => {
  const now = start + 5 * day
  const a = account(master, rows([], [[hour, 7], [day, 9], [day + hour, 8], [2 * day, 9], [5 * day, 19]]), now)
  const result = view([a], {now})
  assert.deepEqual(result.series.daily, [[start, 2], [start + day, 0]])
  assert.equal(result.from, start + hour)
  assert.equal(result.to, now)
  assert.equal(result.netPnl, 12)
  assert.equal(result.equity, null)
})

test('retained stale, single point, missing and real zero stay distinct', () => {
  const a = account(master, rows([[0, 0], [day, 0]]))
  assert.equal(view([a]).status, 'ready')
  assert.equal(view([a]).netPnl, 0)
  assert.equal(view([a]).cashflow, null)
  assert.equal(view([{...a, portfolioError: true}]).status, 'stale')
  assert.equal(view([a], {now: start + day + 6 * 60000}).status, 'stale')
  assert.equal(view([account(master, rows([[0, 9]]))]).status, 'stale')
  const single = view([account(master, rows([[day, 0]]))])
  assert.equal(single.equity, 0)
  assert.equal(single.netPnl, null)
  assert.equal(single.roi, null)
  assert.equal(view([]).status, 'missing')
})

test('Modified Dietz uses only verified external flows over the actual equity coverage', () => {
  const a = account(master, rows([[0, 100], [day / 2, 200], [day, 215]], [[0, 4], [day / 2, 4], [day, 19]]))
  a.portfolioLedger = ledger(master, [
    entry(0, {type: 'deposit', usdc: '100'}),
    entry(day / 2, {type: 'deposit', usdc: '100'}, 2),
    entry(day, {type: 'accountClassTransfer', toPerp: true, usdc: '75'}, 3)
  ])
  const result = view([a])
  assert.equal(result.roi, 10)
  assert.equal(result.roiMethod, 'modified-dietz')
  assert.deepEqual(result.series.roi, [[start, 0], [start + day / 2, 0], [start + day, 10]])
  assert.equal(result.cashflow, 100)
  assert.equal(result.netPnl, 15)
})

test('internal subaccount transfer cancels across both accounts and is signed in a filtered scope', () => {
  const transfer = entry(hour, {type: 'subAccountTransfer', usdc: '40', user: master, destination: sub})
  const a = account(master, rows([[0, 100], [day, 60]], [[0, 0], [day, 0]]))
  const b = account(sub, rows([[0, 50], [day, 90]], [[0, 0], [day, 0]]))
  a.portfolioLedger = ledger(master, [transfer])
  b.portfolioLedger = ledger(sub, [transfer])
  assert.equal(view([a, b]).cashflow, 0)
  assert.equal(view([a, b]).roi, 0)
  assert.equal(view([a]).cashflow, -40)
  assert.equal(view([b]).cashflow, 40)
  assert.equal(view([b]).roi, 0)
})

test('unsupported cashflow, insufficient ledger coverage, bad source identity and nonpositive capital fail closed', () => {
  const a = account(master, rows([[0, 100], [day, 70]]))
  const deposit = entry(hour, {type: 'deposit', usdc: '100'})
  for (const data of [
    ledger(master, [], {complete: false}), ledger(master, [], {from: start + 1}),
    ledger(master, [], {to: start + day - 1}), ledger(sub, []),
    ledger(master, [deposit, deposit]), ledger(master, [entry(hour, {type: 'unknown'})]),
    ledger(master, [entry(hour, {type: 'withdraw', usdc: null})]),
    ledger(master, [entry(hour, {type: 'send', usdcValue: '100', user: sub, destination: sub})])
  ]) {
    const result = view([{...a, portfolioLedger: data}])
    assert.equal(result.roi, null)
    assert.equal(result.cashflow, null)
    assert.deepEqual(result.series.roi, [])
    assert.equal(result.netPnl, -30)
  }
  const loss = view([{...a, portfolioLedger: ledger(master, [])}])
  assert.equal(loss.roi, -30)
  assert.equal(loss.cashflow, 0)
  const empty = account(master, rows([[0, 0], [day, 0]]))
  empty.portfolioLedger = ledger(master, [])
  assert.equal(view([empty]).roi, null)
  assert.equal(view([empty]).cashflow, 0)
})

test('asynchronous exchange samples across all four periods retain fresh aggregate equity and PnL',()=>{
 const periods=[['day','24h'],['week','7d'],['month','30d'],['allTime','all']]
 const make=(offset,opening,pnl)=>periods.map(([key])=>[key,{accountValueHistory:[[start+offset,opening],[start+12*hour+offset,opening+pnl/2],[start+day+offset/100000,opening+pnl]],pnlHistory:[[start+offset,0],[start+12*hour+offset,pnl/2],[start+day+offset/100000,pnl]]}])
 // Integer millisecond timestamps, with a 20-minute phase offset and a 12-ms live skew.
 const a=account(master,make(0,100,10),start+day+100)
 const b=account(sub,make(1200000,500,50),start+day+100)
 a.portfolioLedger=ledger(master,[])
 b.portfolioLedger=ledger(sub,[],{from:start+1200000,to:start+day+12})
 for(const [,period] of periods){
  const r=portfolioView([a,b],{period,now:start+day+100})
  assert.equal(r.status,'ready');assert.equal(r.equity,660);assert.equal(r.netPnl,60)
  assert.equal(r.approximate,true);assert.equal(r.series.pnl.length,3)
  assert.equal(r.cashflow,0);assert.equal(r.roi,10)
 }
 const distant=account(sub,rows([[5*day,1],[6*day,2]]),start+6*day)
 assert.equal(view([a,distant]).status,'missing')
 const transfer=entry(600000,{type:'subAccountTransfer',usdc:'10',user:master,destination:sub})
 a.portfolioLedger=ledger(master,[transfer])
 assert.equal(portfolioView([a,b],{period:'24h',now:start+day+100}).roi,null)
})

test('verified fallback is opt-in, scoped and never replaces a genuinely invalid complete ledger',()=>{
 const old=account(master,rows([[0,100],[hour,110]],[[0,0],[hour,10]]))
 const certified={history:old.portfolioHistory,ledger:ledger(master,[],{to:start+hour})}
 const current={...account(master,rows([[0,100],[2*hour,120]],[[0,0],[2*hour,20]])),portfolioLedger:certified.ledger,portfolioCertified:certified}
 const options={now:start+2*hour,verifiedFallback:true}
 assert.equal(view([current],options).roi,10)
 assert.equal(view([current],options).to,start+hour)
 assert.equal(view([current]).roi,null)
 assert.equal(view([current],{...options,complete:false}).roi,null)
 const invalid={...current,portfolioLedger:ledger(master,[entry(hour,{type:'unknown'})])}
 assert.equal(view([invalid],options).roi,null)
 const wrong={...current,address:sub}
 assert.equal(view([wrong],options).roi,null)
})

test('all-time zero seed after first funding is reconstructed only with reconciled prior cash flows',()=>{
 const funding=start+hour,seed=start+2*hour,observed=start+3*hour,end=start+day
 const raw=[['allTime',{accountValueHistory:[[seed,0],[observed,98],[end,220]],pnlHistory:[[seed,0],[observed,-2],[end,20]]}],['month',{accountValueHistory:[[start,0],[observed,98],[end,220]],pnlHistory:[[start,0],[observed,-2],[end,20]]}]]
 const a=account(master,raw)
 a.portfolioLedger=ledger(master,[entry(hour,{type:'deposit',usdc:'100'}),entry(12*hour,{type:'deposit',usdc:'100'},2)])
 const r=view([a],{period:'all'})
 assert.equal(r.openingFromFunding,true);assert.equal(r.from,funding);assert.equal(r.openingEquity,100);assert.equal(r.netPnl,20);assert.equal(r.cashflow,100);assert.equal(r.equity,220)
 assert.deepEqual(r.series.pnl,[[funding,0],[observed,-2],[end,20]])
 assert.equal(r.series.roi[0][1],0);assert.equal(r.series.roi[1][1],-2);assert.ok(Math.abs(r.roi-20/(100+100*12/23)*100)<1e-8)
 const noProof={...a,portfolioLedger:ledger(master,[entry(12*hour,{type:'deposit',usdc:'100'},2)],{from:seed})}
 const bad=view([noProof],{period:'all'});assert.equal(bad.fundingMismatch,true);assert.equal(bad.roi,null);assert.equal(bad.netPnl,20)
 const mismatch={...a,portfolioLedger:ledger(master,[entry(hour,{type:'deposit',usdc:'99'}),entry(12*hour,{type:'deposit',usdc:'100'},2)])}
 assert.equal(view([mismatch],{period:'all'}).roi,null)
 assert.equal(view([a],{period:'30d'}).openingFromFunding,false);assert.ok(Number.isFinite(view([a],{period:'30d'}).roi))
})
