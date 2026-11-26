import { calculateIndicator, INDICATOR_VERSION } from '../indicators.mjs'

import { strategySignal } from '../research.mjs'

export const PORTFOLIO_VERSION = '1.4.0'
export const CANDIDATES = Object.freeze([[3, 8], [5, 13], [8, 21]].map(Object.freeze))
export const WARMUP_BARS = Math.max(...CANDIDATES.map(([, slow]) => slow))
export const MAX_FOLDS = 20
export const STRATEGIES = Object.freeze(['SMA','EMA','RSI','DONCHIAN'])
export function candidatesFor(mode='SMA') {
  if (mode!=='ALL'&&!STRATEGIES.includes(mode)) throw Error('Unknown strategy family.')
  return (mode==='ALL'?STRATEGIES:[mode]).flatMap(strategy=>CANDIDATES.map(parameters=>({strategy,parameters})))
}

function validateSettings({ capital, trainBars, testBars, feeBps, slippageBps, stopPct, targetPct, ambiguity }) {
  if (!Number.isFinite(capital) || capital < 1 || capital > 1e12 ||
      ![trainBars, testBars].every(value => Number.isInteger(value) && value >= 2) ||
      ![feeBps, slippageBps].every(value => Number.isFinite(value) && value >= 0 && value <= 1000) ||
      ![stopPct, targetPct].every(value => Number.isFinite(value) && value >= 0 && value < 100) ||
      !['reject', 'stop-first', 'target-first'].includes(ambiguity)) {
    throw new Error('Check the capital, window sizes, costs and exit settings.')
  }
}

import {isSpotMarket} from '../market.mjs'
function simulateSleeve(rows, settings, initialCash, { start, end }, averages, strategy, funding) {
  const feeRate = settings.feeBps / 10_000
  const slippage = settings.slippageBps / 10_000
  let cash = initialCash
  let position
  let pending
  let ambiguousBars = 0
  const trades = []
  const equity = []
  const fundingEvents=[]
  let accrued=0,totalFunding=0

  function buy(row) {
    if (cash <= 0) return
    const entry = row.open * (1 + slippage)
    const entryNotional = cash / (1 + feeRate)
    position = {
      entryTime: row.timestamp, entry, entryFee: cash - entryNotional,
      quantity: entryNotional / entry, invested: cash,
    }
    cash = 0
  }

  function sell(price, row, reason) {
    const exit = price * (1 - slippage)
    const notional = position.quantity * exit
    const exitFee = notional * feeRate
    cash = notional - exitFee + accrued
    if(cash<0)throw Error("Funding-adjusted equity exhausted; liquidation is not simulated")
    trades.push({
      ...position, exitTime: row.timestamp, exit, exitFee, reason, net: cash - position.invested, ...(funding?{fundingPnl:accrued}:{}),
    })
    position = undefined
    accrued=0
  }

  for (let i = start; i < end; i++) {
    const row = rows[i]
    // Settle positions carried into this timestamp before any next-open fills.
    if(funding&&position){
      const f=funding[i],pnl=-position.quantity*f.markPrice*f.rate
      if(!Number.isFinite(pnl))throw Error('Funding cost exceeds numeric range')
      accrued+=pnl;totalFunding+=pnl
      fundingEvents.push({...f,quantity:position.quantity,pnl})
      if(position.quantity*row.open+accrued<=0)throw Error('Funding-adjusted equity exhausted; liquidation is not simulated')
    }
    if (pending === 'sell') sell(row.open, row, 'cross')
    if (pending === 'buy' || (!averages && i === start)) buy(row)
    pending = undefined

    if (averages && position) {
      const stop = settings.stopPct ? position.entry * (1 - settings.stopPct / 100) : -Infinity
      const target = settings.targetPct ? position.entry * (1 + settings.targetPct / 100) : Infinity
      if (row.open <= stop) sell(row.open, row, 'stop-open')
      else if (row.open >= target) sell(row.open, row, 'target-open')
      else if (row.low <= stop && row.high >= target) {
        ambiguousBars++
        if (settings.ambiguity === 'reject') {
          throw new Error(`Both exits touched on ${new Date(row.timestamp).toISOString()}. Choose an OHLC policy to resolve it.`)
        }
        if (settings.ambiguity === 'stop-first') sell(stop, row, 'stop-first')
        else sell(target, row, 'target-first')
      } else if (row.low <= stop) sell(stop, row, 'stop')
      else if (row.high >= target) sell(target, row, 'target')
    }

    equity.push(cash + (position ? position.quantity * row.close + accrued : 0))
    if(funding&&equity.at(-1)<=0)throw Error("Funding-adjusted equity exhausted; liquidation is not simulated")
    if (!averages) continue
    const previous = averages[i - 1]
    const current = averages[i]
    const {enter,exit}=typeof strategy==='function'?strategy(i,row):strategySignal(strategy,previous,current,row)
    if (!position && enter) pending='buy'
    if (position && exit) pending='sell'
  }

  if (!equity.every(Number.isFinite)) throw new Error('Simulated equity exceeded the numeric range.')
  const last = rows[end - 1]
  return {
    equity, trades, ambiguousBars, endingCash: cash,
    openPosition: position ? { ...position, mark: last.close, markedAt: last.closeTime } : null,
    pendingAtEnd: pending ?? null,
    ...(funding?{fundingPnl:totalFunding,fundingEvents,openFundingPnl:accrued}:{}),
  }
}

function summarize(equity, capital) {
  let peak = capital
  let maxDrawdown = 0
  for (const value of equity) {
    if (!Number.isFinite(value)) throw new Error('Portfolio equity exceeded the numeric range.')
    peak = Math.max(peak, value)
    maxDrawdown = Math.max(maxDrawdown, 1 - value / peak)
  }
  const endingEquity = equity.at(-1)
  const totalReturn = endingEquity / capital - 1
  if (!Number.isFinite(totalReturn)) throw new Error('Portfolio return exceeded the numeric range.')
  return { endingEquity, totalReturn, maxDrawdown }
}

function evaluate(history, settings, window, candidate) {
  const allocation = settings.capital / history.assets.length
  const warmupStart = window.start - WARMUP_BARS
  const range = { start: WARMUP_BARS, end: window.end - warmupStart }
  const equity = Array(window.end - window.start).fill(0)
  const assets = history.assets.map(({ coin, rows, funding }) => {
    const sample = rows.slice(warmupStart, window.end)
    const averages = candidate && calculateIndicator(sample, candidate.strategy, ['SMA','EMA'].includes(candidate.strategy)?candidate.parameters:[candidate.parameters[1]], history.interval)
    let sleeve
    try {
      sleeve = simulateSleeve(sample, settings, allocation, range, averages, candidate?.strategy,settings.fundingMode==='hourly'&&!isSpotMarket(coin)?funding.slice(warmupStart,window.end):undefined)
    } catch (error) {
      throw new Error(`${coin}: ${error.message}`, { cause: error })
    }
    const { equity: values, ...account } = sleeve
    values.forEach((value, i) => { equity[i] += value })
    return { coin, ...summarize(values, allocation), ...account }
  })
  return { ...summarize(equity, settings.capital), equity, assets }
}

// Carry state across adjacent OOS windows; the preceding window's pending
// close signal fills at the next open even if the selected strategy changes.
// Each new strategy's indicators use only its own causal warm-up and test bars.
function continuousOos(history,settings,selections){
 const start=WARMUP_BARS+settings.trainBars,end=start+selections.length*settings.testBars;
 const allocation=settings.capital/history.assets.length;
 function simulate(benchmark){
  const equity=Array(end-start).fill(0);
  const assets=history.assets.map(({coin,rows,funding})=>{
   let signals;
   if(!benchmark){
    signals=Array(end);
    for(const [j,c] of selections.entries()){
     const a=start+j*settings.testBars,b=a+settings.testBars,w=a-WARMUP_BARS;
     const sample=rows.slice(w,b),params=['SMA','EMA'].includes(c.strategy)?c.parameters:[c.parameters[1]];
     const values=calculateIndicator(sample,c.strategy,params,history.interval);
     for(let i=a;i<b;i++)signals[i]=strategySignal(c.strategy,values[i-w-1],values[i-w],rows[i]);
    }
   }
   const {equity:values,...account}=simulateSleeve(rows,settings,allocation,{start,end},signals,signals?i=>signals[i]:undefined,settings.fundingMode==='hourly'&&!isSpotMarket(coin)?funding:undefined);
   values.forEach((v,i)=>equity[i]+=v);
   return {coin,...summarize(values,allocation),...account};
  });
  return {...summarize(equity,settings.capital),equity,assets};
 }
 const rows=history.assets[0].rows;
 return {firstOpen:rows[start].timestamp,lastClose:rows[end-1].closeTime,bars:end-start,policy:'Carry cash, positions, accrued funding and pending next-open signals across adjacent OOS windows; no rebalance or forced exit at parameter changes.',strategy:simulate(false),benchmark:simulate(true)};
}

export function runWalkForward(history, settings) {
  validateSettings(settings)
  if(settings.continuous!==undefined&&typeof settings.continuous!=='boolean')throw Error('Invalid continuous mode');
  const fundingMode=settings.fundingMode??'off'
  if(!['off','hourly'].includes(fundingMode))throw Error('Invalid funding mode')
  if(fundingMode==='hourly'&&(history.interval!==3600000||history.assets.some(a=>!isSpotMarket(a.coin)&&(!a.fundingSha256||a.funding?.length!==a.rows.length||a.funding.some((f,i)=>f.timestamp!==a.rows[i].timestamp||!Number.isFinite(f.rate)||Math.abs(f.rate)>1||!Number.isFinite(f.markPrice)||f.markPrice<=0)))))throw Error('Complete explicit hourly funding history is required for every perpetual asset')
  const { trainBars, testBars, strategyFamily = 'SMA' } = settings
  const candidates = candidatesFor(strategyFamily)
  const foldCount = Math.floor((history.length - WARMUP_BARS - trainBars) / testBars)
  if (foldCount < 1) throw new Error(`Provide at least ${WARMUP_BARS + trainBars + testBars} common bars.`)
  if (foldCount > MAX_FOLDS) throw new Error(`Use longer windows to limit research to ${MAX_FOLDS} folds.`)

  const rows = history.assets[0].rows
  const dates = ({ start, end }) => ({ firstOpen: rows[start].timestamp, lastClose: rows[end - 1].closeTime })
  const selections = []
  const folds = []

  for (let i = 0; i < foldCount; i++) {
    const fold = i + 1
    const start = WARMUP_BARS + i * testBars
    const train = { start, end: start + trainBars }
    const test = { start: train.end, end: train.end + testBars }
    const scores = candidates.map(candidate => ({
      ...candidate, totalReturn: evaluate(history, settings, train, candidate).totalReturn,
    }))
    const { strategy, parameters } = scores.reduce((best, score) => score.totalReturn > best.totalReturn ? score : best)
    selections.push({ fold, train: dates(train), strategy, parameters, scores })
    folds.push({
      fold, test: dates(test),
      strategy: evaluate(history, settings, test, {strategy,parameters}),
      benchmark: evaluate(history, settings, test),
    })
  }

  const mean = key => folds.reduce((sum, fold) => sum + fold[key].totalReturn / foldCount, 0)
  const strategyMeanReturn = mean('strategy')
  const benchmarkMeanReturn = mean('benchmark')
  return {
    version: PORTFOLIO_VERSION, indicatorVersion: INDICATOR_VERSION, settings: { ...settings, strategyFamily, fundingMode },
    warmupBars: WARMUP_BARS, unusedTailBars: history.length - WARMUP_BARS - trainBars - foldCount * testBars,
    allocation: settings.capital / history.assets.length,
    snapshots: history.assets.map(({ coin, id, metadata, fundingSha256 }) => ({ coin, id, metadata,...(fundingMode==='hourly'?{fundingSha256}: {}) })),
    selections, folds,
    ...(settings.continuous?{continuous:continuousOos(history,settings,selections)}:{}),
    oos: { strategyMeanReturn, benchmarkMeanReturn, meanExcessReturn: strategyMeanReturn - benchmarkMeanReturn },
  }
}
