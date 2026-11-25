import {evaluateRule,transition} from './rules.mjs';
import {loadInputs} from './market-data.mjs';
export async function scan(entries,rule,{loader=loadInputs,previous={},signal,pauseMs=0,onRow=()=>{}}={}){
 const result=[];
 for(const entry of entries){
  if(signal?.aborted)break;
  let row;
  try{
   const inputs=await loader(entry,rule),t=Date.now(),evaluation=evaluateRule(rule,inputs,t);
   row={market:entry.market,...evaluation,state:transition(previous[entry.market.id]?.hit,evaluation.hit),coverage:inputs.coverage,errors:inputs.errors,inputs};
  }catch(e){row={market:entry.market,hit:null,state:'unknown',errors:[{error:e.message}]} }
  result.push(row);onRow(row);
 if(pauseMs&&!signal?.aborted)await new Promise(resolve=>setTimeout(resolve,pauseMs));
 }
 return {declared:entries.length,processed:result.length,matched:result.filter(x=>x.hit===true).length,unknown:result.filter(x=>x.hit===null).length,rows:result};
}
