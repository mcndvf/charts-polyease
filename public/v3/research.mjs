import {periods,evaluateRule,transition} from './rules.mjs';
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
 if(!inputs||!Array.isArray(evaluationTimes)||evaluationTimes.length>5000||evaluationTimes.some((t,i)=>!Number.isSafeInteger(t)||(i>0&&t<=evaluationTimes[i-1])))throw Error('Invalid observed evaluation timeline');
 const events=[],coverage={evaluated:0,unknown:0,matched:0,first:evaluationTimes[0]??null,last:evaluationTimes.at(-1)??null};
 let previous=null;
 for(const time of evaluationTimes){
  const e=evaluateRule(rule,inputs,time),state=transition(previous,e.hit);coverage.evaluated++;if(e.hit===null)coverage.unknown++;if(e.hit===true)coverage.matched++;
  if(state==='entered')events.push({...e,state});previous=e.hit;
 }
 return {events,coverage};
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
  trades.push({signalAt:event.time,entryAt,exitAt,entry,exit,quantity,beforeFunding});
  available=exitAt;
 }
 return {kind:'fixed-hold-simulation',settings:{holdBars,notional,feeBps,slippageBps,side},count:trades.length,excluded,realizedBeforeFunding:trades.reduce((s,t)=>s+t.beforeFunding,0),netAfterFunding:null,fundingStatus:'not-included; historical settlement evidence required',trades};
}

export function replayFrame(rule,inputs,time){
 if(!Number.isSafeInteger(time))throw Error('Invalid replay time');
 const bars={};
 for(const [period,rows] of Object.entries(inputs.bars??{})){
  if(!Object.hasOwn(periods,period)||!Array.isArray(rows))throw Error('Invalid series');
  bars[period]=rows.filter(r=>r.confirmed===true&&Number.isFinite(r.availableAt)&&r.availableAt<=time&&r.timestamp+periods[period]<=time);
 }
 return {time,bars,evaluation:evaluateRule(rule,inputs,time)};
}
