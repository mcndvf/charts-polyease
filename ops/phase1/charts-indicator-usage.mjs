// Private report. No browser identifiers, account IDs, script hashes or wallet addresses are returned.
import {DatabaseSync} from 'node:sqlite'
// Optional: without the copied catalog, engine reason codes are shown as-is.
const engineMessages=await import('./charts-pine-engine-messages.mjs').then(m=>m.engineMessages).catch(()=>({}))
import {pathToFileURL} from 'node:url'
import {loadTestWallets} from './test-wallet-manager.mjs'
import {fetchReferral} from './charts-hl-referrals.mjs'
import {readErrorBaseline,recentIndicatorRows,errorFrom} from './error-baseline.mjs'
export const pineBaselinePath='/var/lib/polyease-operations/pine-error-baseline.json'
const pineExecutionRow=r=>['pine_custom','pine_example'].includes(r.kind)&&['attempt','success','failure','repair_attempt','repair_success','repair_failure'].includes(r.event)
const DAY=86400000, distinct=a=>new Set(a).size,pct=(a,b)=>b?Math.round(a/b*10000)/100:null
const has=(db,name)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name)
const tally=(rows,event,trigger)=>rows.filter(r=>r.event===event&&(!trigger||r.trigger===trigger)).reduce((n,r)=>n+r.count,0)
const users=(rows,event)=>distinct(rows.filter(r=>!event||r.event===event).map(r=>r.visitor))
const active=rows=>rows.filter(r=>r.event==='use')
// 'use' is only emitted after a successful calculation, so `users` counts
// browsers that succeeded. `attemptUsers` counts browsers that tried at all;
// a mode or category can have attempts and zero successful users.
function counts(rows){
 const manualSuccess=tally(rows,'success','manual'),manualFailure=tally(rows,'failure','manual')
 const automaticSuccess=tally(rows,'success','auto'),automaticFailure=tally(rows,'failure','auto')
 return {users:users(rows,'use'),attemptUsers:users(rows,'attempt'),successUsers:users(rows,'success'),failureUsers:users(rows,'failure'),accounts:distinct(active(rows).filter(r=>r.account_id!=null).map(r=>r.account_id)),activeDays:distinct(active(rows).map(r=>r.day)),added:tally(rows,'add'),imports:tally(rows,'import'),saved:tally(rows,'save'),removed:tally(rows,'remove'),attempts:tally(rows,'attempt','manual'),manualSuccess,manualFailure,successPct:pct(manualSuccess,manualSuccess+manualFailure),automaticAttempts:tally(rows,'attempt','auto'),automaticSuccess,automaticFailure,rendered:tally(rows,'rendered'),reuseUsers:repeat(rows),device:{mobile:users(rows.filter(r=>r.device==='mobile'),'use'),desktop:users(rows.filter(r=>r.device==='desktop'),'use'),mobileAttempt:users(rows.filter(r=>r.device==='mobile'),'attempt'),desktopAttempt:users(rows.filter(r=>r.device==='desktop'),'attempt')}}
}
function repeat(rows){
 const days=new Map()
 for(const r of active(rows)){const key=r.visitor+'\0'+r.indicator_id;const s=days.get(key)??new Set();s.add(r.day);days.set(key,s)}
 return distinct([...days].filter(([,s])=>s.size>1).map(([k])=>k.split('\0')[0]))
}
function grouped(rows,field){const groups=new Map();for(const r of rows){const key=r[field],items=groups.get(key)??[];items.push(r);groups.set(key,items)}return [...groups].map(([key,rs])=>({key,...counts(rs)})).sort((a,b)=>b.users-a.users||b.attemptUsers-a.attemptUsers||b.added-a.added||String(a.key).localeCompare(String(b.key)))}
function retention(all,days,now){
 const first=new Map(),visits=new Map()
 for(const r of active(all)){const k=r.visitor+'\0'+r.indicator_id,dt=Date.parse(r.day),old=first.get(k);if(old==null||dt<old)first.set(k,dt);const s=visits.get(k)??new Set();s.add(dt);visits.set(k,s)}
 const end=Date.parse(new Date(now).toISOString().slice(0,10))-7*DAY
 const cohort=[...first].filter(([,dt])=>dt>=end-days*DAY&&dt<end)
 const returned=cohort.filter(([k,dt])=>[...visits.get(k)].some(d=>d>dt&&d<=dt+7*DAY)).length
 return {cohort:cohort.length,returned,pct:pct(returned,cohort.length)}
}
export function collectIndicatorUsage(db,{days=7,now=Date.now(),testAddresses=[],referral=null,baseline=null,pineBaseline=null}={}){
 if(![1,7,30].includes(days))throw Error('INVALID_WINDOW')
 const from=Date.parse(new Date(now).toISOString().slice(0,10))-(days-1)*DAY
 const installed=has(db,'indicator_usage_daily')
 const raw=installed?db.prepare('SELECT * FROM indicator_usage_daily WHERE last_at>=? AND first_at<=? ORDER BY first_at').all(now-90*DAY,now):[]
 const wallets=has(db,'wallet_identities')?db.prepare('SELECT account_id,address FROM wallet_identities').all():[]
 const tests=new Set(testAddresses.filter(Boolean).map(x=>x.toLowerCase()))
 const excluded=new Set(wallets.filter(w=>tests.has(w.address.toLowerCase())).map(w=>w.account_id))
 const growth=has(db,'growth_wallet_events')?db.prepare('SELECT visitor,account_id,event,first_at FROM growth_wallet_events WHERE first_at>=? AND first_at<=?').all(now-90*DAY,now):[]
 const testBrowsers=new Set([...raw.filter(r=>r.is_test||excluded.has(r.account_id)),...growth.filter(r=>excluded.has(r.account_id))].map(r=>r.visitor))
 const eligible=raw.filter(r=>!testBrowsers.has(r.visitor)&&!excluded.has(r.account_id)),executionBaseline=pineBaseline&&(!baseline||pineBaseline.at>baseline.at)?pineBaseline:baseline,recent=recentIndicatorRows(eligible.filter(r=>!pineExecutionRow(r)),baseline,from).concat(recentIndicatorRows(eligible.filter(pineExecutionRow),executionBaseline,from)),migrationRows=recent.filter(r=>r.kind==='migration')
 const all=eligible.filter(r=>r.kind!=='migration'),selected=recent.filter(r=>r.kind!=='migration')
 const migrationSteps=[['started','open'],['watchlist','import'],['layout','save'],['pine','attempt'],['pine','success'],['pine','failure'],['alert','save'],['completed','success'],['outcome_full','success'],['outcome_partial','success'],['outcome_failed','failure'],['outcome_cancelled','save'],['workspace','use']].map(([id,event])=>{const rows=migrationRows.filter(r=>r.indicator_id===id&&r.event===event);return {key:id+'_'+event,browsers:distinct(rows.map(r=>r.visitor)),count:rows.reduce((n,r)=>n+r.count,0)}})
 const countOutcome=key=>migrationSteps.find(x=>x.key===key)?.count??0
 const full=countOutcome('outcome_full_success'),partial=countOutcome('outcome_partial_success'),failed=countOutcome('outcome_failed_failure'),cancelled=countOutcome('outcome_cancelled_save'),legacy=countOutcome('completed_success'),total=full+partial+failed
 const pineFailures=migrationRows.filter(r=>r.indicator_id==='pine'&&r.event==='failure')
 const migration={steps:migrationSteps,outcomes:{full,partial,failed,cancelled,legacy,total,fullPct:pct(full,total),partialPct:pct(partial,total),failedPct:pct(failed,total)},errors:[...new Set(pineFailures.map(r=>r.error))].map(key=>({key,count:pineFailures.filter(r=>r.error===key).reduce((n,r)=>n+r.count,0)}))}

 // Authoritative commits are independent of best-effort browser telemetry.
 const committed=has(db,'workspace_migrations')?db.prepare('SELECT owner,created,result FROM workspace_migrations WHERE created>=? AND created<=?').all(errorFrom(from,baseline),now):[]
 const testCommits=committed.filter(r=>excluded.has(r.owner))
 const realCommits=committed.filter(r=>!excluded.has(r.owner))
 function commitCounts(rs){
  const result={commits:rs.length,accounts:distinct(rs.map(r=>r.owner)),panes:0,symbols:0,indicators:0,pine:0,alerts:0,enabledAlerts:0}
  for(const r of rs){const d=JSON.parse(r.result),w=d.workspace??{},panes=w.panes??[];result.panes+=w.layout??0;result.symbols+=w.watch?.length??0;result.indicators+=panes.reduce((n,p)=>n+(p.indicators?.length??0),0);result.pine+=panes.reduce((n,p)=>n+(p.pine?.length??0),0);result.alerts+=d.rules?.length??0;result.enabledAlerts+=(d.rules??[]).filter(a=>a.enabled===true).length}
  return result
 }
 const stages=[['entry','open'],['login_gate','open'],['login_ready','success'],['input_watchlist','import'],['input_manual','import'],['input_package','import'],['preview','attempt'],['preview','success'],['confirm_full','open'],['confirm_partial','open'],['outcome_cancelled','save'],['submit','attempt'],['cloud_ack','success'],['apply','success'],['restore_full','success'],['restore_partial','success'],['restore_failed','failure'],['reopen','success']]
 const stageCount=(id,event,rows=migrationRows)=>{const rs=rows.filter(r=>r.indicator_id===id&&r.event===event);return {key:id+'_'+event,browsers:distinct(rs.map(r=>r.visitor)),accounts:distinct(rs.filter(r=>r.account_id!=null).map(r=>r.account_id)),count:rs.reduce((n,r)=>n+r.count,0)}}
 const failureStages=new Set(['entry','input_file','preview','catalog_load','market_check','pane_check','indicator_check','alert_check','pine_draft','pine','submit','apply','render_market','render_pine','restore_failed','reopen','omitted_market','omitted_pine','omitted_indicator','omitted_alert','omitted_chart'])
 const problems=new Map()
 for(const r of migrationRows.filter(r=>r.event==='failure'&&failureStages.has(r.indicator_id))){const key=r.indicator_id+'|'+r.error;const a=problems.get(key)??[];a.push(r);problems.set(key,a)}
 const observed=stages.map(([id,event])=>stageCount(id,event))
 const n=key=>observed.find(x=>x.key===key)?.count??0
 const restored=n('restore_full_success')+n('restore_partial_success')+n('restore_failed_failure')
 migration.current={commitAvailable:has(db,'workspace_migrations'),committed:commitCounts(realCommits),testCommitted:commitCounts(testCommits),stages:observed,restored:{full:n('restore_full_success'),partial:n('restore_partial_success'),failed:n('restore_failed_failure'),observed:restored,fullPct:pct(n('restore_full_success'),restored)},problems:[...problems].map(([key,rs])=>({stage:key.split('|')[0],error:key.split('|')[1],browsers:distinct(rs.map(r=>r.visitor)),count:rs.reduce((a,r)=>a+r.count,0)})).sort((a,b)=>b.count-a.count),daily:[...new Set([...realCommits.map(r=>new Date(r.created).toISOString().slice(0,10)),...migrationRows.map(r=>r.day)])].sort().map(day=>({day,...commitCounts(realCommits.filter(r=>new Date(r.created).toISOString().slice(0,10)===day)),opened:stageCount('entry','open',migrationRows.filter(r=>r.day===day)).browsers,full:stageCount('restore_full','success',migrationRows.filter(r=>r.day===day)).count,partial:stageCount('restore_partial','success',migrationRows.filter(r=>r.day===day)).count,failed:stageCount('restore_failed','failure',migrationRows.filter(r=>r.day===day)).count}))}
 const builtin=selected.filter(r=>r.kind==='builtin'),custom=selected.filter(r=>r.kind==='pine_custom'),example=selected.filter(r=>r.kind==='pine_example'),pine=[...custom,...example]
 const used=new Set(active(selected).map(r=>r.visitor))
 const linked=new Set([...active(selected).map(r=>r.account_id),...growth.filter(r=>used.has(r.visitor)&&r.first_at>=from).map(r=>r.account_id)].filter(v=>v!=null&&!excluded.has(v)))
 const linkedWallets=wallets.filter(w=>linked.has(w.account_id)),official=referral?.complete?new Set(referral.rows.map(r=>r.wallet.toLowerCase())):null
 const diagnosticInstalled=has(db,'pine_failure_diagnostics')
 const diagnosticRows=diagnosticInstalled?db.prepare('SELECT at,visitor,account_id,is_test,device,locale,kind,mode,version,trigger,error,reason,stage,surface,count FROM pine_failure_diagnostics WHERE at>=? AND at<=? ORDER BY at DESC').all(errorFrom(from,executionBaseline),now):[]
 const diagnosticGroups=new Map()
 for(const r of diagnosticRows){
  if(r.is_test||testBrowsers.has(r.visitor)||excluded.has(r.account_id))continue
  const key=JSON.stringify([r.kind,r.mode,r.version,r.trigger,r.error,r.reason,r.stage,r.surface,r.device,r.locale])
  let g=diagnosticGroups.get(key)
  if(!g){const {kind,mode,version,trigger,error,reason,stage,surface,device,locale}=r;g={kind,mode,version,trigger,error,reason,...(Object.hasOwn(engineMessages,reason)?{message:engineMessages[reason]}:{}),stage,surface,device,locale,count:0,firstAt:r.at,lastAt:r.at};diagnosticGroups.set(key,g)}
  g.count+=r.count;g.firstAt=Math.min(g.firstAt,r.at)
 }
 const failureDiagnostics={from:new Date(errorFrom(from,executionBaseline)).toISOString(),installed:diagnosticInstalled,observed:[...diagnosticGroups.values()].reduce((n,r)=>n+r.count,0),groups:[...diagnosticGroups.values()].sort((a,b)=>b.lastAt-a.lastAt)}
 const modes=grouped(pine,'mode'),versions=grouped(pine,'version')
 const languageNames={'en':'English','zh-Hans':'简体中文','zh-Hant':'繁體中文','es':'Español','ko':'한국어','pt-BR':'Português (Brasil)','tr':'Türkçe','de':'Deutsch','ja':'日本語','fr':'Français','vi':'Tiếng Việt','id':'Bahasa Indonesia','ru':'Русский','th':'ไทย','hi':'हिन्दी','ar':'العربية','uk':'Українська'}
 const languages=Object.entries(languageNames).map(([key,name])=>{const rows=selected.filter(r=>r.locale===key),site=rows.filter(r=>r.kind==='site'),c=counts(rows.filter(r=>r.kind==='pine_custom'));return {key,name,visitors:users(site,'visit'),accounts:distinct(site.filter(r=>r.account_id!=null).map(r=>r.account_id)),indicatorUsers:users(rows,'use'),customUsers:c.users,customAttemptUsers:c.attemptUsers,customSuccessUsers:c.successUsers,customSuccess:c.manualSuccess,customFailure:c.manualFailure,customSuccessPct:c.successPct,mobileVisitors:users(site.filter(r=>r.device==='mobile'),'visit'),desktopVisitors:users(site.filter(r=>r.device==='desktop'),'visit')}}).sort((a,b)=>b.visitors-a.visitors||b.indicatorUsers-a.indicatorUsers||a.key.localeCompare(b.key))
 const site=selected.filter(r=>r.kind==='site')
 return {schema:'polyease.charts-indicator-usage.v1',days,from:new Date(from).toISOString(),pineErrorBaselineAt:executionBaseline?new Date(executionBaseline.at).toISOString():null,pineErrorFrom:new Date(errorFrom(from,executionBaseline)).toISOString(),errorBaselineAt:baseline?new Date(baseline.at).toISOString():null,errorFrom:new Date(errorFrom(from,baseline)).toISOString(),to:new Date(now).toISOString(),telemetry:installed?'AVAILABLE':'NOT_INSTALLED',firstObservedAt:all.length?new Date(all[0].first_at).toISOString():null,excludedTestBrowsers:testBrowsers.size,
 siteVisitors:users(site,'visit'),languages,migration,failureDiagnostics,pineRepairs:{attempts:tally(pine,'repair_attempt'),attemptBrowsers:users(pine,'repair_attempt'),successes:tally(pine,'repair_success'),failures:tally(pine,'repair_failure')},total:counts(selected),builtin:counts(builtin),custom:counts(custom),example:counts(example),retention:retention(all.filter(r=>r.kind!=='pine_editor'),days,now),customRetention:retention(all.filter(r=>r.kind==='pine_custom'),days,now),
 rank:grouped(builtin,'indicator_id'),modes,versions,errors:[...new Set(pine.filter(r=>r.event==='failure').map(r=>r.error))].sort().map(key=>({key,users:users(pine.filter(r=>r.error===key),'failure'),manual:tally(pine.filter(r=>r.error===key),'failure','manual'),auto:tally(pine.filter(r=>r.error===key),'failure','auto')})),
 funnel:{editorUsers:users(selected.filter(r=>r.kind==='pine_editor'),'open'),importUsers:users(custom,'import'),attemptUsers:users(custom,'attempt'),successUsers:users(custom,'success'),renderedUsers:users(custom,'rendered'),reuseUsers:repeat(custom)},
 daily:[...new Set(selected.map(r=>r.day))].sort().map(day=>({day,users:users(selected.filter(r=>r.day===day),'use'),customUsers:users(custom.filter(r=>r.day===day),'use')})),
 conversion:{linkedAccounts:linked.size,verifiedWalletAccounts:linkedWallets.length,referralClaimAccounts:distinct(growth.filter(r=>linked.has(r.account_id)&&r.event==='referral_claim'&&r.first_at>=from).map(r=>r.account_id)),confirmedReferralAccounts:official?linkedWallets.filter(w=>official.has(w.address.toLowerCase())).length:null}}
}
async function main(){const days=Number(process.argv[2]);if(![1,7,30].includes(days))throw Error('INVALID_WINDOW');const db=new DatabaseSync('/var/lib/private/charts-accounts/accounts.sqlite',{readOnly:true});try{const tests=loadTestWallets().flatMap(w=>[w.address,w.owner]);let referral=null;try{referral=await fetchReferral()}catch{}console.log(JSON.stringify(collectIndicatorUsage(db,{days,testAddresses:tests,referral,baseline:readErrorBaseline(),pineBaseline:readErrorBaseline(pineBaselinePath)})))}finally{db.close()}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error('CHARTS_INDICATOR_USAGE_UNAVAILABLE',e.name,e.code??'');process.exitCode=1})
