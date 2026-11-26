import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const root=process.argv[2],pin='1942633baaab390ebbbb9625854c2e3b77e61189'
if(!root||execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('PyneCore pin mismatch')
const t=1704067200000,M=60000
const rows=[{timestamp:t,open:10,high:10,low:10,close:10,volume:1},{timestamp:t+M,open:11,high:13,low:11,close:13,volume:3},{timestamp:t+2*M,open:14,high:15,low:14,close:15,volume:2}]
const updates=[[1,0,11,1,false],[1,1000,12,2,false],[1,M,13,3,true],[2,1000,14,1,false],[2,M,15,2,true]].map(([i,offset,close,volume,confirmed])=>({timestamp:rows[i].timestamp,observedAt:rows[i].timestamp+offset,confirmed,open:rows[i].open,high:close,low:rows[i].open,close,volume}))
const source='//@version=6\nindicator("Mixed alias reference")\nvarip array<float> a=array.new_float()\nvar array<float> b=a\na.push(close)\nplot(a.size())\nplot(b.size())'
const r=await runResinHistory({source,dataset:JSON.stringify({datasetId:'alias',source:'synthetic',symbol:'BTC',timeframe:'1',rows,updates}),mode:'resin-observed'})
assert.equal(r.execution,'passed',r.error)
const expected=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/mixed_alias_reference.py'],{encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
assert.deepEqual(r.observedReplay.trace.map(x=>x.values),expected)
console.log(JSON.stringify({reference:pin,matched:expected.length*2,expected:expected.length*2,trace:expected,policy:'ordinary bar-start object snapshot wins; TradingView unverified'}))
