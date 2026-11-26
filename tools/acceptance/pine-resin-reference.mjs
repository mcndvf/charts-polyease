import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
import {runMitIndicator} from '../../public/pine/mit-worker.mjs'
const root=process.argv[2]
if(!root)throw Error('Usage: node tools/acceptance/pine-resin-reference.mjs /path/to/pinned/pynecore')
const pin='1942633baaab390ebbbb9625854c2e3b77e61189'
if(execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('PyneCore checkout does not match the reference pin')
const reference=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/reference.py'],{encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
const dataset=await readFile('public/pine/fixture.json','utf8')
const source='//@version=6\nindicator("Independent reference")\nplot(ta.sma(close,3),title="SMA")\nplot(ta.ema(close,3),title="EMA")\nplot(ta.rsi(close,3),title="RSI")\nplot(ta.wma(close,3),title="WMA")\nplot(ta.highest(close,3),title="Highest")\nplot(ta.lowest(close,3),title="Lowest")\nplot(ta.stdev(close,3),title="Stdev")\nplot(ta.roc(close,3),title="ROC")'
const outputs={mit:await runMitIndicator({source,dataset,mode:'indicator'}),resin:await runResinHistory({source,dataset,mode:'resin-history'})}
let passed=true
for(const [engine,result] of Object.entries(outputs)){
 if(result.execution!=='passed')throw Error(engine+': '+result.error)
 let count=0;const mismatches=[]
 for(const plot of result.plots){
  if(!['SMA','EMA','RSI','WMA','Highest','Lowest','Stdev','ROC'].includes(plot.title))throw Error('Unexpected reference series '+plot.title)
  for(const [i,p] of plot.points.entries()){
   const expected=reference[i]?.[plot.title]
   if(p.timestamp!==reference[i]?.timestamp||expected===undefined||(p.value===null||expected===null?p.value!==expected:Math.abs(p.value-expected)>1e-8))mismatches.push({title:plot.title,index:i,actual:p.value,expected})
   else count++
  }
 }
 if(mismatches.length||count!==64)passed=false
 console.log(JSON.stringify({engine,reference:pin,matched:count,expected:64,mismatches}))
}
if(!passed)process.exitCode=1
