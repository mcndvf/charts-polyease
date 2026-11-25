import {sessionWindow,validSessionZone} from './profile-session.mjs'
// Raw observed Hyperliquid trades. No price-path interpolation, inferred sides,
// or synthetic market timestamps. Synthetic prices are display-only.
export const EVENT_CHART_VERSION='2.0.0-fixed-observed'
export const ADAPTIVE_EVENT_VERSION='2.1.0-segment-adaptive'
export const LEGACY_PROFILE_VERSION='2.0.0-observed'
export const LEGACY_CIVIL_PROFILE_VERSION='2.1.0-civil-session'
export const PROFILE_VERSION='2.2.0-observed-bin-evidence'
export const CIVIL_PROFILE_VERSION='2.2.0-civil-bin-evidence'
export const eventRef=t=>t.kind==='candle-point'?JSON.stringify(['candle',t.coin,t.time,t.stage]):JSON.stringify([t.coin,t.time,t.tid])
const positive=x=>typeof x==='number'&&Number.isFinite(x)&&x>0
const order=(a,b)=>a.time-b.time||a.tid-b.tid
const sameTrade=(a,b)=>a.coin===b.coin&&a.time===b.time&&a.tid===b.tid&&a.price===b.price&&a.size===b.size&&a.side===b.side
export function canonicalTrades(input){
 if(!Array.isArray(input))throw Error('Invalid trades')
 const map=new Map()
 for(const t of input){
  if(!t||typeof t.coin!=='string'||!Number.isSafeInteger(t.time)||t.time<0||!Number.isSafeInteger(t.tid)||t.tid<0||!positive(t.price)||!positive(t.size)||![null,'A','B'].includes(t.side))throw Error('Invalid trade')
  const row={coin:t.coin,time:t.time,tid:t.tid,price:t.price,size:t.size,side:t.side}
  if(Object.hasOwn(t,'receivedAt')){if(!Number.isSafeInteger(t.receivedAt)||t.receivedAt<0)throw Error('Invalid receipt time');row.receivedAt=t.receivedAt}
  const key=eventRef(row),old=map.get(key)
  if(old&&!sameTrade(old,row))throw Error('Conflicting trade identity')
  if(!old||row.receivedAt!==undefined&&(old.receivedAt===undefined||row.receivedAt<old.receivedAt))map.set(key,row)
 }
 const out=[...map.values()].sort(order)
 if(out.some(t=>t.coin!==out[0].coin))throw Error('Mixed markets')
 return out
}
// A live segment cannot silently reorder already confirmed chart structure.
// Out-of-order events are explicitly rejected; rebuild only from a frozen input.
export function appendObserved(segment,incoming,limit=25000){
 const rows=canonicalTrades(incoming),seen=new Map(segment.trades.map(t=>[eventRef(t),t]))
 const trades=[...segment.trades];let late=segment.late??0,conflicts=segment.conflicts??0,overflow=segment.overflow??0
 for(const t of rows){
  if(trades.length&&t.coin!==trades[0].coin)throw Error('Mixed markets')
  const old=seen.get(eventRef(t))
  if(old){if(!sameTrade(old,t))conflicts++;continue}
  if(trades.length&&order(t,trades.at(-1))<=0){late++;continue}
  if(trades.length>=limit){overflow++;continue}
  seen.set(eventRef(t),t);trades.push(t)
 }
 return {...segment,trades,late,conflicts,overflow}
}
// Rotate full live observations instead of freezing at the capacity limit.
 // Each segment keeps immutable accepted input, and no inferred trade is added.
export function rotateObserved(segment,incoming,limit=25000){
 if(!Number.isSafeInteger(limit)||limit<1||segment.trades.length>limit||incoming.length>limit)throw Error('Invalid observation capacity')
 const next=appendObserved(segment,incoming,limit*2)
 if(next.trades.length<=limit)return {current:next,completed:null}
 return {completed:{...next,trades:next.trades.slice(0,limit)},current:{...segment,trades:next.trades.slice(limit),late:0,conflicts:0,overflow:0,rollover:true}}
}
export async function tradeSnapshot(trades,coverage={},profileVersion=PROFILE_VERSION){
 if(![PROFILE_VERSION,LEGACY_PROFILE_VERSION].includes(profileVersion))throw Error('Unsupported snapshot profile version')
 const payload={schema:'charts.observed_trades.v2',algorithmVersion:EVENT_CHART_VERSION,profileVersion,coverage,trades:canonicalTrades(trades)}
 const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)))),x=>x.toString(16).padStart(2,'0')).join('')
 return {...payload,sha256}
}
const id=(mode,t,n=0)=>t.kind==='candle-point'?JSON.stringify([mode,'candle',t.coin,t.time,t.stage,n]):JSON.stringify([mode,t.coin,t.time,t.tid,n])
const bar=(mode,t,n,open,high,low,close,confirmed,sourceRefs,extra={})=>({id:id(mode,t,n),timestamp:t.time,open,high,low,close,confirmed,sourceRefs,algorithmVersion:EVENT_CHART_VERSION,...extra})
function grid(box,tickSize){
 if(!positive(box)||!positive(tickSize))throw Error('Invalid box or tick size')
 const ticks=Math.round(box/tickSize)
 if(!Number.isSafeInteger(ticks)||ticks<1||Math.abs(box/tickSize-ticks)>1e-7)throw Error('Box must be a multiple of tick size')
 const units=p=>{const u=Math.round(p/tickSize);if(!Number.isSafeInteger(u)||Math.abs(p/tickSize-u)>Math.max(1e-7,Math.abs(u)*Number.EPSILON*4))throw Error('Price is outside configured tick grid');return u}
 const price=u=>Number((u*tickSize).toPrecision(15))
 return {ticks,units,price}
}
export function eventBars(input,options={}){return eventBarsCore(canonicalTrades(input),options)}
function eventBarsCore(trades,{mode='tick',count=100,box=1,tickSize=0.01,reversal=3,lineCount=3}={}){
 const out=[]
 if(!['tick','renko','range','kagi','pnf','linebreak'].includes(mode))throw Error('Invalid event chart type')
 if(!Number.isInteger(count)||count<1||count>10000||!Number.isInteger(reversal)||reversal<1||reversal>100||!Number.isInteger(lineCount)||lineCount<1||lineCount>100)throw Error('Invalid chart parameters')
 const push=x=>{if(out.length>=50000)throw Error('Chart output limit; increase box size or use fewer observations');out.push(x)}
 if(!trades.length)return out
 if(mode==='tick'){
  for(let i=0;i<trades.length;i+=count){
   const group=trades.slice(i,i+count),first=group[0],last=group.at(-1)
   push(bar(mode,first,0,first.price,Math.max(...group.map(t=>t.price)),Math.min(...group.map(t=>t.price)),last.price,group.length===count,group.map(eventRef),{endTime:last.time,volume:group.reduce((a,t)=>a+t.size,0),count:group.length}))
  }
  return out
 }
 if(mode==='linebreak'){
  let last=trades[0].price,direction=0,refs=[eventRef(trades[0])]
  for(const t of trades.slice(1)){
   refs.push(eventRef(t))
   const next=Math.sign(t.price-last)
   if(!next)continue
   const tail=out.slice(-lineCount)
   if(direction&&next!==direction&&(next>0?t.price<=Math.max(...tail.map(x=>x.high)):t.price>=Math.min(...tail.map(x=>x.low))))continue
   push(bar(mode,t,0,last,Math.max(last,t.price),Math.min(last,t.price),t.price,true,refs,{direction:next}))
   direction=next;last=t.price;refs=[]
  }
  const t=trades.at(-1)
  if(refs.length)push(bar(mode,t,1,last,Math.max(last,t.price),Math.min(last,t.price),t.price,false,refs))
  return out
 }
 const {ticks:b,units,price}=grid(box,tickSize)
 let anchor=units(trades[0].price),direction=0,refs=[eventRef(trades[0])]
 if(mode==='renko'||mode==='pnf')anchor=Math.floor(anchor/b)*b
 let o=anchor,h=anchor,l=anchor,leg=null
 for(const t of trades.slice(1)){
  const u=units(t.price),ref=eventRef(t);refs.push(ref);let ordinal=0
  if(mode==='renko'){
   let dir=Math.sign(u-anchor)
   if(dir&&direction&&dir!==direction){
    if(Math.abs(u-anchor)<2*b)continue
    const from=anchor+dir*b,to=anchor+dir*2*b
    push(bar(mode,t,ordinal++,price(from),price(Math.max(from,to)),price(Math.min(from,to)),price(to),true,refs,{direction:dir,synthetic:true}))
    anchor=to;direction=dir;refs=[ref]
   }
   while(dir&&Math.abs(u-anchor)>=b){
    const from=anchor,to=anchor+dir*b
    push(bar(mode,t,ordinal++,price(from),price(Math.max(from,to)),price(Math.min(from,to)),price(to),true,refs,{direction:dir,synthetic:true}))
    anchor=to;direction=dir;refs=[ref]
   }
  }else if(mode==='range'){
   // Close at the first boundary reachable in the observed price jump.
   // Intermediate boundaries are explicitly synthetic, not actual trade fills.
   while(u>=l+b||u<=h-b){
    const up=u>=l+b,to=up?l+b:h-b
    const high=up?to:h,low=up?l:to
    push(bar(mode,t,ordinal++,price(o),price(high),price(low),price(to),true,refs,{direction:up?1:-1,synthetic:true}))
    o=h=l=to;refs=[ref]
   }
   h=Math.max(h,u);l=Math.min(l,u)
  }else{
   // Kagi legs and P&F columns stay provisional until a qualifying reversal.
   // P&F quantizes each column to its fixed box grid.
   const level=mode==='pnf'?Math.floor(u/b)*b:u,threshold=b*(mode==='pnf'?reversal:1)
   if(!leg){
    if(Math.abs(level-anchor)<b)continue
    direction=Math.sign(level-anchor);leg={start:t,o:anchor,c:level,refs:[...refs],direction};refs=[]
   }else if(direction*(level-leg.c)>0){
    leg.c=level;leg.refs.push(...refs);refs=[]
   }else if(direction*(leg.c-level)>=threshold){
    push(bar(mode,leg.start,0,price(leg.o),price(Math.max(leg.o,leg.c)),price(Math.min(leg.o,leg.c)),price(leg.c),true,leg.refs,{direction,synthetic:true}))
    direction=-direction;const start=mode==='pnf'?leg.c+direction*b:leg.c
    leg={start:t,o:start,c:level,refs:[...refs],direction};refs=[]
   }else if(refs.length){leg.refs.push(...refs);refs=[]}
  }
 }
 const last=trades.at(-1),u=units(last.price)
 if(mode==='renko')push(bar(mode,last,50001,price(anchor),price(Math.max(anchor,u)),price(Math.min(anchor,u)),price(u),false,refs,{synthetic:true}))
 else if(mode==='range')push(bar(mode,last,50001,price(o),price(h),price(l),price(u),false,refs,{synthetic:true}))
 else if(leg)push(bar(mode,leg.start,0,price(leg.o),price(Math.max(leg.o,leg.c)),price(Math.min(leg.o,leg.c)),price(leg.c),false,[...leg.refs,...refs],{direction,synthetic:true}))
 return out
}
const binIndex=(p,w)=>{const x=p/w,n=Math.round(x);return Math.abs(x-n)<=Math.max(1e-10,Math.abs(x)*Number.EPSILON*4)?n:Math.floor(x)}
const empty=()=>({buy:0,sell:0,unknown:0,volume:0,sourceRefs:[],periods:new Set()})
function accumulate(cell,t,period){
 cell.volume+=t.size;cell.sourceRefs.push(eventRef(t));cell.periods.add(period)
 if(t.side==='B')cell.buy+=t.size;else if(t.side==='A')cell.sell+=t.size;else cell.unknown+=t.size
}
function materialize(cell,index,width){
 return {index,low:Number((index*width).toPrecision(15)),high:Number(((index+1)*width).toPrecision(15)),buy:cell.buy,sell:cell.sell,unknown:cell.unknown,volume:cell.volume,knownDelta:cell.buy-cell.sell,delta:cell.unknown?null:cell.buy-cell.sell,tpo:cell.periods.size,subperiods:[...cell.periods].sort((a,b)=>a-b),sourceRefs:cell.sourceRefs}
}
function valueArea(levels,key,fraction){
 if(!levels.length)return null
 const total=levels.reduce((s,x)=>s+x[key],0);if(!total)return null
 const midpoint=(levels[0].index+levels.at(-1).index)/2
 const poc=levels.reduce((a,b)=>b[key]>a[key]||(b[key]===a[key]&&(Math.abs(b.index-midpoint)<Math.abs(a.index-midpoint)))?b:a)
 let lo=levels.indexOf(poc),hi=lo,sum=poc[key]
 while(sum<total*fraction&&(lo>0||hi<levels.length-1)){
  const down=levels[lo-1]?.[key]??-1,up=levels[hi+1]?.[key]??-1
  if(down>=up)sum+=levels[--lo][key];else sum+=levels[++hi][key]
 }
 return {poc:poc.low,val:levels[lo].low,vah:levels[hi].high,total,included:sum}
}
function dense(map,width){
 if(!map.size)return []
 const keys=[...map.keys()],lo=Math.min(...keys),hi=Math.max(...keys)
 if(hi-lo>5000)throw Error('Too many price bins; increase bin width')
 return Array.from({length:hi-lo+1},(_,i)=>materialize(map.get(lo+i)??empty(),lo+i,width))
}
export function observedProfiles(input,{width=1,frameMs=60000,subperiodMs=1800000,sessionMs=86400000,sessionOffsetMs=0,valueAreaFraction=.7,imbalanceRatio=3,initialBalancePeriods=2,stackedCount=3,sessionZone='UTC',sessionMergeDays=1,sessionSplitMinutes=0,legacyImbalance=false}={}){
 if(!positive(width)||!Number.isSafeInteger(frameMs)||frameMs<1000||!Number.isSafeInteger(subperiodMs)||subperiodMs<1000||!Number.isSafeInteger(sessionMs)||sessionMs<subperiodMs||sessionMs%subperiodMs||frameMs>sessionMs||!Number.isSafeInteger(sessionOffsetMs)||Math.abs(sessionOffsetMs)>=sessionMs||!(valueAreaFraction>0&&valueAreaFraction<=1)||!Number.isInteger(initialBalancePeriods)||initialBalancePeriods<1||!positive(imbalanceRatio)||imbalanceRatio<1||!Number.isInteger(stackedCount)||stackedCount<1)throw Error('Invalid profile settings')
 const trades=canonicalTrades(input),sessions=new Map()
 const civil=sessionZone!=='UTC'||sessionMergeDays!==1||sessionSplitMinutes!==0
 if(civil&&(sessionMs!==86400000||!validSessionZone(sessionZone)||!Number.isInteger(sessionOffsetMs/60000)))throw Error('Invalid civil session settings')
 let window
 for(const t of trades){
  if(!window||t.time<window.start||t.time>=window.end){
   if(civil)window=sessionWindow(t.time,{zone:sessionZone,startMinutes:sessionOffsetMs/60000,mergeDays:sessionMergeDays,splitMinutes:sessionSplitMinutes})
   else {const start=Math.floor((t.time-sessionOffsetMs)/sessionMs)*sessionMs+sessionOffsetMs;window={start,end:start+sessionMs}}
  }
  const {start,end}=window
  const frame=start+Math.floor((t.time-start)/frameMs)*frameMs,sub=start+Math.floor((t.time-start)/subperiodMs)*subperiodMs,i=binIndex(t.price,width)
  if(!sessions.has(start))sessions.set(start,{start,end,levels:new Map(),frames:new Map(),initial:[]})
  const s=sessions.get(start)
  if(!s.levels.has(i))s.levels.set(i,empty())
  accumulate(s.levels.get(i),t,sub)
  if(!s.frames.has(frame))s.frames.set(frame,new Map())
  const f=s.frames.get(frame)
  if(!f.has(i))f.set(i,empty())
  accumulate(f.get(i),t,sub)
  if(sub<start+initialBalancePeriods*subperiodMs)s.initial.push(t.price)
 }
 return [...sessions.values()].map(s=>{
  const levels=dense(s.levels,width);let cvd=0,unknownCvd=0
  const frames=[...s.frames].map(([timestamp,map])=>{
   const bins=dense(map,width)
   const by=new Map(bins.map(x=>[x.index,x]))
   for(const b of bins){
    const down=by.get(b.index-1),up=by.get(b.index+1)
    const ratio=(n,d)=>n>0&&(d===0||n/d>=imbalanceRatio)
    const observed=other=>other&&(legacyImbalance||(b.sourceRefs.length>0&&other.sourceRefs.length>0))
    b.buyImbalance=observed(down)&&b.unknown===0&&down.unknown===0?ratio(b.buy,down.sell):null
    b.sellImbalance=observed(up)&&b.unknown===0&&up.unknown===0?ratio(b.sell,up.buy):null
   }
   for(const key of ['buy','sell']){
    let run=[]
    const flush=()=>{if(run.length>=stackedCount)run.forEach(b=>b[key+'Stacked']=true);run=[]}
    for(const b of bins){b[key+'Stacked']=false;if(b[key+'Imbalance'])run.push(b);else flush()}flush()
   }
   const volume=bins.reduce((v,b)=>v+b.volume,0),unknown=bins.reduce((v,b)=>v+b.unknown,0),knownDelta=bins.reduce((v,b)=>v+b.knownDelta,0)
   cvd+=knownDelta;unknownCvd+=unknown
   return {id:JSON.stringify(['footprint',trades[0].coin,timestamp]),timestamp,levels:bins,volume,unknown,knownDelta,delta:unknown?null:knownDelta,knownCvd:cvd,cvd:unknownCvd?null:cvd,volumeArea:valueArea(bins,'volume',valueAreaFraction)}
  })
  return {id:JSON.stringify(['session',trades[0].coin,s.start]),timestamp:s.start,end:s.end,levels,frames,volumeArea:valueArea(levels,'volume',valueAreaFraction),tpoArea:valueArea(levels,'tpo',valueAreaFraction),initialBalance:s.initial.length?{low:Math.min(...s.initial),high:Math.max(...s.initial)}:null,algorithmVersion:legacyImbalance?(civil?LEGACY_CIVIL_PROFILE_VERSION:LEGACY_PROFILE_VERSION):(civil?CIVIL_PROFILE_VERSION:PROFILE_VERSION),coverage:'observed only; absent bins are not proof of complete market activity'}
 })
}

// A segment's adaptive box is frozen from its first trade (percent) or the
// first contiguous sequence of fully elapsed observed buckets (ATR). ATR
// warm-up is excluded from chart construction. This is not a retroactive
// TradingView ATR rescale or an assertion of complete exchange coverage.
export function adaptiveEventBox(input,{boxMethod='fixed',box=1,boxPercent=1,atrPeriod=14,atrFrameMinutes=1,tickSize=.01}={}){
 const trades=canonicalTrades(input)
 if(!['fixed','percent','atr'].includes(boxMethod)||!positive(tickSize)||!positive(boxPercent)||!Number.isInteger(atrPeriod)||atrPeriod<1||atrPeriod>100||!Number.isInteger(atrFrameMinutes)||atrFrameMinutes<1||atrFrameMinutes>60)throw Error('Invalid adaptive box')
 if(boxMethod==='fixed')return {box,trades,method:'fixed',anchor:null}
 if(!trades.length)return null
 const quantize=v=>Number((Math.max(1,Math.round(v/tickSize))*tickSize).toPrecision(15))
 if(boxMethod==='percent')return {box:quantize(trades[0].price*boxPercent/100),trades,method:boxMethod,anchor:{referencePrice:trades[0].price,sourceRefs:[eventRef(trades[0])]}}
 const ms=atrFrameMinutes*60000,buckets=new Map()
 for(const t of trades){
  const start=Math.floor(t.time/ms)*ms
  const b=buckets.get(start)??{start,high:t.price,low:t.price,close:t.price,refs:[]}
  b.high=Math.max(b.high,t.price);b.low=Math.min(b.low,t.price);b.close=t.price;b.refs.push(eventRef(t));buckets.set(start,b)
 }
 const all=[...buckets.values()],finished=all.slice(0,-1)
 let sequence=[]
 for(const b of finished){
  if(sequence.length&&b.start-sequence.at(-1).start!==ms)sequence=[]
  sequence.push(b)
  if(sequence.length===atrPeriod+1){
   const tr=sequence.slice(1).map((r,i)=>Math.max(r.high-r.low,Math.abs(r.high-sequence[i].close),Math.abs(r.low-sequence[i].close)))
   const cutoff=b.start+ms,atr=tr.reduce((a,v)=>a+v,0)/atrPeriod
   return {box:quantize(atr),trades:trades.filter(t=>t.time>=cutoff),method:boxMethod,anchor:{atr,cutoff,sourceRefs:sequence.flatMap(x=>x.refs)}}
  }
 }
 return null
}
export function adaptiveEventBars(input,options={}){
 const {mode='tick',boxMethod='fixed'}=options
 if(boxMethod==='fixed'||!['renko','kagi','pnf'].includes(mode))return eventBars(input,options)
 const resolved=adaptiveEventBox(input,options)
 if(!resolved)return []
 return eventBars(resolved.trades,{...options,box:resolved.box}).map(r=>({...r,boxSize:resolved.box,boxMethod:resolved.method,boxAnchor:resolved.anchor,algorithmVersion:ADAPTIVE_EVENT_VERSION}))
}

// Bind the transformation settings, interval and selected output to the raw
// snapshot digest. Old v2 raw-only snapshots remain valid raw data inputs.
export async function evidenceSnapshot(snapshot,spec,interval,selected){
 const evidence={rawSha256:snapshot.sha256,spec,interval,selected}
 const evidenceSha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(evidence)))),x=>x.toString(16).padStart(2,'0')).join('')
 return {...snapshot,spec,interval,selected,evidenceSha256}
}
export async function verifySnapshotEvidence(file,snapshot){
 if(!Object.hasOwn(file,'evidenceSha256'))return false
 if(!Number.isSafeInteger(file.interval)||file.interval<=0||file.interval>604800000)throw Error('Invalid evidence interval')
 const expected=await evidenceSnapshot(snapshot,file.spec,file.interval,file.selected)
 if(file.evidenceSha256!==expected.evidenceSha256)throw Error('Snapshot transformation evidence mismatch')
 return true
}

// Candle projections are price observations, never trades. Closed candle
// timestamps and stage names identify inputs. High/low order is an explicit
// projection policy, not an observed intrabar path.
export const CANDLE_EVENT_VERSION='2.2.0-candle-projection'
export function candleEventBars(rows,{coin,interval,sourceMode='close',now=Date.now(),mode='renko',boxMethod='fixed',box=1,boxPercent=1,atrPeriod=14,tickSize=.01,...options}={}){
 if(!['close','ohlc-hl','ohlc-lh'].includes(sourceMode)||!['renko','range','kagi','pnf','linebreak'].includes(mode)||!Number.isSafeInteger(interval)||interval<=0||typeof coin!=='string')throw Error('Invalid candle projection configuration')
 const closed=rows.filter(r=>r.closeTime<now&&!r.provisional),segments=[]
 let prev=-1,segment
 for(const r of closed){
  if(!Number.isSafeInteger(r.timestamp)||r.timestamp<=prev||r.closeTime!==r.timestamp+interval-1||![r.open,r.high,r.low,r.close].every(positive)||r.high<Math.max(r.open,r.close)||r.low>Math.min(r.open,r.close))throw Error('Invalid candle projection input')
  if(!segment||r.timestamp-prev!==interval){segment=[];segments.push(segment)}
  segment.push(r);prev=r.timestamp
 }
 const out=[]
 for(const segment of segments){
  let source=segment,resolved=box,anchor=null
  const quantize=v=>Number((Math.max(1,Math.round(v/tickSize))*tickSize).toPrecision(15))
  if(['renko','kagi','pnf'].includes(mode)&&boxMethod==='percent'){
   resolved=quantize(segment[0].close*boxPercent/100);anchor={referencePrice:segment[0].close,timestamp:segment[0].timestamp}
  }else if(['renko','kagi','pnf'].includes(mode)&&boxMethod==='atr'){
   if(segment.length<=atrPeriod+1)continue
   const warm=segment.slice(0,atrPeriod+1),tr=warm.slice(1).map((r,i)=>Math.max(r.high-r.low,Math.abs(r.high-warm[i].close),Math.abs(r.low-warm[i].close)))
   const atr=tr.reduce((n,v)=>n+v,0)/atrPeriod;resolved=quantize(atr);source=segment.slice(atrPeriod+1);anchor={atr,cutoff:source[0].timestamp}
  }
  const stages=sourceMode==='close'?['close']:sourceMode==='ohlc-hl'?['open','high','low','close']:['open','low','high','close']
  const points=source.flatMap(r=>stages.map(stage=>({kind:'candle-point',coin,time:r.timestamp,stage,price:r[stage]})))
  const result=eventBarsCore(points,{...options,mode,box:resolved,tickSize})
  for(const r of result)out.push({...r,algorithmVersion:CANDLE_EVENT_VERSION,sourceMode,sourceSegment:segment[0].timestamp,projection:true,boxSize:resolved,boxMethod,boxAnchor:anchor})
  if(out.length>50000)throw Error('Chart output limit')
 }
 return out
}
export async function candleProjectionSnapshot(rows,{coin,interval,spec,capturedAt,selected=null,revisionInfo}){
 if(revisionInfo!==undefined&&(!Number.isSafeInteger(revisionInfo.revision)||revisionInfo.revision<0||typeof revisionInfo.projectionAnchor!=='string'||revisionInfo.projectionAnchor.length>512))throw Error('Invalid revision info')
 const payload={schema:'charts.candle_projection.v1',coin,interval,spec,capturedAt,rows,selected,algorithmVersion:CANDLE_EVENT_VERSION,...(revisionInfo===undefined?{}:{revisionInfo})}
 const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)))),x=>x.toString(16).padStart(2,'0')).join('')
 return {...payload,sha256}
}
export function fixedRangeVolumeProfile(input,{start,end,width=1,valueAreaFraction=.7}={}){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<start||!positive(width)||!(valueAreaFraction>0&&valueAreaFraction<=1))throw Error('Invalid range profile')
 const all=canonicalTrades(input),trades=all.filter(t=>t.time>=start&&t.time<=end),map=new Map()
 for(const t of trades){const i=binIndex(t.price,width);if(!map.has(i))map.set(i,empty());accumulate(map.get(i),t,0)}
 const levels=dense(map,width)
 return {levels,volumeArea:valueArea(levels,'volume',valueAreaFraction),tradeCount:trades.length,observedFrom:trades[0]?.time??null,observedTo:trades.at(-1)?.time??null,coverage:'observed only'}
}
