// Candidate batch verifier. Does not deploy, send alerts, or certify vendor parity.
import {spawn} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createWriteStream} from 'node:fs'
import {join} from 'node:path'
const [resin,pyne,out,baselinePath='tools/acceptance/pine-compat-baseline.json']=process.argv.slice(2)
if(!resin||!pyne||!out?.startsWith('/tmp/')||!baselinePath)throw Error('Usage: node tools/acceptance/pine-batch-acceptance.mjs RESIN PYNE /tmp/report-dir [BASELINE.json]')
const contract=JSON.parse(await readFile('tools/acceptance/pine-compat-contract.json','utf8'))
await mkdir(out,{recursive:true})
const audit=join(out,'audit-worker.mjs'),oracle=join(out,'oracle.json')
const results={}
async function job(name,cmd,args,options={}){
 const log=join(out,name+'.log'),file=createWriteStream(log)
 const started=Date.now()
 const code=await new Promise((resolve,reject)=>{
  const p=spawn(cmd,args,{...options,stdio:['ignore','pipe','pipe']})
  const timeout=setTimeout(()=>{p.kill('SIGTERM')},options.timeout??180000)
  p.stdout.pipe(file,{end:false});p.stderr.pipe(file,{end:false})
  p.on('error',reject);p.on('close',code=>{clearTimeout(timeout);file.end(()=>resolve(code))})
 })
 results[name]={exit:code,seconds:(Date.now()-started)/1000,log};console.log(name,code)
 return code
}
if(await job('build-audit','node',['tools/build-pine-resin.mjs','--audit-output',audit])!==0)throw Error('Audit build failed')
const commands=[
 ['regression','npm',['test']],
 ['oracle','node',['tools/acceptance/pine-batch-oracle.mjs',resin,oracle,audit]],
 ['corpus','node',['tools/acceptance/pine-dual-corpus.mjs']],
 ['indicators','node',['tools/acceptance/pine-resin-reference.mjs',pyne]],
 ['trades','node',['tools/acceptance/pine-resin-strategy-reference.mjs',pyne]],
 ['magnifier','node',['tools/acceptance/pine-resin-magnified-reference.mjs',pyne]],
 ['alias','node',['tools/acceptance/pine-resin-alias-reference.mjs',pyne]],
 ['browser','node',['tools/acceptance/pine-resin-browser.cjs']],
 ['workspace','node',['tools/acceptance/pine-workspace-compat-browser.cjs']]
]
// Two large jobs at most: avoid creating artificial browser/guest timeouts.
const queue=[...commands]
await Promise.all(Array.from({length:2},async()=>{while(queue.length){const [name,cmd,args]=queue.shift();await job(name,cmd,args)}}))
const before=JSON.parse(await readFile(baselinePath,'utf8')),after=JSON.parse(await readFile(oracle,'utf8'))
if(before.commit!==contract.resinOracle.commit||after.commit!==before.commit||before.cases.length!==263||after.cases.length!==263)throw Error('Comparison inventory mismatch')
const old=new Map(before.cases.map(c=>[c.name,c]))
const changed=after.cases.filter(c=>c.status!==old.get(c.name)?.status||c.matched!==old.get(c.name)?.matched||c.compared!==old.get(c.name)?.compared).map(c=>({name:c.name,before:old.get(c.name)?.status,after:c.status,beforeMatched:old.get(c.name)?.matched,afterMatched:c.matched,compared:c.compared}))
const regressed=after.cases.filter(c=>old.get(c.name)?.status==='matched_scalar'&&c.status!=='matched_scalar').map(c=>c.name)
const log=name=>readFile(results[name].log,'utf8')
const evidence={
 regression:(await log('regression')).match(/ℹ pass (\d+)/)?.[1]??null,
 corpus:/DUAL_ENGINE_FIXTURES 12\/12/.test(await log('corpus')),
 indicators:(await log('indicators')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 trades:(await log('trades')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 magnifier:(await log('magnifier')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 alias:(await log('alias')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 isolatedBrowser:/CHROMIUM_RESIN_GUEST_PASS/.test(await log('browser')),
 workspace:/CHROMIUM_RESIN_TRADE_TICK_PASS/.test(await log('workspace')),
}
const localRegressionPassed=Object.values(results).every(r=>r.exit===0)&&Number(evidence.regression)>=contract.regression.tests&&evidence.corpus&&evidence.isolatedBrowser&&evidence.workspace&&regressed.length===0
const report={contract:contract.version,baseline:contract.baseline,localRegressionPassed,jobs:results,oracle:{before:before.counts,after:after.counts,beforePoints:[before.matchedPoints,before.comparedPoints],afterPoints:[after.matchedPoints,after.comparedPoints],changed,regressed},evidence,closure:'PARTIAL_OR_BLOCKED',productionReceipt:'not verified by this local verifier',officialParity:'not verified by this local verifier',standardActivated:false}
await writeFile(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({localRegressionPassed,oracle:report.oracle,closure:report.closure,summary:join(out,'summary.json')}))
if(!localRegressionPassed)process.exitCode=1
