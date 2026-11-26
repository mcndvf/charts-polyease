import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateMitIndicator} from '../public/pine/mit-runtime.mjs'
const rows=[10,12,11,15,14,20].map((close,i)=>({openTime:i*60000,open:close-1,high:close+1,low:close-2,close,volume:i+1}))
const vals=(code,r=rows,version=6)=>evaluateMitIndicator('//@version='+version+'\nindicator("test")\n'+code,r).plots.map(p=>p.points.map(x=>x.value))
function near(a,b){assert.equal(a.length,b.length);a.forEach((v,i)=>b[i]===null?assert.equal(v,null):assert.ok(Math.abs(v-b[i])<1e-8,'row '+i+': '+v+' != '+b[i]))}
test('MIT runtime v5/v6 numeric plots, input defaults, immutable variables and history',()=>{
 for(const version of [5,6]){
  const p=vals('len=input.int(3,"Length",minval=1,maxval=20)\na=ta.sma(close,len)\nplot(a,title="SMA")\nplot(close[1])\nplot(a+1)',rows,version)
  near(p[0],[null,null,11,38/3,40/3,49/3])
  near(p[1],[null,10,12,11,15,14])
  near(p[2],[null,null,12,41/3,43/3,52/3])
 }
})
test('independent EMA, WMA, RMA, RSI, stdev and change expectations',()=>{
 const p=vals('plot(ta.ema(close,3))\nplot(ta.wma(close,3))\nplot(ta.rma(close,3))\nplot(ta.rsi(close,3))\nplot(ta.stdev(close,3))\nplot(ta.change(close,2))')
 near(p[0],[null,null,11,13,13.5,16.75])
 near(p[1],[null,null,67/6,79/6,83/6,103/6])
 near(p[2],[null,null,11,37/3,116/9,412/27])
 const rs=[null,null,null,100-100/(1+6),100-100/(1+4/(2/3+1)),null]
 // Explicit Wilder arithmetic: first three changes +2,-1,+4.
 let up=2,down=1/3;rs[3]=100-100/(1+up/down)
 up=up*2/3;down=(down*2+1)/3;rs[4]=100-100/(1+up/down)
 up=(up*2+6)/3;down=down*2/3;rs[5]=100-100/(1+up/down)
 near(p[3],rs)
 near(p[4],[null,null,...[2,3,4,5].map(i=>{const a=rows.slice(i-2,i+1).map(r=>r.close),m=a.reduce((x,y)=>x+y)/3;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/3)})].slice(0,6))
 near(p[5],[null,null,1,3,3,5])
})
test('cross, boolean conditions and NA values remain causal over all prefixes',()=>{
 const code='a=ta.sma(close,3)\nc=ta.crossover(close,a)\nplot(c?1:0)\nplot(na(a)?0:a)\nplot(nz(close[1]))'
 const full=vals(code)
 for(let i=1;i<=rows.length;i++)assert.deepEqual(vals(code,rows.slice(0,i)),full.map(v=>v.slice(0,i)))
 near(full[0],[0,0,0,1,0,0])
})
test('unsupported code fails closed; no JavaScript, strategy, external requests, loops or arbitrary calls',()=>{
 for(const code of ['plot(request.security(syminfo.tickerid,"60",close))','plot(fetch("https://example.com"))','plot(ta.sma(close,bar_index))','var a=1\nplot(a)','a=1\na:=2\nplot(a)','if close>open\n    plot(close)','plot(close,color=color.red)','plot(close)\nstrategy.entry("x",strategy.long)','plot(close>open)','plot(close>open?ta.ema(close,3):close)','plot(unknown)','plot(close) garbage','plot(close,)','plot(close)\nlet a=1','plot(close)\n???']){
  assert.throws(()=>vals(code),undefined,code)
 }
 assert.throws(()=>evaluateMitIndicator('//@version=6\nstrategy("test")\nplot(close)',rows))
 assert.throws(()=>evaluateMitIndicator('//@version=4\nindicator("test")\nplot(close)',rows))
})
import {runMitIndicator} from '../public/pine/mit-worker.mjs'
import {readFile} from 'node:fs/promises'
import {fixtureScript,verifyFixture} from '../public/pine/verification.mjs'
test('public worker validates data, verifies fixture and never executes other modes',async()=>{
 const dataset=await readFile(new URL('../public/pine/fixture.json',import.meta.url),'utf8')
 const result=await runMitIndicator({source:fixtureScript,dataset,mode:'indicator'})
 assert.equal(result.execution,'passed')
 assert.equal(result.compatibility,'mit_numeric_indicator_subset')
 assert.match(result.data.sha256,/^[a-f0-9]{64}$/)
 assert.ok(verifyFixture(dataset,result.plots).every(c=>c.passed))
 for(const mode of ['strategy','advanced-strategy','alert-replay'])assert.equal((await runMitIndicator({source:fixtureScript,dataset,mode})).execution,'unavailable')
 const malformed=JSON.parse(dataset);malformed.rows[1].timestamp+=1
 assert.equal((await runMitIndicator({source:fixtureScript,dataset:JSON.stringify(malformed),mode:'indicator'})).execution,'not run')
})
