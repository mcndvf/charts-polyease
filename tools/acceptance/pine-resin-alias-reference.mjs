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

const transient=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/transient_alias_reference.py'],{encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
for(const [name,body] of Object.entries({
 ordinary_to_persistent:'if barstate.isrealtime\n    b:=a',
 persistent_to_ordinary:'if barstate.isrealtime\n    a:=b',
 new_persistent:'if barstate.isrealtime\n    if barstate.isnew\n        a:=array.new_float()\n    b:=a'
})){
 const code='//@version=6\nindicator("Transient alias")\nvarip array<float> a=array.new_float()\nvar array<float> b=array.new_float()\n'+body+'\na.push(close)\n'+(name==='ordinary_to_persistent'?'':'if barstate.ishistory\n    b.push(close)\n')+'plot(a.size())\nplot(b.size())\nplot(a.sum())'
 const actual=await runResinHistory({source:code,dataset:JSON.stringify({datasetId:name,source:'synthetic',symbol:'BTC',timeframe:'1',rows,updates}),mode:'resin-observed'})
 assert.equal(actual.execution,'passed',actual.error)
 assert.deepEqual(actual.observedReplay.trace.map(x=>x.values),transient[name],name)
 console.log(JSON.stringify({case:name,reference:pin,matched:15,expected:15,trace:transient[name]}))
}

const graph=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/graph_alias_reference.py'],{encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
for(const [name,body] of Object.entries({
 matrix:'varip matrix<int> a=matrix.new<int>(1,1,0)\nvar matrix<int> b=a\na.set(0,0,a.get(0,0)+1)\nplot(a.get(0,0))\nplot(b.get(0,0))',
 point:'varip chart.point a=chart.point.now(0)\nvar chart.point b=a\na.price+=1\nplot(a.price)\nplot(b.price)',
 point_array:'var chart.point b=chart.point.now(0)\nvarip array<chart.point> a=array.from(b)\nb.price+=1\nplot(a.get(0).price)\nplot(b.price)',
 point_map:'var chart.point b=chart.point.now(0)\nvarip map<string,chart.point> a=map.new<string,chart.point>()\nif barstate.isfirst\n    a.put("p",b)\nb.price+=1\nplot(a.get("p").price)\nplot(b.price)',
 recursive_udt:'type State\n    int value=0\n    State next=na\nvarip State a=State.new()\nvar State b=a\nif barstate.isfirst\n    a.next:=a\na.value+=1\nplot(a.next.value)\nplot(b.value)',
 nested_matrix_point:'var chart.point b=chart.point.now(0)\nvarip matrix<chart.point> a=matrix.new<chart.point>(1,1,b)\nb.price+=1\nplot(a.get(0,0).price)\nplot(b.price)'
})){
 const actual=await runResinHistory({source:'//@version=6\nindicator("Graph alias")\n'+body,dataset:JSON.stringify({datasetId:name,source:'synthetic',symbol:'BTC',timeframe:'1',rows,updates}),mode:'resin-observed'})
 assert.equal(actual.execution,'passed',name+': '+actual.error)
 assert.deepEqual(actual.observedReplay.trace.map(x=>x.values),graph[name],name)
 console.log(JSON.stringify({case:name,reference:pin,matched:10,expected:10,trace:graph[name]}))
}
