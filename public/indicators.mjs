import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {extensionDefinitions,extensionForKind,validExtensionParams,extensionFigures,calculateExtension} from './indicator-extension.mjs'
import {calculateSmc,drawSmc} from './smc.mjs'
export const INDICATOR_VERSION = '1.9.0'

const definition = (kind, title, params, max, min = 1) =>
  Object.freeze({ kind, title, params: Object.freeze(params), min, max })

const sma = definition('sma', 'SMA', [20, 50], 8)
export const indicatorDefinitions = Object.freeze({
  MA: sma,
  SMA: sma,
  EMA: definition('ema', 'EMA', [20, 50], 8),
  RSI: definition('rsi', 'RSI', [14], 8),
  MACD: definition('macd', 'MACD', [12, 26, 9], 3, 3),
  ATR: definition('atr', 'ATR', [14], 8),
  WMA: definition('wma', 'WMA', [20], 8),
  BOLL: definition('boll', 'Bollinger Bands', [20, 2], 2, 2),
  DONCHIAN: definition('donchian', 'Donchian', [20], 1),
  CCI: definition('cci', 'CCI', [20], 1),
  ROC: definition('roc', 'ROC %', [12], 1),
  OBV: definition('obv', 'OBV (segment seed 0)', [], 0, 0),
  STOCH: definition('stoch', 'Stochastic', [14, 3, 3], 3, 3),
  VWAP: definition('vwap', 'VWAP (UTC-day HLC3)', [], 0, 0),
  AO: definition('ao', 'Awesome Oscillator', [5,34], 2, 2),
  BIAS: definition('bias', 'BIAS %', [6,12,24], 8),
  BBI: definition('bbi', 'BBI', [3,6,12,24], 4, 4),
  MTM: definition('mtm', 'Momentum', [12,6], 2, 2),
  PSY: definition('psy', 'PSY %', [12,6], 2, 2),
  WR: definition('wr', 'Williams %R', [6,10,14], 8),
  DMA: definition('dma', 'DMA', [10,50,10], 3, 3),
  TRIX: definition('trix', 'TRIX', [12,9], 2, 2),
  BRAR: definition('brar', 'BRAR', [26], 1, 1),
  DMI: definition('dmi', 'DMI (chart convention)', [14,6], 2, 2),
  KDJ: definition('kdj', 'KDJ', [9,3,3], 3, 3),
  VR: definition('vr', 'Volume Ratio', [26,6], 2, 2),
  SAR: definition('sar', 'SAR (chart convention)', [2,2,20], 3, 3),
  AVP: definition('avp', 'AVP (actual turnover required)', [], 0, 0),
  PVT: definition('pvt', 'PVT (KLineChart legacy divisor)', [], 0, 0),
  CR: definition('cr', 'CR (KLineChart legacy ratio)', [26,10,20,40,60], 5, 5),
  EMV: definition('emv', 'EMV (KLineChart legacy volume scale)', [14,9], 2, 2),
  HMA: definition('hma', 'Hull MA (floor half, rounded square root)', [20], 1),
  SUPERTREND: definition('supertrend', 'Supertrend (Wilder ATR)', [10,3], 2, 2),
  ICHIMOKU: definition('ichimoku', 'Ichimoku (causal aligned cloud)', [9,26,52,26], 4, 4),
  KELTNER: definition('keltner', 'Keltner (EMA close / Wilder ATR)', [20,10,2], 3, 3),
  MFI: definition('mfi', 'Money Flow Index (HLC3 × base volume)', [14], 1),
  ADX: definition('adx', 'ADX (independent DI / ADX periods)', [14,14], 2, 2),
  VOL: definition('volume', 'Volume', [5, 10, 20], 8, 0),
  SMC: Object.freeze({kind:'smc',title:'Smart Money Concepts',params:Object.freeze([3,80,10]),min:3,max:3,types:Object.freeze([{min:2,max:10,integer:true},{min:20,max:300,integer:true},{min:1,max:100,integer:true}]),main:true,category:'Channels',source:'Independent OHLCV price-action conventions',figureTypes:Object.freeze([])}),
  ...extensionDefinitions,
})

const amount = value => Number.isInteger(value) && value >= 1 && value <= 10_000
const configFor = name => Object.hasOwn(indicatorDefinitions, name) ? indicatorDefinitions[name] : undefined

export function indicatorParams(name, params) {
  const config = configFor(name)
  if (!config) throw new Error(uiFormat`未知共享指标 ${name}`)
  const values = params ?? config.params
  if (extensionForKind(config.kind)) {
    if (!validExtensionParams(config, values)) throw new Error(uiFormat`${config.title} 参数无效`)
    return values
  }
  if (!Array.isArray(values) || values.length < config.min || values.length > config.max ||
      (config.kind==='smc'&&!(values[0]>=2&&values[0]<=10&&values[1]>=20&&values[1]<=300&&values[2]>=1&&values[2]<=100)) ||
      !values.every((v,i)=>config.kind==='boll'&&i===1?Number.isFinite(v)&&v>=1&&v<=10000:amount(v)) || (config.kind === 'macd' && values[0] >= values[1]) ||
      (config.kind === 'sar' && (values[0] > values[2] || values[1] > values[2] || values[2] > 100))) {
    throw new Error(uiFormat`${config.title} 参数无效`)
  }
  return values
}

function average(values, period, alpha) {
  let running = 0
  let count = 0
  let previous
  return values.map((value, index) => {
    if (value === undefined) {
      running = 0
      count = 0
      previous = undefined
      return undefined
    }
    if (count < period) {
      running += value
      count++
      if (count < period) return undefined
      previous = running / period
    } else if (alpha === undefined) {
      running += value - values[index - period]
      previous = running / period
    } else {
      previous += alpha * (value - previous)
    }
    return previous
  })
}

function rsiValues(closes, period) {
  const moves = closes.map((close, i) => i ? close - closes[i - 1] : undefined)
  const gains = average(moves.map(move => move === undefined ? undefined : Math.max(0, move)), period, 1 / period)
  const losses = average(moves.map(move => move === undefined ? undefined : Math.max(0, -move)), period, 1 / period)
  return gains.map((gain, i) => {
    const loss = losses[i]
    if (gain === undefined) return undefined
    if (loss === 0) return gain === 0 ? 50 : 100
    return 100 - 100 / (1 + gain / loss)
  })
}

function weighted(values,n){
  return values.map((_,i)=>{
    if(i+1<n)return undefined
    const window=values.slice(i-n+1,i+1)
    return window.every(Number.isFinite)?window.reduce((a,b,j)=>a+b*(j+1),0)/(n*(n+1)/2):undefined
  })
}
function ranges(rows){
 return rows.map((r,i)=>i?Math.max(r.high-r.low,Math.abs(r.high-rows[i-1].close),Math.abs(r.low-rows[i-1].close)):r.high-r.low)
}
function midpointRange(rows,n){
 return rows.map((_,i)=>{
  if(i+1<n)return undefined
  const w=rows.slice(i-n+1,i+1)
  return (Math.max(...w.map(x=>x.high))+Math.min(...w.map(x=>x.low)))/2
 })
}
function calculateSegment(rows, kind, params) {
  if(kind==='smc')return calculateSmc(rows,params)
  const extension=extensionForKind(kind)
  if(extension)return calculateExtension(rows,extension,params)
  const result = rows.map(() => ({}))
  const closes = rows.map(row => row.close)
  const volumes = rows.map(row => row.volume)
  if(kind==='hma'){
    const n=params[0],half=weighted(closes,Math.max(1,Math.floor(n/2))),full=weighted(closes,n)
    return weighted(full.map((v,i)=>v===undefined?undefined:2*half[i]-v),Math.max(1,Math.round(Math.sqrt(n)))).map(p0=>({p0}))
  }
  if(kind==='keltner'){
    const [n,m,k]=params,mid=average(closes,n,2/(n+1)),atr=average(ranges(rows),m,1/m)
    return rows.map((_,i)=>mid[i]===undefined||atr[i]===undefined?{}:{middle:mid[i],upper:mid[i]+k*atr[i],lower:mid[i]-k*atr[i]})
  }
  if(kind==='supertrend'){
    const [n,k]=params,atr=average(ranges(rows),n,1/n)
    let upper,lower,direction=-1
    return rows.map((r,i)=>{
      if(atr[i]===undefined)return {}
      const mid=(r.high+r.low)/2,u=mid+k*atr[i],l=mid-k*atr[i]
      if(upper===undefined){upper=u;lower=l}
      else{
        const previous=rows[i-1].close
        upper=u<upper||previous>upper?u:upper
        lower=l>lower||previous<lower?l:lower
        if(direction<0&&r.close>upper)direction=1
        else if(direction>0&&r.close<lower)direction=-1
      }
      return {supertrend:direction>0?lower:upper,direction}
    })
  }
  if(kind==='ichimoku'){
    const [n,m,k,shift]=params,conversion=midpointRange(rows,n),base=midpointRange(rows,m),spanB=midpointRange(rows,k)
    const spanA=conversion.map((v,i)=>v===undefined||base[i]===undefined?undefined:(v+base[i])/2)
    // Cloud value at the current timestamp comes only from earlier data.
    // Projection and backward Chikou are deliberately not research fields.
    return rows.map((_,i)=>({conversion:conversion[i],base:base[i],cloudA:spanA[i-shift],cloudB:spanB[i-shift]}))
  }
  if(kind==='mfi'){
    const n=params[0],tp=rows.map(r=>(r.high+r.low+r.close)/3)
    const p=average(tp.map((v,i)=>i? (v>tp[i-1]?v*volumes[i]:0):undefined),n)
    const q=average(tp.map((v,i)=>i? (v<tp[i-1]?v*volumes[i]:0):undefined),n)
    return p.map((v,i)=>({p0:v===undefined?undefined:q[i]===0?(v===0?50:100):100-100/(1+v/q[i])}))
  }
  if(kind==='adx'){
    const [n,m]=params,tr=ranges(rows);tr[0]=undefined
    const plus=rows.map((r,i)=>{if(!i)return undefined;const u=r.high-rows[i-1].high,d=rows[i-1].low-r.low;return u>0&&u>d?u:0})
    const minus=rows.map((r,i)=>{if(!i)return undefined;const u=r.high-rows[i-1].high,d=rows[i-1].low-r.low;return d>0&&d>u?d:0})
    const t=average(tr,n,1/n),p=average(plus,n,1/n),q=average(minus,n,1/n)
    const di=rows.map((_,i)=>t[i]===undefined?{}:{pdi:t[i]===0?0:100*p[i]/t[i],mdi:t[i]===0?0:100*q[i]/t[i]})
    const dx=di.map(x=>x.pdi===undefined?undefined:x.pdi+x.mdi===0?0:100*Math.abs(x.pdi-x.mdi)/(x.pdi+x.mdi))
    const adx=average(dx,m,1/m)
    return di.map((x,i)=>({...x,adx:adx[i]}))
  }
  if (kind === 'macd') {
    const [fast, slow, signalPeriod] = params
    const fastValues = average(closes, fast, 2 / (fast + 1))
    const slowValues = average(closes, slow, 2 / (slow + 1))
    const macd = slowValues.map((slowValue, i) => slowValue === undefined ? undefined : fastValues[i] - slowValue)
    const signal = average(macd, signalPeriod, 2 / (signalPeriod + 1))
    return macd.map((value, i) => ({
      macd: value,
      signal: signal[i],
      histogram: signal[i] === undefined ? undefined : value - signal[i],
    }))
  }
  if (kind === 'avp') {
    // Actual quote turnover only. Never replace missing turnover with zero or HLC3.
    let turnover=0,volume=0
    return rows.map(r=>{
      if(!Number.isFinite(r.turnover)||r.turnover<0||!Number.isFinite(r.volume)||r.volume<0||(r.volume===0&&r.turnover!==0)){
        turnover=volume=0
        return {avp:undefined}
      }
      turnover+=r.turnover;volume+=r.volume
      return {avp:volume>0?turnover/volume:undefined}
    })
  }
  if (kind === 'pvt') {
    // Historical KLineChart implementation divides by previous close * volume,
    // unlike the common volume-multiplied PVT. Keep compatibility explicitly.
    let total=0
    return rows.map((r,i)=>{
      const prev=rows[i-1]?.close??r.close,den=prev*r.volume
      if(den!==0)total+=(r.close-prev)/den
      return {pvt:total}
    })
  }
  if (kind === 'cr') {
    // Preserve installed library behavior: per-bar ratio after n-bar warm-up,
    // not the conventional ratio of rolling sums. MA values are delayed.
    const raw=rows.map((r,i)=>{
      if(i+1<params[0])return undefined
      const p=rows[i-1]??r,mid=(p.high+p.close+p.low+p.open)/4
      const den=Math.max(0,mid-r.low)
      return den===0?0:100*Math.max(0,r.high-mid)/den
    })
    const smooth=params.slice(1).map(n=>({v:average(raw,n),lag:Math.ceil(n/2.5+1)}))
    return raw.map((v,i)=>({cr:v,...Object.fromEntries(smooth.map(({v,lag},j)=>['ma'+(j+1),v[i-lag]]))}))
  }
  if (kind === 'emv') {
    // The installed chart library uses raw EMV scaled by 1e8/base volume and
    // only the first period for its SMA. The second legacy parameter is inert.
    const raw=rows.map((r,i)=>{
      if(!i)return undefined
      const p=rows[i-1],range=r.high-r.low
      return r.volume===0||range===0?0:((r.high+r.low)/2-(p.high+p.low)/2)*range*1e8/r.volume
    })
    const smooth=average(raw,params[0])
    return raw.map((v,i)=>({emv:v,maEmv:smooth[i]}))
  }
  if (kind === 'brar') {
    const n=params[0]
    const ho=average(rows.map(r=>r.high-r.open),n),ol=average(rows.map(r=>r.open-r.low),n)
    const hc=average(rows.map((r,i)=>r.high-(rows[i-1]?.close??r.close)),n)
    const cl=average(rows.map((r,i)=>(rows[i-1]?.close??r.close)-r.low),n)
    return rows.map((_,i)=>ho[i]===undefined?{}:{ar:ol[i]===0?0:100*ho[i]/ol[i],br:cl[i]===0?0:100*hc[i]/cl[i]})
  }
  if (kind === 'dmi') {
    const [n,m]=params
    const tr=[],plus=[],minus=[]
    for(const [i,r] of rows.entries()){
      const prev=rows[i-1]??r,up=r.high-prev.high,down=prev.low-r.low
      tr.push(Math.max(r.high-r.low,Math.abs(r.high-prev.close),Math.abs(r.low-prev.close)))
      plus.push(up>0&&up>down?up:0);minus.push(down>0&&down>up?down:0)
    }
    const t=average(tr,n,1/n),p=average(plus,n,1/n),q=average(minus,n,1/n)
    const di=rows.map((_,i)=>t[i]===undefined?{}:{pdi:t[i]===0?0:100*p[i]/t[i],mdi:t[i]===0?0:100*q[i]/t[i]})
    // KLineChart 9.8.12 uses n (not m) for the ADX smoother; m is ADXR lag+1.
    const dx=di.map(x=>x.pdi===undefined?undefined:x.pdi+x.mdi===0?0:100*Math.abs(x.pdi-x.mdi)/(x.pdi+x.mdi))
    const adx=average(dx,n,1/n)
    return di.map((x,i)=>({...x,adx:adx[i],adxr:adx[i]===undefined||adx[i-m+1]===undefined?undefined:(adx[i]+adx[i-m+1])/2}))
  }
  if (kind === 'kdj') {
    const [n,m,k]=params
    let K=50,D=50
    return rows.map((r,i)=>{
      if(i+1<n)return {}
      const w=rows.slice(i-n+1,i+1),hi=Math.max(...w.map(x=>x.high)),lo=Math.min(...w.map(x=>x.low))
      const rsv=100*(r.close-lo)/(hi===lo?1:hi-lo)
      K=((m-1)*K+rsv)/m;D=((k-1)*D+K)/k
      return {k:K,d:D,j:3*K-2*D}
    })
  }
  if (kind === 'vr') {
    const [n,m]=params
    const direction=closes.map((v,i)=>Math.sign(v-(closes[i-1]??v)))
    const u=average(volumes.map((v,i)=>direction[i]>0?v:0),n),d=average(volumes.map((v,i)=>direction[i]<0?v:0),n),f=average(volumes.map((v,i)=>direction[i]===0?v:0),n)
    const vr=u.map((v,i)=>v===undefined?undefined:d[i]+f[i]/2===0?0:100*(v+f[i]/2)/(d[i]+f[i]/2))
    const smooth=average(vr,m)
    return vr.map((v,i)=>({vr:v,maVr:smooth[i]}))
  }
  if (kind === 'sar') {
    // Match existing KLineChart chart convention, including asymmetric reversal AF.
    const [start,step,max]=params.map(v=>v/100)
    let af=start,ep=null,up=false,sar=0
    return rows.map((r,i)=>{
      const prev=rows[Math.max(0,i-1)]
      if(up){
        if(ep===null||ep<r.high){ep=r.high;af=Math.min(af+step,max)}
        sar+=af*(ep-sar)
        if(sar>r.low){sar=ep;af=start;ep=null;up=false}
        else if(sar>Math.min(prev.low,r.low))sar=Math.min(prev.low,r.low)
      }else{
        if(ep===null||ep>r.low){ep=r.low;af=Math.min(af+step,max)}
        sar+=af*(ep-sar)
        if(sar<r.high){sar=ep;af=0;ep=null;up=true}
        else if(sar<Math.max(prev.high,r.high))sar=Math.max(prev.high,r.high)
      }
      return {sar}
    })
  }
  if (kind === 'dma') {
    const a=average(closes,params[0]),b=average(closes,params[1])
    const diff=a.map((v,i)=>v===undefined||b[i]===undefined?undefined:v-b[i])
    const signal=average(diff,params[2])
    return diff.map((v,i)=>({dma:v,ama:signal[i]}))
  }
  if (kind === 'trix') {
    const [n,m]=params,alpha=2/(n+1)
    const ema=average(average(average(closes,n,alpha),n,alpha),n,alpha)
    // Preserve the built-in chart convention: first initialized triple EMA has TRIX zero.
    const raw=ema.map((v,i)=>v===undefined?undefined:ema[i-1]===undefined?0:ema[i-1]===0?undefined:100*(v-ema[i-1])/ema[i-1])
    const signal=average(raw,m)
    return raw.map((v,i)=>({trix:v,maTrix:signal[i]}))
  }
  if (kind === 'ao') {
    const midpoint=rows.map(r=>(r.high+r.low)/2)
    const a=average(midpoint,params[0]),b=average(midpoint,params[1])
    return rows.map((_,i)=>({ao:a[i]===undefined||b[i]===undefined?undefined:a[i]-b[i]}))
  }
  if (kind === 'bbi') {
    const means=params.map(n=>average(closes,n))
    return rows.map((_,i)=>{
      const values=means.map(a=>a[i])
      return {bbi:values.every(Number.isFinite)?values.reduce((a,b)=>a+b,0)/4:undefined}
    })
  }
  if (kind === 'mtm'||kind === 'psy') {
    const [n,m]=params
    // PSY retains the existing chart convention: first bar is not an up day.
    const raw=kind==='mtm'?closes.map((v,i)=>i<n?undefined:v-closes[i-n]):
      average(closes.map((v,i)=>i&&v>closes[i-1]?100:0),n)
    const smooth=average(raw,m)
    return raw.map((v,i)=>({[kind]:v,[kind==='mtm'?'maMtm':'maPsy']:smooth[i]}))
  }
  if (kind === 'obv') {
    let total = 0
    return rows.map((r,i)=>({p0: total += i ? Math.sign(r.close-rows[i-1].close)*r.volume : 0}))
  }
  if (kind === 'vwap') {
    let day, pv=0, v=0
    return rows.map(r=>{
      const d=Math.floor(r.timestamp/86400000)
      if(d!==day){day=d;pv=0;v=0}
      pv+=(r.high+r.low+r.close)/3*r.volume;v+=r.volume
      return {p0:v>0?pv/v:undefined}
    })
  }
  if (kind === 'boll' || kind === 'donchian' || kind === 'cci' || kind === 'stoch') {
    const [n,m,k]=params
    const raw=rows.map((r,i)=>{
      if(i+1<n)return {}
      const w=rows.slice(i-n+1,i+1)
      const hi=Math.max(...w.map(x=>x.high)),lo=Math.min(...w.map(x=>x.low))
      if(kind==='donchian')return {upper:hi,lower:lo,middle:(hi+lo)/2}
      if(kind==='stoch')return {raw:hi===lo?undefined:100*(r.close-lo)/(hi-lo)}
      const vals=w.map(x=>kind==='cci'?(x.high+x.low+x.close)/3:x.close)
      const mean=vals.reduce((a,b)=>a+b,0)/n
      if(kind==='cci'){
        const dev=vals.reduce((a,b)=>a+Math.abs(b-mean),0)/n
        return {p0:dev?(vals.at(-1)-mean)/(0.015*dev):undefined}
      }
      const sd=Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/n)
      return {middle:mean,upper:mean+m*sd,lower:mean-m*sd}
    })
    if(kind==='stoch'){
      const slowK=average(raw.map(x=>x.raw),m),slowD=average(slowK,k)
      return slowK.map((v,i)=>({k:v,d:slowD[i]}))
    }
    return raw
  }
  if (kind === 'volume') rows.forEach((row, i) => { result[i].volume = row.volume })
  const trueRanges = kind === 'atr' ? rows.map((row, i) => {
    const previous = rows[i - 1]?.close
    return i ? Math.max(row.high - row.low, Math.abs(row.high - previous), Math.abs(row.low - previous)) :
      row.high - row.low
  }) : null
  params.forEach((period, parameterIndex) => {
    let values
    switch (kind) {
      case 'bias': values = average(closes,period).map((v,i)=>v===undefined||v===0?undefined:100*(closes[i]-v)/v); break
      case 'wr': values = rows.map((r,i)=>{
        if(i+1<period)return undefined
        const w=rows.slice(i-period+1,i+1),hi=Math.max(...w.map(x=>x.high)),lo=Math.min(...w.map(x=>x.low))
        return hi===lo?0:100*(r.close-hi)/(hi-lo)
      });break
      case 'wma': values = closes.map((v,i)=>i+1<period?undefined:closes.slice(i-period+1,i+1).reduce((a,b,j)=>a+b*(j+1),0)/(period*(period+1)/2)); break
      case 'roc': values = closes.map((v,i)=>i<period||closes[i-period]===0?undefined:100*(v/closes[i-period]-1)); break
      case 'sma': values = average(closes, period); break
      case 'ema': values = average(closes, period, 2 / (period + 1)); break
      case 'rsi': values = rsiValues(closes, period); break
      case 'atr': values = average(trueRanges, period, 1 / period); break
      case 'volume': values = average(volumes, period); break
    }
    values.forEach((value, i) => { result[i][`p${parameterIndex}`] = value })
  })
  return result
}

// Every value depends only on this candle and preceding candles in its
// contiguous segment. Undefined fields represent warm-up.
export function calculateIndicator(rows, name, params, interval) {
  const { kind } = configFor(name) ?? {}
  const values = indicatorParams(name, params)
  const result = []
  let start = 0
  for (let i = 1; i <= rows.length; i++) {
    if (i === rows.length || (interval && rows[i].timestamp - rows[i - 1].timestamp !== interval)) {
      for (const row of calculateSegment(rows.slice(start, i), kind, values)) result.push(row)
      start = i
    }
  }
  return result
}

// Canvas legend labels follow the interface language; abbreviations (MACD, K, D, J …) stay as is.
const LEGEND_WORDS={signal:'信号线',histogram:'柱状图',upper:'上轨',middle:'中轨',lower:'下轨',conversion:'转换线',base:'基准线',cloudA:'先行带A',cloudB:'先行带B'}
const legendWord=key=>uiText(LEGEND_WORDS[key]??key)
function figures(kind, params) {
  if(kind==='smc')return []
  const extension=extensionForKind(kind)
  if(extension)return extensionFigures(extension)
  if (['avp','pvt','cr','emv'].includes(kind)) return ({avp:['avp'],pvt:['pvt'],cr:['cr','ma1','ma2','ma3','ma4'],emv:['emv','maEmv']})[kind].map(key=>({key,title:key+': ',type:'line'}))
  if (kind === 'supertrend') return [{key:'supertrend',title:'ST: ',type:'line'},{key:'direction',title:uiText('方向')+': ',type:'none'}]
  if (kind === 'ichimoku') return ['conversion','base','cloudA','cloudB'].map(key=>({key,title:legendWord(key)+': ',type:'line'}))
  if (kind === 'adx') return ['pdi','mdi','adx'].map(key=>({key,title:key+': ',type:'line'}))
  if (kind === 'sar') return [{key:'sar',title:'SAR: ',type:'circle'}]
  if (['brar','dmi','kdj','vr'].includes(kind)) return ({brar:['br','ar'],dmi:['pdi','mdi','adx','adxr'],kdj:['k','d','j'],vr:['vr','maVr']})[kind].map(key=>({key,title:key+': ',type:'line'}))
  if (kind === 'dma'||kind === 'trix') return (kind==='dma'?['dma','ama']:['trix','maTrix']).map(key=>({key,title:key+': ',type:'line'}))
  if (kind === 'ao') return [{key:'ao',title:'AO: ',type:'bar',baseValue:0}]
  if (kind === 'bbi') return [{key:'bbi',title:'BBI: ',type:'line'}]
  if (kind === 'mtm'||kind === 'psy') return [kind,kind==='mtm'?'maMtm':'maPsy'].map(key=>({key,title:key+': ',type:'line'}))
  if (kind === 'macd') return [
    { key: 'macd', title: 'MACD: ', type: 'line' },
    { key: 'signal', title: legendWord('signal')+': ', type: 'line' },
    { key: 'histogram', title: legendWord('histogram')+': ', type: 'bar', baseValue: 0 },
  ]
  if (kind === 'boll' || kind === 'donchian' || kind === 'keltner') return ['upper','middle','lower'].map(key=>({key,title:legendWord(key)+': ',type:'line'}))
  if (kind === 'stoch') return ['k','d'].map(key=>({key,title:key.toUpperCase()+': ',type:'line'}))
  if (kind === 'obv' || kind === 'vwap') return [{key:'p0',title:kind.toUpperCase()+': ',type:'line'}]
  const lines = params.map((period, i) => ({ key: `p${i}`, title: `${period}: `, type: 'line' }))
  if (kind === 'volume') lines.unshift({ key: 'volume', title: uiText('成交量')+': ', type: 'bar', baseValue: 0 })
  return lines
}

// Alert and chart use precisely the same output names.
export function indicatorFields(name, params) {
  if (name === 'close') return ['close']
  if (name === 'SMC') return []
  const config = configFor(name)
  const values = indicatorParams(name, params)
  return figures(config.kind, values).map(f=>f.key)
}

export function chartIndicator(setting, strict = false) {
  const config = configFor(setting.name)
  if (!config) {
    if (strict && !setting.calcParams?.every(amount)) throw new Error(uiText('指标参数无效'))
    return setting.name === 'KLINE_SMA' ? { ...setting, name: 'SMA' } : setting
  }
  let calcParams
  try { calcParams = indicatorParams(setting.name, setting.calcParams) } catch (error) {
    if (strict) throw error
    calcParams = config.params
  }
  return { name: `PE_${config.kind.toUpperCase()}`, calcParams: [...calcParams], extendData: setting.interval }
}

export function registerSharedIndicators(klinecharts) {
  for (const name of Object.keys(indicatorDefinitions).filter(n=>n!=='MA')) {
    const { kind, title, params } = configFor(name)
    klinecharts.registerIndicator({
      name: `PE_${kind.toUpperCase()}`,
      shortName: title,
      calcParams: [...params],
      precision: kind === 'volume' ? 2 : 6,
      shouldFormatBigNumber: kind === 'volume',
      figures: figures(kind, params).filter(f=>f.type!=='none'),
      ...(kind==='smc'?{series:'price',draw:drawSmc}:{}),
      regenerateFigures: settings => figures(kind, settings).filter(f=>f.type!=='none'),
      calc: (rows, indicator) => calculateIndicator(rows, name, indicator.calcParams, indicator.extendData),
    })
  }
}

// Workspaces may mount multiple independently configured instances of the same
// shared indicator. The alias changes only presentation, not alert/research math.
export function instanceIndicatorRows(rows,name,params,interval,source='displayed'){
 const input=source==='raw'?rows.map(row=>row.rawCandle??row):rows
 if(name==='SMC'){
  const now=Date.now(),last=input.at(-1),forming=last&&(last.provisional||Number.isFinite(interval)&&last.timestamp+interval>now)
  const result=calculateIndicator(forming?input.slice(0,-1):input,name,params,interval)
  if(forming)result.push({zones:result.at(-1)?.zones??[]})
  return result
 }
 if(name!=='KLINE_SMA')return calculateIndicator(input,name,params,interval)
 const [n,m]=params??[12,2]
 if(!amount(n)||!amount(m)||m>n+1)throw Error(uiText('KLine SMA 参数无效'))
 let sum=0,sma=0
 return input.map((r,i)=>{sum+=r.close;if(i<n-1)return {};sma=i===n-1?sum/n:(r.close*m+sma*(n-m+1))/(n+1);return {sma}})
}
export function registerSharedInstance(k,name,alias,{interval,source='displayed',onCalc}={}){
 const config=configFor(name)
 if(!config&&name!=='KLINE_SMA')throw Error(uiText('未知指标 ')+name)
 const kind=config?.kind,params=config?.params??[12,2]
 k.registerIndicator({name:alias,shortName:uiText(config?.title??'KLine SMA')+(source==='raw'?' · '+uiText('原始'):''),calcParams:[...params],
  precision:kind==='volume'?2:6,shouldFormatBigNumber:kind==='volume',
  figures:kind?figures(kind,params).filter(f=>f.type!=='none'):[{key:'sma',title:'SMA: ',type:'line'}],
  ...(kind==='smc'?{series:'price',draw:drawSmc}:{}),
  ...(kind?{regenerateFigures:p=>figures(kind,p).filter(f=>f.type!=='none')}:{}),
  calc:(rows,indicator)=>{try{const result=instanceIndicatorRows(rows,name,indicator.calcParams,interval,source);if(rows.length)onCalc?.(result,null);return result}catch(e){if(rows.length)onCalc?.(null,e);throw e}}})
}
