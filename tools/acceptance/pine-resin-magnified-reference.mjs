import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const root=process.argv[2],pin='1942633baaab390ebbbb9625854c2e3b77e61189'
if(!root||execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('PyneCore pin mismatch')
const t=1704067200000
const source='//@version=6\nstrategy("Independent combined magnifier",initial_capital=10000,use_bar_magnifier=true,calc_on_order_fills=true,margin_long=100,margin_short=100)\nif bar_index==0\n    strategy.entry("L",strategy.long,qty=1)\nif strategy.position_size>0\n    strategy.exit("X","L",stop=strategy.position_avg_price-2,limit=strategy.position_avg_price+2)'
for(const [label,path,entryReference] of [['stop-first',[[10,10,10,10],[10,10,8,9],[9,13,9,12],[12,12,10,10],[10,10,10,10]]],['target-first',[[10,10,10,10],[10,12,10,11],[11,11,7,8],[8,10,8,10],[10,10,10,10]]],['stop-entry',[[10,11,10,11],[11,13,11,13],[13,13,8,10],[10,10,10,10],[10,10,10,10]],'stop'],['limit-open-target',[[9,9,9,9],[9,11,9,11],[11,11,8,9],[9,10,9,10],[10,10,10,10]],'limit'],['limit-gap-stop',[[8,8,8,8],[8,8,6,7],[7,11,7,10],[10,10,10,10],[10,10,10,10]],'limit']]){
 const sub=Array.from({length:5},()=>[10,10,10,10]).concat(path,Array.from({length:5},()=>[10,10,10,10]))
 const rows=sub.map(([open,high,low,close],i)=>({timestamp:t+i*60000,open,high,low,close,volume:1}))
 const base=[0,1,2].map(i=>{const r=rows.slice(i*5,i*5+5);return {timestamp:r[0].timestamp,open:r[0].open,high:Math.max(...r.map(x=>x.high)),low:Math.min(...r.map(x=>x.low)),close:r.at(-1).close,volume:5}})
 const d={datasetId:label,source:'synthetic',symbol:'BTC',timeframe:'5',tickSize:.01,rows:base,contexts:[{datasetId:'sub',source:'synthetic',symbol:'BTC',timeframe:'1',rows}]}
 const expected=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/strategy_compare.py'],{input:JSON.stringify({...d,magnifierReference:true,entryReference}),encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
 const code=entryReference?source.replace('qty=1)','qty=1,'+(entryReference==='stop'?'stop=11':'limit=9')+')'):source
 const r=await runResinHistory({source:code,dataset:JSON.stringify(d),mode:'resin-history'})
 if(r.execution!=='passed')throw Error(r.error)
 const actual=r.strategy.trades,fields=['entry_id','entry_time','entry_price','exit_id','exit_time','exit_price','size','commission','profit'],mismatches=[]
 let matched=0
 if(actual.length!==expected.length)mismatches.push({expectedCount:expected.length,actualCount:actual.length})
 for(const [i,t] of expected.entries())for(const k of fields){const a=actual[i]?.[k],e=t[k];if(typeof e==='number'?typeof a!=='number'||Math.abs(a-e)>1e-8:a!==e)mismatches.push({trade:i,field:k,expected:e,actual:a});else matched++}
 console.log(JSON.stringify({label,reference:pin,matched,expected:expected.length*fields.length,mismatches,actual}))
 if(mismatches.length||expected.length!==1)process.exitCode=1
}
