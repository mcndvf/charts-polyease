// Same-input adjudication: original upstream scripts against an independent,
// hand-written reference on the exact pinned synthetic fixture. Never change
// the original inventory, never count a third-party match as official parity.
import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
const [resin,pyne,audit]=process.argv.slice(2)
const pin='1942633baaab390ebbbb9625854c2e3b77e61189',rp='62268ab46629aefa6e71334b54d7446cf5803a54'
for(const [path,expected] of [[resin,rp],[pyne,pin]])if(!path||execFileSync('git',['-C',path,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==expected)throw Error('Reference pin mismatch')
const {runResinHistory}=await import(pathToFileURL(audit).href)
const dir=join(resin,'oracle'),fixture=JSON.parse(await readFile(join(dir,'data/sample10.json'),'utf8'))
const rows=fixture.close.map((_,i)=>({timestamp:1704067200000+i*86400000,...Object.fromEntries(['open','high','low','close','volume'].map(k=>[k,fixture[k][i]]))}))
const dataset={datasetId:'exact-oracle',source:'pinned synthetic fixture',symbol:'BTC',timeframe:'1D',tickSize:.01,rows}
const ref=JSON.parse(execFileSync('python3',['-B','tools/acceptance/pynecore/disputed_reference.py'],{input:JSON.stringify(dataset),encoding:'utf8',env:{...process.env,PYTHONPATH:resolve(pyne,'src')}}))
const kc={basis:'KC basis',upper:'KC upper',lower:'KC lower'},kcw={...kc,kcw:'KCW'},rename=(obj,suffix)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k+'_'+suffix,v]))
const cases={
 ta_atr_tr:{tr:'TR',atr:'ATR'},ta_dmi:{plus_di:'DI+',minus_di:'DI-',adx:'ADX'},
 ta_ema_rsi:{ema:'EMA',rsi:'RSI'},ta_linreg:{linreg0:'Linreg0',linreg2:'Linreg2'},ta_mfi:{mfi:'MFI'},ta_supertrend:{value:'Supertrend',direction:'Direction'},
 ta_kc_kcw:{...rename(kcw,'t'),...rename({basis:'KC false basis',upper:'KC false upper',lower:'KC false lower',kcw:'KCW false'},'f')},
 ta_kc_kcw_optional_truerange:{...rename(kcw,'explicit'),...rename(kcw,'default')},
 e2e_atr:{atr:'ATR'},e2e_dmi:{plus_di:'DI+',minus_di:'DI-',adx:'ADX'},e2e_kc:kc,e2e_kcw:{kcw:'KCW'},e2e_rsi:{rsi:'RSI'},e2e_mfi:{mfi:'MFI'},e2e_supertrend:{value:'Supertrend',direction:'Direction'}
}
const scalar=v=>v==='NaN'?null:v
const eq=(a,b)=>a===null||b===null?a===b:typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=Math.max(1e-6,Math.abs(b)*1e-8)
let matched=0,expected=0,rawDisagreements=0,caseMatches=0
for(const [name,map] of Object.entries(cases)){
 const source=await readFile(join(dir,'cases',name+'.pine'),'utf8'),gold=JSON.parse(await readFile(join(dir,'golden',name+'.json'),'utf8'))
 if(gold.data!=='sample10.json')throw Error('Fixture mapping changed')
 const r=await runResinHistory({source,dataset:JSON.stringify(dataset),mode:'resin-history'})
 if(r.execution!=='passed'||r.auditBars?.length!==rows.length)throw Error(name+': '+r.error)
 const keys=Object.keys(gold.bars[0]).filter(k=>k.startsWith('var:__obs_')).sort()
 if(JSON.stringify(keys)!==JSON.stringify(Object.keys(map).map(k=>'var:__obs_'+k).sort()))throw Error('Incomplete observation mapping: '+name)
 const differences=[];let raw=0,compared=0
 for(const [key,title] of Object.entries(map))for(const [i,b] of gold.bars.entries()){
  const a=scalar(r.auditBars[i]['var:__obs_'+key]),e=ref[i]?.[title],old=scalar(b['var:__obs_'+key])
  if(!Object.hasOwn(ref[i],title)||ref[i].timestamp!==rows[i].timestamp)throw Error('Reference channel/timestamp mismatch')
  expected++;compared++
  if(eq(a,e))matched++;else differences.push({key,i,a,e})
  if(!eq(a,old)){rawDisagreements++;raw++}
 }
 if(!differences.length)caseMatches++
 console.log(JSON.stringify({name,compared,rawDisagreements:raw,independentDifferences:differences}))
}
console.log(JSON.stringify({caseMatches,cases:Object.keys(cases).length,matched,expected,rawDisagreements,reference:pin}))
if(matched!==expected)process.exitCode=2
