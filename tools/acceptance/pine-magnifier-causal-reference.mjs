// Independent fixture for the existing bounded end-of-leg historical
// recalculation model. No external-vendor equivalence is inferred.
// The original three counterexamples are retained unchanged.
import assert from 'node:assert/strict'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const t=1704067200000,M=60000
const paths={
 original:[[10,10,8,9],[9,9,7,7],[7,11,7,10],[10,10,10,10],[10,10,10,10]],
 rebound:[[10,10,6,9],[9,12,9,11],[11,11,8,9],[9,10,9,10],[10,10,10,10]],
 continuation:[[10,10,6,9],[9,9,7,7],[7,11,7,10],[10,10,10,10],[10,10,10,10]],
 target:[[10,10,8,9],[9,12,9,11],[11,11,8,9],[9,10,9,10],[10,10,10,10]],
 shifted:[[10,10,10,10],[10,10,6,9],[9,12,9,11],[11,11,8,9],[9,10,9,10]],
 openGap:[[8,8,8,8],[8,8,6,7],[7,11,7,10],[10,10,10,10],[10,10,10,10]]
}
// Independent, single resting entry + OCO bracket reference: orders
// become eligible after the historical path node where the body reruns.
// A stop already marketable at that node fills at the node price.
// No price behind the cursor can fill a newly created bracket.
function expected(path,sign){
 const threshold=sign===1?9:11,delta=2
 let entry=null,exit=null
 for(const [open,high,low,close] of path){
  const nodes=high-open<open-low?[open,high,low,close]:[open,low,high,close]
  for(let j=0;j<nodes.length;j++){
   const b=nodes[j],a=j===0?b:nodes[j-1]
   if(entry===null){
    if(sign*(b-threshold)>0)continue
    entry=j===0?b:threshold
    // At this node the bracket is first eligible; do not walk a past segment.
    if(sign*(b-entry)<=-delta){exit=b;break}
    if(sign*(b-entry)>=delta){exit=b;break}
    continue
   }
   const stop=entry-sign*delta,target=entry+sign*delta
   if(sign*(b-stop)<=0){exit=j===0||sign*(a-stop)<=0?b:stop;break}
   if(sign*(b-target)>=0){exit=j===0||sign*(a-target)>=0?b:target;break}
  }
  if(exit!==null)break
 }
 assert.notEqual(entry,null);assert.notEqual(exit,null)
 return {entry_id:'L',entry_time:t+5*M,entry_price:entry,exit_id:'X',exit_time:t+5*M,exit_price:exit,size:sign,commission:0,profit:sign*(exit-entry)}
}
export async function checkCausalMagnifier(){
 let count=0
 for(const [name,p] of Object.entries(paths))for(const sign of [1,-1]){
  const path=sign===1?p:p.map(([o,h,l,c])=>[20-o,20-l,20-h,20-c])
  const rows=[...Array.from({length:5},()=>[10,10,10,10]),...path,...Array.from({length:5},()=>[10,10,10,10])].map(([open,high,low,close],i)=>({timestamp:t+i*M,open,high,low,close,volume:1}))
  const base=[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}})
  const source='//@version=6\nstrategy("Resting limit with bounded causal COOF",initial_capital=10000,use_bar_magnifier=true,calc_on_order_fills=true,margin_long=100,margin_short=100)\nif bar_index==0\n    strategy.entry("L",strategy.'+(sign===1?'long':'short')+',qty=1,limit='+(sign===1?9:11)+')\nif strategy.position_size'+(sign===1?'>':'<')+'0\n    strategy.exit("X","L",stop=strategy.position_avg_price'+(sign===1?'-':'+')+'2,limit=strategy.position_avg_price'+(sign===1?'+':'-')+'2)'
  const r=await runResinHistory({source,dataset:JSON.stringify({datasetId:name,source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:base,contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]}),mode:'resin-history'})
  assert.equal(r.execution,'passed',name+': '+r.error)
  const e=expected(path,sign),actual=r.strategy.trades
  assert.equal(actual.length,1,name)
  for(const [k,v] of Object.entries(e))assert.equal(actual[0][k],v,name+'/'+sign+'/'+k)
  count+=Object.keys(e).length
  console.log(JSON.stringify({case:name,sign,matched:9,expected:9,trade:e}))
 }
 return count
}
if(import.meta.url===new URL('file:'+process.argv[1]).href)console.log('CAUSAL_MAGNIFIER_FIELDS',await checkCausalMagnifier())
