import { calculateIndicator } from '../indicators.mjs'

export const fixtureScript = `//@version=6
indicator("PolyEase fixture")
plot(ta.sma(close, 3), "SMA")
plot(ta.rsi(close, 3), "RSI")`

export function verifyFixture(dataset, plots) {
  const tolerance = 1e-8
  const { rows } = JSON.parse(dataset)
  return ['SMA', 'RSI'].map(name => {
    const points = plots.find(plot => plot.title === name)?.points
    const expected = calculateIndicator(rows, name, [3], 60_000)
    let maxError = 0
    let mismatches = 0

    expected.forEach(({ p0 }, index) => {
      const point = points?.[index]
      if (point?.timestamp !== rows[index].timestamp) {
        mismatches++
        return
      }
      if (p0 === undefined ? point.value !== null : !Number.isFinite(point.value)) {
        mismatches++
        return
      }
      if (p0 !== undefined) {
        const delta = Math.abs(point.value - p0)
        maxError = Math.max(maxError, delta)
        if (delta > tolerance) mismatches++
      }
    })
    mismatches += Math.max(0, (points?.length ?? 0) - expected.length)
    return { name, passed: mismatches === 0, bars: expected.length, mismatches, maxError, tolerance }
  })
}

export const extendedCases = Object.freeze([
  ['SMA','ta.sma(close,3)','p0',[3]],
  ['RSI','ta.rsi(close,3)','p0',[3]],
  ['WMA','ta.wma(close,3)','p0',[3]],
  ['EMA','ta.ema(close,3)','p0',[3]],
  ['ATR','ta.atr(3)','p0',[3]],
  ['ROC','ta.roc(close,3)','p0',[3]],
  ['CCI','ta.cci(hlc3,3)','p0',[3]],
  ['BOLL upper','ta.sma(close,3)+2*ta.stdev(close,3)','upper',[3,2],'BOLL'],
  ['DONCHIAN upper','ta.highest(high,3)','upper',[3],'DONCHIAN'],
  ['STOCH K','ta.sma(ta.stoch(close,high,low,3),1)','k',[3,1,1],'STOCH']
])
export const extendedFixtureScript='//@version=6\nindicator("PolyEase extended fixture")\n'+extendedCases.map(([title,expression])=>'plot('+expression+', "'+title+'")').join('\n')
export function verifyExtended(dataset,plots){
 const {rows}=JSON.parse(dataset),tolerance=1e-8
 return extendedCases.map(([name,expr,field,params,algorithm=name])=>{
  const points=plots.find(p=>p.title===name)?.points
  const expected=calculateIndicator(rows,algorithm,params,60000)
  let mismatches=0,maxError=0
  for(const [i,value] of expected.entries()){
   const point=points?.[i],v=value[field]
   if(point?.timestamp!==rows[i].timestamp||(v===undefined?point.value!==null:!Number.isFinite(point.value))){mismatches++;continue}
   if(v!==undefined){const delta=Math.abs(point.value-v);maxError=Math.max(maxError,delta);if(delta>tolerance)mismatches++}
  }
  mismatches+=Math.max(0,(points?.length??0)-expected.length)
  return {name,passed:mismatches===0,bars:rows.length,mismatches,maxError,tolerance}
 })
}
