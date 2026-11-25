import {periods,evaluateRule,transition,ENGINE_VERSION,confirmedBarsAsOf} from './rules.mjs';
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


// Freeze exact input bytes, rule and parameters; hash results independently.
// Hashes prove reproducibility of supplied data, not provider authenticity.
const digest=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function researchReport(raw,rule,{cutoff=null,simulation=null}={}){
 if(typeof raw!=='string'||raw.length>16000000)throw Error('Invalid research file');
 const data=JSON.parse(raw),replay=replayObservedRule(rule,data.inputs,data.evaluationTimes),bars=data.inputs.bars?.[data.outcomePeriod]??[];
 const parameters={cutoff,simulation};
 const result=simulation===null?compareObservedWindows(replay,bars,data.outcomePeriod,{cutoff}):simulateSignals(replay.events,bars,data.outcomePeriod,simulation);
 const report={schema:'charts.v3.research-report.v1',engineVersion:ENGINE_VERSION,inputSha256:await digest(raw),rule,parameters,asset:data.asset??data.inputs.asset??null,period:data.outcomePeriod,sourceCoverage:data.coverage??null,coverage:replay.coverage,signalCount:replay.events.length,results:result};
 return {...report,resultSha256:await digest(JSON.stringify(report))};
}
