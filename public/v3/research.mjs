import {periods,evaluateRule,transition,ENGINE_VERSION,confirmedBarsAsOf,validateExpression} from './rules.mjs';
export function eventStudy(events,bars,period,horizons=[4,24]){
 const interval=periods[period];if(!interval)throw Error('Invalid period');
 const byTime=new Map(bars.filter(b=>b.confirmed===true).map(b=>[b.timestamp,b]));
 return horizons.map(hours=>{
  const n=hours*3600000/interval;if(!Number.isInteger(n)||n<1)throw Error('Horizon must align with bar');
  const observations=[];
  for(const event of events){
   if(event.hit!==true)continue;
   const aligned=event.time%interval===0,start=aligned?event.time:(Math.floor(event.time/interval)+1)*interval;
   const anchor=aligned?byTime.get(start-interval)?.close:byTime.get(start)?.open;
   if(!Number.isFinite(anchor)||anchor<=0)continue;
   const window=Array.from({length:n},(_,i)=>byTime.get(start+i*interval));
   if(window.some(b=>!b||![b.close,b.low,b.high].every(Number.isFinite)))continue;
   observations.push({time:event.time,windowStart:start,anchorKind:aligned?'prior-close':'next-full-bar-open',return:window.at(-1).close/anchor-1,mae:Math.min(0,...window.map(b=>b.low/anchor-1)),mfe:Math.max(0,...window.map(b=>b.high/anchor-1))});
  }
  const values=observations.map(o=>o.return).sort((a,b)=>a-b),count=values.length;
  return {hours,count,excluded:events.filter(e=>e.hit===true).length-count,mean:count?values.reduce((a,b)=>a+b,0)/count:null,median:count?(values[Math.floor((count-1)/2)]+values[Math.floor(count/2)])/2:null,observations,kind:'forward-price-observation-not-strategy-pnl'};
 });
}

export function replayObservedRule(rule,inputs,evaluationTimes){
 if(rule.evaluationMode!=='confirmed')throw Error('Historical research requires confirmed mode');
 if(!inputs||!Array.isArray(evaluationTimes)||evaluationTimes.length>5000||evaluationTimes.some((t,i)=>!Number.isSafeInteger(t)||(i>0&&t<=evaluationTimes[i-1])))throw Error('Invalid observed evaluation timeline');
 const events=[],evaluations=[],coverage={evaluated:0,unknown:0,matched:0,first:evaluationTimes[0]??null,last:evaluationTimes.at(-1)??null};
 let previous=null;
 for(const time of evaluationTimes){
  const e=evaluateRule(rule,inputs,time),state=transition(previous,e.hit);coverage.evaluated++;if(e.hit===null)coverage.unknown++;if(e.hit===true)coverage.matched++;
  evaluations.push({time,hit:e.hit,state});if(state==='entered')events.push({...e,state});previous=e.hit;
 }
 return {events,coverage,evaluations};
}

// Explicit fixed-hold, fixed-notional simulation. No implied exit or funding.
export function simulateSignals(events,bars,period,{holdBars,notional,feeBps,slippageBps,side}){
 const interval=periods[period];
 if(!interval||!Number.isInteger(holdBars)||holdBars<1||holdBars>5000||!Number.isFinite(notional)||notional<=0||![feeBps,slippageBps].every(x=>Number.isFinite(x)&&x>=0&&x<=1000)||!['long','short'].includes(side))throw Error('Invalid simulation settings');
 const rows=new Map(bars.filter(b=>b.confirmed===true).map(b=>[b.timestamp,b]));
 const trades=[];let available=0,excluded=0;
 const direction=side==='long'?1:-1,fee=feeBps/10000,slip=slippageBps/10000;
 for(const event of [...events].sort((a,b)=>a.time-b.time)){
  if(event.hit!==true)continue;
  // Strictly later open: the observed signal may have arrived after the boundary.
  const entryAt=(Math.floor(event.time/interval)+1)*interval,exitAt=entryAt+holdBars*interval;
  if(entryAt<available){excluded++;continue}
  const window=Array.from({length:holdBars+1},(_,i)=>rows.get(entryAt+i*interval));
  if(window.some(r=>!r||!Number.isFinite(r.open)||r.open<=0)){excluded++;continue}
  const entry=window[0].open*(1+direction*slip),exit=window.at(-1).open*(1-direction*slip),quantity=notional/entry;
  const beforeFunding=direction*(exit-entry)*quantity-fee*quantity*(entry+exit);
  trades.push({signalAt:event.time,entryAt,exitAt,entry,exit,quantity,beforeFunding,fees:fee*quantity*(entry+exit),slippageCost:quantity*(Math.abs(entry-window[0].open)+Math.abs(exit-window.at(-1).open))});
  available=exitAt;
 }
 let cumulative=0,peak=0,drawdown=0;for(const trade of trades){cumulative+=trade.beforeFunding;peak=Math.max(peak,cumulative);drawdown=Math.max(drawdown,peak-cumulative)}
 return {kind:'fixed-hold-simulation',realizedMaxDrawdownUSD:drawdown,expectancyBeforeFunding:trades.length?cumulative/trades.length:null,winRateBeforeFunding:trades.length?trades.filter(t=>t.beforeFunding>0).length/trades.length:null,totalFees:trades.reduce((sum,t)=>sum+t.fees,0),totalSlippageCost:trades.reduce((sum,t)=>sum+t.slippageCost,0),settings:{holdBars,notional,feeBps,slippageBps,side},count:trades.length,excluded,realizedBeforeFunding:trades.reduce((s,t)=>s+t.beforeFunding,0),netAfterFunding:null,fundingStatus:'not-included; historical settlement evidence required',trades};
}

export function replayFrame(rule,inputs,time){
 if(rule.evaluationMode!=='confirmed')throw Error('Historical replay requires confirmed mode');
 if(!Number.isSafeInteger(time))throw Error('Invalid replay time');
 const bars={};
 for(const [period,rows] of Object.entries(inputs.bars??{})){
  if(!Object.hasOwn(periods,period)||!Array.isArray(rows))throw Error('Invalid series');
  bars[period]=confirmedBarsAsOf(rows,periods[period],time);
 }
 return {time,bars,evaluation:evaluateRule(rule,inputs,time)};
}


// One rule, one fixed timeline. Baseline is every evaluable decision time,
// not a market or a strategy selected after inspecting performance.
export function compareObservedWindows(replay,bars,period,{cutoff=null,horizons=[4,24]}={}){
 const step=periods[period];if(!step)throw Error('Invalid period');
 if(!Array.isArray(horizons)||!horizons.length||horizons.some(h=>!Number.isFinite(h)||h<=0))throw Error('Invalid horizons');
 const compatible=horizons.filter(h=>Number.isInteger(h*3600000/step)&&h*3600000>=step),excludedHorizons=horizons.filter(h=>!compatible.includes(h));
 if(cutoff!==null&&(!Number.isSafeInteger(cutoff)||cutoff<=replay.coverage.first||cutoff>replay.coverage.last))throw Error('Cutoff must be within observed timeline');
 const ranges=cutoff===null?[{name:'full',from:null,to:null}]:[{name:'earlier',from:null,to:cutoff},{name:'later',from:cutoff,to:null}];
 const result=ranges.map(range=>{
  const eligible=e=> (range.from===null||e.time>=range.from)&&(range.to===null||e.time<range.to);
  const sample=replay.events.filter(eligible),base=replay.evaluations.filter(e=>e.hit!==null&&eligible(e)).map(e=>({...e,hit:true}));
  return {...range,decisionCount:replay.evaluations.filter(eligible).length,signalCount:sample.length,windows:compatible.map(hours=>{
   // Earlier outcomes must finish by cutoff; exclude training-window boundary leakage.
   const outcomeBars=range.to===null?bars:bars.filter(b=>b.timestamp+step<=range.to);
   const signal=eventStudy(sample,outcomeBars,period,[hours])[0],benchmark=eventStudy(base,outcomeBars,period,[hours])[0];
   function stats(observations){
    const values=observations.map(x=>x.return).sort((a,b)=>a-b);
    const quantile=p=>values.length?values[Math.floor((values.length-1)*p)]:null;
    return {p10:quantile(.1),p90:quantile(.9),positiveRate:values.length?values.filter(x=>x>0).length/values.length:null,meanMAE:values.length?observations.reduce((s,x)=>s+x.mae,0)/values.length:null};
   }
   return {hours,signal:{...signal,...stats(signal.observations)},benchmark:{...benchmark,...stats(benchmark.observations)},meanDifference:signal.count&&benchmark.count?signal.mean-benchmark.mean:null};
  })};
 });
 return {kind:'descriptive-forward-price-observations',benchmark:'all evaluable decision times in same window, including matched; overlapping observations not independent',cutoff,excludedHorizons:excludedHorizons.map(hours=>({hours,reason:'not aligned with outcome period'})),validation:'retrospective chronological split, not proof of prospective out-of-sample performance',ranges:result};
}


// Independent entry/exit rules, single-position simulation using only observed decisions.
// Fills are retrospective next-open estimates, recognized only when the bar is actually available.
export function simulateObservedStrategy(entryRule,inputs,times,period,settings){
 const {exitExpression,holdBars,notional,feeBps,slippageBps,side,initialEquity,sizeMode='fixed',equityPct=10}=settings;
 const step=periods[period];
 if(!step||!Number.isSafeInteger(holdBars)||holdBars<1||holdBars>5000||!Number.isFinite(initialEquity)||initialEquity<=0||!Number.isFinite(notional)||notional<=0||!Number.isFinite(equityPct)||equityPct<=0||equityPct>100||!['fixed','equity'].includes(sizeMode)||!['long','short'].includes(side)||![feeBps,slippageBps].every(x=>Number.isFinite(x)&&x>=0&&x<=1000))throw Error('Invalid strategy settings');
 validateExpression(exitExpression);
 const exitRule={...entryRule,expression:exitExpression};
 const replay=replayObservedRule(entryRule,inputs,times),entries=new Set(replay.events.map(e=>e.time));
 const source=inputs.bars?.[period]??[],direction=side==='long'?1:-1,fee=feeBps/10000,slip=slippageBps/10000;
 const first=new Map();
 for(const b of source){
  if(b.confirmed!==true||!Number.isSafeInteger(b.timestamp)||b.timestamp%step||!Number.isSafeInteger(b.availableAt)||b.availableAt<b.timestamp+step||!Number.isFinite(b.open)||b.open<=0)continue;
  const prior=first.get(b.timestamp);
  if(!prior||b.availableAt<prior.availableAt)first.set(b.timestamp,b);
  else if(b.availableAt===prior.availableAt&&b.open!==prior.open)throw Error('conflicting_execution_bar');
 }
 let equity=initialEquity,peak=equity,drawdown=0,pending=null,position=null,excluded=0,unknownExits=0,unresolved=null;
 const trades=[],next=t=>(Math.floor(t/step)+1)*step;
 for(const t of times){
  if(pending&&t>=pending.at+step){
   const b=first.get(pending.at);
   if(!b){unresolved={...pending,reason:'missing_execution_bar'};if(pending.kind==='exit')break;pending=null;excluded++}
   else if(b.availableAt<=t){
    if(pending.kind==='entry'){
     const capital=sizeMode==='equity'?equity*equityPct/100:notional;
     if(capital>equity||equity<=0){excluded++;pending=null}
     else{const entry=b.open*(1+direction*slip);position={signalAt:pending.signalAt,entryAt:pending.at,entry,rawEntry:b.open,entryKnownAt:t,quantity:capital/entry,capital};pending=null}
    }else{
     const exit=b.open*(1-direction*slip),q=position.quantity,fees=fee*q*(position.entry+exit);
     const beforeFunding=direction*(exit-position.entry)*q-fees;
     equity+=beforeFunding;peak=Math.max(peak,equity);drawdown=Math.max(drawdown,peak-equity);
     trades.push({...position,exitSignalAt:pending.signalAt,exitAt:pending.at,exitKnownAt:t,exit,reason:pending.reason,beforeFunding,fees,slippageCost:q*(Math.abs(position.entry-position.rawEntry)+Math.abs(exit-b.open)),equityAfter:equity});
     position=null;pending=null;
    }
   }
  }
  if(pending)continue;
  if(position){
   const exit=evaluateRule(exitRule,inputs,t).hit;
   if(exit===null)unknownExits++;
   if(exit===true||t>=position.entryAt+holdBars*step)pending={kind:'exit',signalAt:t,at:next(t),reason:exit===true?'exit-rule':'maximum-hold-decision'};
  }else if(entries.has(t))pending={kind:'entry',signalAt:t,at:next(t)};
 }
 const pnl=equity-initialEquity;
 return {kind:'observed-entry-exit-strategy',settings,entryCoverage:replay.coverage,count:trades.length,excluded,unknownExits,realizedBeforeFunding:pnl,realizedMaxDrawdownUSD:drawdown,endingRealizedEquityBeforeFunding:equity,returnBeforeFunding:pnl/initialEquity,winRateBeforeFunding:trades.length?trades.filter(x=>x.beforeFunding>0).length/trades.length:null,expectancyBeforeFunding:trades.length?pnl/trades.length:null,totalFees:trades.reduce((a,x)=>a+x.fees,0),totalSlippageCost:trades.reduce((a,x)=>a+x.slippageCost,0),netAfterFunding:null,fundingStatus:'not-included; historical settlement evidence required',executionModel:'next strictly later open; confirmed when first observed; no intrabar fills, leverage or forced terminal liquidation',openPosition:position,pendingOrder:pending,unresolved,trades};
}

// Predeclared rolling chronological windows, with independent position/equity state.
// This is retrospective validation, not prospective OOS or automated parameter selection.
export function compareStrategyWindows(entryRule,inputs,times,period,settings,{windowCount=3,holdVariants=[]}={}){
 if(!Number.isSafeInteger(windowCount)||windowCount<2||windowCount>10||times.length<windowCount*2||!Array.isArray(holdVariants)||holdVariants.length>4||holdVariants.some(x=>!Number.isSafeInteger(x)||x<1||x>5000))throw Error('Invalid validation windows or variants');
 const values=[...new Set([settings.holdBars,...holdVariants])];
 const variants=values.map(holdBars=>{
  const windows=Array.from({length:windowCount},(_,i)=>{
   const begin=Math.floor(i*times.length/windowCount),end=Math.floor((i+1)*times.length/windowCount);
   const sample=times.slice(begin,end),r=simulateObservedStrategy(entryRule,inputs,sample,period,{...settings,holdBars});
   return {index:i,role:i===0?'earlier-reference':'later-validation',from:sample[0],to:sample.at(-1),decisions:sample.length,count:r.count,returnBeforeFunding:r.returnBeforeFunding,realizedMaxDrawdownUSD:r.realizedMaxDrawdownUSD,unknownExits:r.unknownExits,openPosition:r.openPosition,pendingOrder:r.pendingOrder,unresolved:r.unresolved,netAfterFunding:null};
  });
  return {holdBars,windows};
 });
 return {kind:'retrospective-rolling-validation',disclosure:'Fixed predeclared settings, contiguous observed decision windows, separate initial equity, no cross-boundary fills or automatic selection; no prospective OOS or funding-adjusted claim.',variants};
}

// Freeze exact input bytes, rule and parameters; hash results independently.
// Hashes prove reproducibility of supplied data, not provider authenticity.
const digest=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');
import {isSpotMarket} from '../market.mjs';
export async function researchReport(raw,rule,{cutoff=null,simulation=null,validation=null}={}){
 if(typeof raw!=='string'||raw.length>16000000)throw Error('Invalid research file');
 const data=JSON.parse(raw),identity=data.asset??data.inputs?.asset;
 if(simulation?.side==='short'&&isSpotMarket(identity))throw Error('Spot short simulation requires a margin model; not supported');
 const replay=replayObservedRule(rule,data.inputs,data.evaluationTimes),bars=data.inputs.bars?.[data.outcomePeriod]??[];
 const parameters={cutoff,simulation,...(validation?{validation}:{})};
 if(validation&&!simulation?.exitExpression)throw Error('Validation requires independent exit strategy');
 const result=simulation===null?compareObservedWindows(replay,bars,data.outcomePeriod,{cutoff}):simulation.exitExpression?simulateObservedStrategy(rule,data.inputs,data.evaluationTimes,data.outcomePeriod,simulation):simulateSignals(replay.events,bars,data.outcomePeriod,simulation);
 const report={schema:'charts.v3.research-report.v1',engineVersion:ENGINE_VERSION,inputSha256:await digest(raw),rule,parameters,asset:data.asset??data.inputs.asset??null,period:data.outcomePeriod,sourceCoverage:data.coverage??null,coverage:replay.coverage,signalCount:replay.events.length,results:result,...(validation?{validation:compareStrategyWindows(rule,data.inputs,data.evaluationTimes,data.outcomePeriod,simulation,validation)}:{})};
 return {...report,resultSha256:await digest(JSON.stringify(report))};
}
