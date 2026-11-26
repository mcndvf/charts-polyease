// Independent adjudication on authored OHLCV. Old pine2py golden data
// remains unchanged and is reported separately.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
const root=process.argv[2],pin='1942633baaab390ebbbb9625854c2e3b77e61189'
if(!root||execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('PyneCore pin mismatch')
const source='//@version=6\nindicator("Disputed numeric")\nplot(ta.atr(3),title="ATR")\n[p,m,a]=ta.dmi(3,2)\nplot(p,title="DI+")\nplot(m,title="DI-")\nplot(a,title="ADX")\n[b,u,l]=ta.kc(close,3,2)\nplot(b,title="KC basis")\nplot(u,title="KC upper")\nplot(l,title="KC lower")\nplot(ta.kcw(close,3,2),title="KCW")\nplot(ta.mfi(close,3),title="MFI")\nplot(ta.rsi(close,3),title="RSI")\nplot(ta.linreg(close,4,0),title="Linreg0")\nplot(ta.linreg(close,4,2),title="Linreg2")\n[v,dir]=ta.supertrend(2.,3)\nplot(v,title="Supertrend")\nplot(dir,title="Direction")\nplot(ta.bbw(close,3,2),title="BBW")'
const t=1704067200000
let total=0,matched=0
for(const [name,closes] of [['mixed',[100,102,103,101,99,105,104,100,100,98,101,107,106,109,105,103]],['rising',Array.from({length:16},(_,i)=>100+i)],['falling',Array.from({length:16},(_,i)=>116-i)],['flat',Array(16).fill(100)]]){
 const rows=closes.map((close,i)=>{const open=i?closes[i-1]:close;return {timestamp:t+i*60000,open,high:Math.max(open,close)+1,low:Math.min(open,close)-1,close,volume:100+i*3}})
 const d={datasetId:'disputed-'+name,source:'authored synthetic fixture',symbol:'BTC',timeframe:'1',tickSize:.01,rows}
 const expected=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/disputed_reference.py'],{input:JSON.stringify(d),encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(root,'src')}}))
 const r=await runResinHistory({source,dataset:JSON.stringify(d),mode:'resin-history'})
 if(r.execution!=='passed')throw Error(r.error)
 const differences=[],series={}
 for(const p of r.plots){
  const s=series[p.title]={matched:0,expected:rows.length}
  for(const [i,point] of p.points.entries()){
   const v=expected[i]?.[p.title]
   if(point.timestamp!==expected[i]?.timestamp||v===undefined||(v===null||point.value===null?v!==point.value:Math.abs(v-point.value)>1e-8))differences.push({title:p.title,bar:i,actual:point.value,expected:v})
   else {s.matched++;matched++}
   total++
  }
 }
 console.log(JSON.stringify({name,series,differences:differences.slice(0,40),differenceCount:differences.length}))
}
console.log(JSON.stringify({reference:pin,matched,expected:total}))
if(matched!==total)process.exitCode=2
