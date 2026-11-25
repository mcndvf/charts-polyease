import {periods} from './rules.mjs';
export function createPaperReplay({asset,period,rows,initialTime}){
 const step=periods[period];
 if(!step||!Number.isSafeInteger(initialTime)||!Array.isArray(rows))throw Error('Invalid replay data');
 const bars=new Map();
 for(const r of rows){
  if(!Number.isSafeInteger(r.timestamp)||r.timestamp%step||bars.has(r.timestamp)||!Number.isSafeInteger(r.availableAt)||r.availableAt<r.timestamp+step||![r.open,r.close,r.high,r.low].every(x=>Number.isFinite(x)&&x>0)||r.low>Math.min(r.open,r.close)||r.high<Math.max(r.open,r.close))throw Error('Invalid replay candle');
  bars.set(r.timestamp,structuredClone(r));
 }
 let time=initialTime,pending=null,position=null,actions=[],trades=[],realized=0;
 const state=()=>structuredClone({asset,period,time,pending,position,actions,trades,realizedBeforeFunding:realized,netAfterFunding:null,mode:'local-paper-only',fundingStatus:'not-included',fillModel:'next strictly later bar open; reported only once candle is closed and available; missing target cancels'});
 function submit(side,settings={}){
  if(pending)throw Error('Order pending');
  if(actions.length>=1000)throw Error('Replay action limit');
  if(side==='exit'){if(!position)throw Error('No position')}
  else if(!['long','short'].includes(side)||position||!Number.isFinite(settings.notional)||settings.notional<=0||settings.notional>1e9||![settings.feeBps,settings.slippageBps].every(x=>Number.isFinite(x)&&x>=0&&x<=1000))throw Error('Invalid simulated order');
  pending={side,submittedAt:time,target:(Math.floor(time/step)+1)*step,settings:side==='exit'?structuredClone(position.settings):structuredClone(settings)};
  actions.push({kind:'submitted',...pending});return state();
 }
 function advance(next){
  if(!Number.isSafeInteger(next)||next<time)throw Error('Reset simulation before rewinding');
  time=next;
  if(!pending||time<pending.target+step)return state();
  const p=pending,b=bars.get(p.target);
  // No optimistic fill using a future or unavailable bar, even if it exists in the file.
  if(!b||b.confirmed!==true||b.availableAt>time){
   pending=null;actions.push({kind:'unfilled',side:p.side,at:time,target:p.target,reason:'target candle unavailable at decision time'});return state();
  }
  const s=p.settings,d=(p.side==='exit'?position.side:p.side)==='long'?1:-1,slip=s.slippageBps/10000,fee=s.feeBps/10000;
  if(p.side==='exit'){
   const exit=b.open*(1-d*slip),exitFee=exit*position.quantity*fee,pnl=d*(exit-position.entry)*position.quantity-position.entryFee-exitFee;
   trades.push({...position,exit,exitTime:p.target,exitObservedAt:time,exitFee,realizedBeforeFunding:pnl});realized+=pnl;position=null;
  }else{
   const entry=b.open*(1+d*slip),quantity=s.notional/entry;position={side:p.side,entry,quantity,entryTime:p.target,entryObservedAt:time,entryFee:entry*quantity*fee,settings:s};
  }
  actions.push({kind:'filled',side:p.side,marketTime:p.target,observedAt:time});pending=null;return state();
 }
 function cancel(){if(!pending)return state();actions.push({kind:'canceled',at:time,target:pending.target,side:pending.side});pending=null;return state()}
 return {state,submit,advance,cancel};
}
