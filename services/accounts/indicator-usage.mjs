import {validFailureDiagnostic} from '../../public/pine/failure-diagnostics.mjs'
import {dependencyErrors} from '../../public/pine/dependency-errors.mjs'
import {isLocale} from '../../public/i18n/locales.mjs'
import {indicatorDefinitions} from '../../public/indicators.mjs'
import {growthContext} from './growth.mjs'
const modes=new Set(['indicator','strategy','advanced-strategy','alert-replay','resin-history','resin-observed','resin-live','resin-tick'])
// version, mode, no_output and timeout_load split causes that were formerly
// counted as runtime or timeout; older clients still send the original set.
const errors=new Set(['none','timeout','timeout_load','worker','unsupported','syntax','version','mode','no_output','data','runtime',...dependencyErrors])
const migrationErrors=new Set([...errors,'missing_market','missing_library','missing_tick_size','missing_context','missing_history','dataset_limit','sign_in_required','session_changed','rate_limited','revision_conflict','workspace_capacity','storage_failed','monitoring_unavailable','invalid_config','network','invalid_file','unsupported_market','workspace_changed','render_missing','empty_input','invalid_symbol','ambiguous_market','catalog_unavailable','provider_setup_required','mapping_confirmation_required','unsupported_name','unsupported_period'])
const migrationEvents={entry:['open','failure'],login_gate:['open'],login_ready:['success'],input_watchlist:['import'],input_manual:['import'],input_package:['import'],input_file:['failure'],preview:['attempt','success','failure'],catalog_load:['failure'],market_check:['failure'],pane_check:['failure'],indicator_check:['failure'],alert_check:['failure'],pine_draft:['failure'],confirm_full:['open'],confirm_partial:['open'],submit:['attempt','failure'],cloud_ack:['success'],apply:['success','failure'],render_market:['failure'],render_pine:['failure'],restore_full:['success'],restore_partial:['success'],restore_failed:['failure'],reopen:['success','failure'],omitted_market:['failure'],omitted_pine:['failure'],omitted_indicator:['failure'],omitted_alert:['failure'],omitted_chart:['failure'],started:['open'],watchlist:['import'],layout:['save'],pine:['attempt','success','failure'],alert:['save'],completed:['success'],outcome_full:['success'],outcome_partial:['success'],outcome_failed:['failure'],outcome_cancelled:['save'],workspace:['use']}
const events=new Set(['open','import','add','save','remove','attempt','success','failure','rendered','use','visit','repair_attempt','repair_success','repair_failure'])
const fields=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k))
export function validUsage(body){
 if(!fields(body,['visitor','device','locale','test','events'])||!growthContext({visitor:body.visitor,device:body.device})||!isLocale(body.locale)||typeof body.test!=='boolean'||!Array.isArray(body.events)||!body.events.length||body.events.length>32)return false
 return body.events.every(e=>{
  if(!fields(e,['kind','id','event','trigger','error','mode','version','count',...(Object.hasOwn(e??{},'diagnostic')?['diagnostic']:[])])||!events.has(e.event)||!['manual','auto'].includes(e.trigger)||!(e.kind==='migration'?migrationErrors:errors).has(e.error)||!Number.isInteger(e.count)||e.count<1||e.count>100||(['failure','repair_failure'].includes(e.event))!==(e.error!=='none'))return false
  if(Object.hasOwn(e,'diagnostic')&&(!['pine_example','pine_custom'].includes(e.kind)||e.event!=='failure'||!validFailureDiagnostic(e.diagnostic)))return false
  if(e.kind==='migration')return Object.hasOwn(migrationEvents,e.id)&&migrationEvents[e.id].includes(e.event)&&e.mode==='none'&&e.version==='none'&&e.trigger==='manual'
  if(e.kind==='site')return e.id==='site'&&e.event==='visit'&&e.mode==='none'&&e.version==='none'&&e.trigger==='manual'
  if(e.event==='visit'||e.event.startsWith('repair_')&&!['pine_example','pine_custom'].includes(e.kind))return false
  if(e.kind==='builtin')return typeof e.id==='string'&&(Object.hasOwn(indicatorDefinitions,e.id)||e.id==='KLINE_SMA')&&e.mode==='none'&&e.version==='none'&&!['open','import'].includes(e.event)
  if(e.kind==='pine_editor')return e.id==='editor'&&e.event==='open'&&e.mode==='none'&&e.version==='none'
  return ['pine_example','pine_custom'].includes(e.kind)&&typeof e.id==='string'&&/^[a-f0-9]{32}$/.test(e.id)&&modes.has(e.mode)&&['1','2','3','4','5','6','unknown'].includes(e.version)&&e.event!=='open'
 })
}
export function attachIndicatorUsage(db){
 db.exec(`CREATE TABLE IF NOT EXISTS indicator_usage_daily(day TEXT NOT NULL, visitor TEXT NOT NULL, device TEXT NOT NULL, locale TEXT NOT NULL, kind TEXT NOT NULL, indicator_id TEXT NOT NULL, event TEXT NOT NULL, trigger TEXT NOT NULL, error TEXT NOT NULL, mode TEXT NOT NULL, version TEXT NOT NULL, is_test INTEGER NOT NULL, account_id INTEGER, count INTEGER NOT NULL, first_at INTEGER NOT NULL, last_at INTEGER NOT NULL, PRIMARY KEY(day,visitor,device,locale,kind,indicator_id,event,trigger,error,mode,version,is_test)) STRICT; CREATE INDEX IF NOT EXISTS indicator_usage_time ON indicator_usage_daily(first_at);`)
 db.exec(`CREATE TABLE IF NOT EXISTS pine_failure_diagnostics(at INTEGER NOT NULL,visitor TEXT NOT NULL,account_id INTEGER,is_test INTEGER NOT NULL,device TEXT NOT NULL,locale TEXT NOT NULL,kind TEXT NOT NULL,mode TEXT NOT NULL,version TEXT NOT NULL,trigger TEXT NOT NULL,error TEXT NOT NULL,reason TEXT NOT NULL,stage TEXT NOT NULL,surface TEXT NOT NULL,count INTEGER NOT NULL) STRICT; CREATE INDEX IF NOT EXISTS pine_failure_diagnostics_time ON pine_failure_diagnostics(at);`)
 const diagnosticInsert=db.prepare('INSERT INTO pine_failure_diagnostics VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
 const diagnosticPrune=db.prepare('DELETE FROM pine_failure_diagnostics WHERE at<?')
 const insert=db.prepare(`INSERT INTO indicator_usage_daily VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET count=min(1000000,indicator_usage_daily.count+excluded.count),last_at=excluded.last_at,account_id=coalesce(excluded.account_id,indicator_usage_daily.account_id)`)
 const prune=db.prepare('DELETE FROM indicator_usage_daily WHERE last_at<?')
 let nextPrune=0
 return {record(body,account,now){if(now>=nextPrune){prune.run(now-90*86400000);diagnosticPrune.run(now-90*86400000);nextPrune=now+86400000}
  const day=new Date(now).toISOString().slice(0,10)
  db.exec('BEGIN')
  try{for(const e of body.events){insert.run(day,body.visitor,body.device,body.locale,e.kind,e.id,e.event,e.trigger,e.error,e.mode,e.version,body.test?1:0,account??null,e.count,now,now);if(e.diagnostic)diagnosticInsert.run(now,body.visitor,account??null,body.test?1:0,body.device,body.locale,e.kind,e.mode,e.version,e.trigger,e.error,e.diagnostic.reason,e.diagnostic.stage,e.diagnostic.surface,e.count)}db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }}
}
