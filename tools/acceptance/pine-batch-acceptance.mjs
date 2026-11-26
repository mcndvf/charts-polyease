// Candidate batch verifier. Does not deploy, send alerts, or certify vendor parity.
import {spawn} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createWriteStream} from 'node:fs'
import {join} from 'node:path'
import {compareInventory,summarizeOracle,evaluateClosure,productionNotificationCriterion} from './pine-closure-evidence.mjs'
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
 ['disputed-numerics','node',['tools/acceptance/pine-disputed-numeric-reference.mjs',pyne]],
 ['exact-adjudication','node',['tools/acceptance/pine-exact-oracle-adjudication.mjs',resin,pyne,audit]],
 ['trades','node',['tools/acceptance/pine-resin-strategy-reference.mjs',pyne]],
 ['magnifier','node',['tools/acceptance/pine-resin-magnified-reference.mjs',pyne]],
 ['causal-magnifier','node',['tools/acceptance/pine-magnifier-causal-reference.mjs']],
 ['alias','node',['tools/acceptance/pine-resin-alias-reference.mjs',pyne]],
 ['browser','node',['tools/acceptance/pine-resin-browser.cjs']],
 ['workspace','node',['tools/acceptance/pine-workspace-compat-browser.cjs']]
]
// Two large jobs at most: avoid creating artificial browser/guest timeouts.
if(process.env.PINE_LIVE_RECOVERY_EVIDENCE)commands.push(['live-recovery','node',['tools/acceptance/pine-live-recovery-replay.mjs',process.env.PINE_LIVE_RECOVERY_EVIDENCE]])
const queue=[...commands]
await Promise.all(Array.from({length:2},async()=>{while(queue.length){const [name,cmd,args]=queue.shift();await job(name,cmd,args)}}))
const before=JSON.parse(await readFile(baselinePath,'utf8')),after=JSON.parse(await readFile(oracle,'utf8'))
if(before.commit!==contract.resinOracle.commit||after.commit!==before.commit||before.cases.length!==263||after.cases.length!==263)throw Error('Comparison inventory mismatch')
const {changed,regressed}=compareInventory(before.cases,after.cases,contract.resinOracle.cases)
const log=name=>readFile(results[name].log,'utf8')
const evidence={
 regression:(await log('regression')).match(/ℹ pass (\d+)/)?.[1]??null,
 corpus:/DUAL_ENGINE_FIXTURES 12\/12/.test(await log('corpus')),
 indicators:(await log('indicators')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 trades:(await log('trades')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 magnifier:(await log('magnifier')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 alias:(await log('alias')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse),
 causalMagnifier:/CAUSAL_MAGNIFIER_FIELDS 108/.test(await log('causal-magnifier')),
 liveRecovery:results['live-recovery']?JSON.parse((await log('live-recovery')).match(/LIVE_CAPTURE_REPLAY_PASS (.+)/)?.[1]??'null'):null,
 namedNested:/CHROMIUM_RESIN_NAMED_NESTED_PASS/.test(await log('browser')),
 seriesStyles:/CHROMIUM_RESIN_SERIES_STYLES_PASS/.test(await log('workspace')),
 isolatedBrowser:/CHROMIUM_RESIN_GUEST_PASS/.test(await log('browser')),
 workspace:/CHROMIUM_RESIN_TRADE_TICK_PASS/.test(await log('workspace')),
 nativeBarColor:/CHROMIUM_RESIN_NATIVE_BARCOLOR_PASS/.test(await log('workspace')),
 tableDimensions:/CHROMIUM_RESIN_TABLE_DIMENSIONS_PASS/.test(await log('workspace')),
 tableTooltipFont:/CHROMIUM_RESIN_TABLE_TOOLTIP_FONT_PASS/.test(await log('workspace')),
 extendedBarCapacity:/✔ retained native bars cross the historical import limit/.test(await log('regression')),
 retainedWorkspace:/CHROMIUM_RESIN_RETAINED_WORKSPACE_PASS/.test(await log('workspace')),
 retainedCapacity:/CHROMIUM_RESIN_RETAINED_CAPACITY_PASS/.test(await log('workspace')),
 browserJournal:/CHROMIUM_RESIN_BROWSER_JOURNAL_RECOVERY_PASS/.test(await log('workspace')),
 pageRestore:/CHROMIUM_RESIN_PAGE_RESTORE_PASS/.test(await log('workspace')),
 namedContext:/CHROMIUM_RESIN_NAMED_CONTEXT_PASS/.test(await log('workspace')),
 requiredRequestArgs:/CHROMIUM_RESIN_REQUIRED_REQUEST_ARGS_PASS/.test(await log('workspace')),
 exactAdjudication:(await log('exact-adjudication')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse).at(-1),
 disputedNumerics:(await log('disputed-numerics')).split('\n').filter(x=>x.startsWith('{')).map(JSON.parse).at(-1),
 durableJournal:/✔ durable journal recovers exact observed state/.test(await log('regression'))&&/✔ durable journal refuses changed event content/.test(await log('regression'))&&/✔ journal survives an independent Node process exit/.test(await log('regression')),
}
const localRegressionPassed=Object.values(results).every(r=>r.exit===0)&&Number(evidence.regression)>=contract.regression.tests&&evidence.corpus&&evidence.isolatedBrowser&&evidence.workspace&&evidence.nativeBarColor&&evidence.tableDimensions&&evidence.tableTooltipFont&&evidence.extendedBarCapacity&&evidence.retainedWorkspace&&evidence.retainedCapacity&&evidence.browserJournal&&evidence.pageRestore&&evidence.namedContext&&evidence.requiredRequestArgs&&evidence.exactAdjudication?.matched===400&&evidence.exactAdjudication?.expected===400&&evidence.disputedNumerics?.matched===960&&evidence.disputedNumerics?.expected===960&&evidence.durableJournal&&evidence.causalMagnifier&&evidence.namedNested&&evidence.seriesStyles&&evidence.alias.reduce((n,r)=>n+r.matched,0)===115&&evidence.alias.reduce((n,r)=>n+r.expected,0)===115&&evidence.trades.reduce((n,r)=>n+r.matched,0)===27&&evidence.trades.reduce((n,r)=>n+r.expected,0)===27&&evidence.magnifier.reduce((n,r)=>n+r.matched,0)===45&&evidence.magnifier.reduce((n,r)=>n+r.expected,0)===45&&regressed.length===0
const notificationReceipt=JSON.parse(await readFile('tools/acceptance/pine-production-notification-evidence.json','utf8'))
const criterion=(passed,evidence,remaining)=>({status:passed?'PASS':'PARTIAL',evidence,remaining:passed?[]:remaining})
const criteria={
 runtime:criterion(evidence.durableJournal&&evidence.retainedWorkspace&&evidence.retainedCapacity&&evidence.extendedBarCapacity&&evidence.browserJournal&&evidence.pageRestore&&evidence.liveRecovery?.missingEventRejected===true,['Retained incremental runtime, durable journal, browser transport recovery and frozen page restoration',evidence.liveRecovery?'Recorded real ETH feed: '+evidence.liveRecovery.observations+' observations, '+evidence.liveRecovery.gap+' exact gap events, current-engine replay and missing-event rejection':'No real-feed witness supplied'],['Exact-event recovery evidence incomplete']),
 references:criterion(results.alias.exit===0&&evidence.alias.reduce((n,r)=>n+r.matched,0)===115,['Independent stable, transient, recursive UDT and nested point/matrix mixed aliases: 115 state values'],['Mixed alias evidence incomplete']),
 requests:criterion(evidence.namedNested&&evidence.namedContext&&evidence.requiredRequestArgs&&evidence.isolatedBrowser,['Finite nested/dynamic contexts, named selector inheritance, required keyword arguments and chart defaults; bounded known data domains'],['Nested/dynamic context evidence incomplete']),
 broker:criterion(results.trades.exit===0&&results.magnifier.exit===0&&evidence.causalMagnifier,['72 pinned independent trade fields plus 108 independently computed bounded causal magnifier fields; three original counterexamples retained; pinned reference subbar-resume-index defect adjudicated'],['Order/combined magnifier evidence incomplete']),
 visuals:criterion(evidence.nativeBarColor&&evidence.tableDimensions&&evidence.tableTooltipFont&&evidence.seriesStyles,['Native candle color, existing drawing regression, table dimensions/text/tooltip/font, actual browser series styles, offset and histogram base'],['Browser drawing/series evidence incomplete']),
 notifications:productionNotificationCriterion(notificationReceipt),
 'external-parity':{status:'NOT_VERIFIED',evidence:['Pinned independent PyneCore and upstream scalar reference are not official equivalence'],remaining:['Lawfully available independent TradingView outputs; nonblocking by explicit user authorization, not a PASS']}
}
const decision=evaluateClosure(contract,criteria,localRegressionPassed)
const report={contract:contract.version,baseline:contract.baseline,localRegressionPassed,jobs:results,oracle:{before:before.counts,after:after.counts,beforePoints:[before.matchedPoints,before.comparedPoints],afterPoints:[after.matchedPoints,after.comparedPoints],changed,regressed,triage:summarizeOracle(after.cases.filter(c=>c.status!=='matched_scalar'))},evidence,criteria:decision.items,closure:decision.closure,productionReceipt:notificationReceipt,officialParity:'unverified; nonblocking by explicit user authorization',standardActivated:false}
await writeFile(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({localRegressionPassed,oracle:after.counts,groups:Object.fromEntries(Object.entries(report.oracle.triage).map(([k,v])=>[k,v.count])),regressed,closure:report.closure,summary:join(out,'summary.json')}))
process.exitCode=!localRegressionPassed?1:decision.closure==='PASS'?0:2
