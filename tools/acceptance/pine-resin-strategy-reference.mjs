import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const root=process.argv[2],pin='1942633baaab390ebbbb9625854c2e3b77e61189'
if(!root||execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('PyneCore pin mismatch')
const d={...JSON.parse(await readFile('public/pine/fixture.json','utf8')),tickSize:.01}
const source='//@version=6\nstrategy("PolyEase independent strategy",initial_capital=10000,pyramiding=2,slippage=1,commission_type=strategy.commission.percent,commission_value=0.1,margin_long=100,margin_short=100)\nif bar_index==0\n    strategy.entry("A",strategy.long,qty=2)\n    strategy.entry("B",strategy.long,qty=1)\nif bar_index==2\n    strategy.close("A")\nif bar_index==3\n    strategy.close_all()\nif bar_index==4\n    strategy.entry("S",strategy.short,qty=2)\nif bar_index==6\n    strategy.close_all()'
const expected=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/strategy_compare.py'],{input:JSON.stringify(d),encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
const r=await runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history'})
if(r.execution!=='passed')throw Error(r.error)
const actual=r.strategy.trades,fields=['entry_id','entry_time','entry_price','exit_id','exit_time','exit_price','size','commission','profit']
const mismatches=[]
let matched=0
if(actual.length!==expected.length)mismatches.push({actualCount:actual.length,expectedCount:expected.length})
for(const [i,t] of expected.entries())for(const k of fields){
 const a=actual[i]?.[k],e=t[k]
 if(typeof e==='number'?typeof a!=='number'||Math.abs(a-e)>1e-8:a!==e)mismatches.push({trade:i,field:k,expected:e,actual:a})
 else matched++
}
console.log(JSON.stringify({reference:pin,trades:expected.length,matched,expected:expected.length*fields.length,mismatches}))
if(mismatches.length||!expected.length)process.exitCode=1
