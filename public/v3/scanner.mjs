import {evaluateRule,transition} from './rules.mjs';
import {loadInputs} from './market-data.mjs';
export async function scan(entries,rule,{loader=loadInputs,previous={},signal,pauseMs=0,concurrency=1,onRow=()=>{}}={}){
 const result=[];let next=0;
 async function worker(){while(next<entries.length){
  const index=next++,entry=entries[index];
  if(signal?.aborted)break;
  let row;
  try{
   const inputs=await loader(entry,rule),t=Date.now(),evaluation=evaluateRule(rule,inputs,t);
   row={market:entry.market,...evaluation,state:transition(previous[entry.market.id]?.hit,evaluation.hit),coverage:inputs.coverage,errors:inputs.errors,inputs};
  }catch(e){row={market:entry.market,hit:null,state:'unknown',errors:[{error:e.message}]} }
  if(signal?.aborted)break;
  result[index]=row;onRow(row);
 if(pauseMs&&!signal?.aborted)await new Promise(resolve=>setTimeout(resolve,pauseMs));
 }}
 await Promise.all(Array.from({length:Math.min(entries.length,Math.max(1,Math.min(4,Math.trunc(concurrency)||1)))},worker));
 const rows=result.filter(Boolean);return {declared:entries.length,processed:rows.length,matched:rows.filter(x=>x.hit===true).length,unknown:rows.filter(x=>x.hit===null).length,rows};
}
