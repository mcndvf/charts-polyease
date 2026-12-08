import {DatabaseSync} from 'node:sqlite'
import {pathToFileURL} from 'node:url'
// Browser-side Hyperliquid /info rate limits reported anonymously by CHATS pages.
// upstream = Hyperliquid answered 429; cooldown/browser_budget = held back locally, no request sent.
const DAY=86400000,day=t=>new Date(t).toISOString().slice(0,10),SOURCES=['upstream','cooldown','browser_budget']
const has=(db,n)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(n)
function tally(rows){
 const out={visitors:new Set(rows.map(r=>r.visitor)).size,devices:{}}
 for(const s of SOURCES){const xs=rows.filter(r=>r.source===s);out[s]={events:xs.reduce((a,r)=>a+r.count,0),visitors:new Set(xs.map(r=>r.visitor)).size}}
 for(const r of rows)out.devices[r.device]=(out.devices[r.device]??0)+r.count
 return out
}
function grouped(rows,key){const m=new Map();for(const r of rows){const k=key(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return [...m].map(([k,xs])=>({key:k,...tally(xs),lastAt:new Date(Math.max(...xs.map(r=>r.last_at))).toISOString()}))}
const dailyKey=r=>JSON.stringify([r.day,r.visitor,r.device,r.locale,r.type,r.source,r.is_test])
const detailKey=r=>JSON.stringify([r.day,r.visitor,r.device,r.locale,r.type,r.source,r.is_test,r.version,r.module])
const dailyRows=(db,from)=>db.prepare('SELECT day,visitor,device,locale,type,source,is_test,count,first_at,last_at FROM charts_hl_rate_limit_daily WHERE day>=?').all(from)
const detailRows=(db,from)=>has(db,'charts_hl_rate_limit_detail')?db.prepare('SELECT * FROM charts_hl_rate_limit_detail WHERE day>=?').all(from):[]
const counts=(rows,key)=>Object.fromEntries(rows.map(r=>[key(r),r.count]))
// A checkpoint is a non-destructive count baseline. Original telemetry remains
// available to the existing retention policy. The transaction also advances
// the ingest baseline, so late reports wholly predating it stay excluded.
export function checkpointHlRateLimits(db,{now=Date.now(),researchRows=null}={}){
 db.exec('BEGIN IMMEDIATE')
 try{
  db.exec('CREATE TABLE IF NOT EXISTS charts_hl_rate_limit_checkpoint(id INTEGER PRIMARY KEY CHECK(id=1),reset_at INTEGER NOT NULL,daily_counts TEXT NOT NULL,detail_counts TEXT NOT NULL) STRICT')
  const daily=dailyRows(db,''),detail=detailRows(db,'')
  db.prepare('INSERT INTO charts_hl_rate_limit_checkpoint VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET reset_at=excluded.reset_at,daily_counts=excluded.daily_counts,detail_counts=excluded.detail_counts').run(now,JSON.stringify(counts(daily,dailyKey)),JSON.stringify(counts(detail,detailKey)))
  if(researchRows!==null){db.exec('CREATE TABLE IF NOT EXISTS charts_hl_research_checkpoint(id INTEGER PRIMARY KEY CHECK(id=1),reset_at INTEGER NOT NULL,counts TEXT NOT NULL) STRICT');db.prepare('INSERT INTO charts_hl_research_checkpoint VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET reset_at=excluded.reset_at,counts=excluded.counts').run(now,JSON.stringify(counts(researchRows,researchKey)))}
  db.prepare('INSERT INTO charts_hl_rate_limit_baseline VALUES(1,?) ON CONFLICT(id) DO UPDATE SET reset_at=excluded.reset_at').run(now)
  db.exec('COMMIT');return {resetAt:now,resetUTC:new Date(now).toISOString(),dailyRows:daily.length,detailRows:detail.length}
 }catch(e){db.exec('ROLLBACK');throw e}
}
function delta(rows,key,baseline){return rows.map(r=>({...r,count:r.count-(baseline[key(r)]??0),priorCount:baseline[key(r)]??0})).filter(r=>r.count>0)}
function summarizeDetails(rows,resetAt){
 const groups=new Map()
 for(const r of rows.filter(x=>!x.is_test)){
  const key=JSON.stringify([r.type,r.source,r.version,r.module]);let g=groups.get(key)
  if(!g){g={type:r.type,source:r.source,version:r.version,module:r.module,count:0,firstEventAt:null,lastEventAt:null,lastReportAt:0,weight:null,used:null,remaining:null,unknownFirst:false};groups.set(key,g)}
  g.count+=r.count;g.lastReportAt=Math.max(g.lastReportAt,r.last_report_at)
  // A cumulative row crossing the checkpoint cannot prove its first new event.
  if(!r.first_event_at||r.priorCount&&r.first_event_at<resetAt)g.unknownFirst=true
  else g.firstEventAt=Math.min(g.firstEventAt??Infinity,r.first_event_at)
  const last=r.last_event_at||null
  if(last!=null&&(g.lastEventAt==null||last>=g.lastEventAt)){g.lastEventAt=last;g.weight=r.weight;g.used=r.used;g.remaining=r.remaining}
 }
 return [...groups.values()].map(({unknownFirst,...g})=>({...g,firstEventAt:unknownFirst?null:g.firstEventAt})).sort((a,b)=>b.count-a.count)
}
const researchKey=r=>JSON.stringify([r.day,r.kind])
function readResearchRows(){let db;try{db=new DatabaseSync('/var/lib/charts-wallet-research/.raw/research.sqlite3',{readOnly:true});return db.prepare('SELECT day,kind,limited AS count FROM metrics WHERE limited>0').all()}catch{return null}finally{db?.close()}}
function researchSummary(db,rows,from,resetAt){
 if(rows===null)return {telemetry:'UNAVAILABLE',events:null,details:[]}
 const checkpoint=has(db,'charts_hl_research_checkpoint')?db.prepare('SELECT counts FROM charts_hl_research_checkpoint WHERE id=1 AND reset_at=?').get(resetAt):null
 const baseline=checkpoint?JSON.parse(checkpoint.counts):{},start=resetAt?day(resetAt):from
 const current=rows.filter(r=>r.day>=from&&r.day>=start)
 // Before the first snapshot, a nonzero reset-day total cannot be attributed to the post-reset interval.
 const partial=!checkpoint&&!!resetAt&&current.some(r=>r.day===start&&r.count>0)
 const relevant=current.filter(r=>!partial||r.day!==start)
 const details=delta(relevant,researchKey,baseline).map(({day,kind,count})=>({day,type:kind,count}))
 return {telemetry:partial?'PARTIAL':'AVAILABLE',events:partial?null:details.reduce((n,r)=>n+r.count,0),details}
}
export function collectHlRateLimits(db,{days=7,now=Date.now(),researchRows=null}={}){
 if(![1,7,30].includes(days))throw Error('INVALID_WINDOW')
 if(!has(db,'charts_hl_rate_limit_daily'))return {schema:'polyease.charts-hl-rate-limits.v1',telemetry:'NOT_INSTALLED',days}
 const from=day(Date.parse(day(now))-(days-1)*DAY)
 const resetAt=has(db,'charts_hl_rate_limit_baseline')?db.prepare('SELECT reset_at FROM charts_hl_rate_limit_baseline WHERE id=1').get()?.reset_at??null:null
 const checkpoint=has(db,'charts_hl_rate_limit_checkpoint')?db.prepare('SELECT * FROM charts_hl_rate_limit_checkpoint WHERE id=1 AND reset_at=?').get(resetAt):null
 const all=checkpoint?delta(dailyRows(db,from),dailyKey,JSON.parse(checkpoint.daily_counts)):dailyRows(db,from)
 const first=checkpoint?(all.length&&all.every(r=>!r.priorCount)?Math.min(...all.map(r=>r.first_at)):null):db.prepare('SELECT min(first_at) t FROM charts_hl_rate_limit_daily').get()?.t
 const production=all.filter(r=>!r.is_test),tests=all.filter(r=>r.is_test)
 const types=grouped(production,r=>r.type).sort((a,b)=>b.upstream.events-a.upstream.events||(b.cooldown.events+b.browser_budget.events)-(a.cooldown.events+a.browser_budget.events))
 const daily=grouped(production,r=>r.day).sort((a,b)=>b.key.localeCompare(a.key))
 const details=checkpoint?summarizeDetails(delta(detailRows(db,from),detailKey,JSON.parse(checkpoint.detail_counts)),resetAt):has(db,'charts_hl_rate_limit_detail')?db.prepare('SELECT type,source,version,module,sum(count) count,min(nullif(first_event_at,0)) firstEventAt,max(nullif(last_event_at,0)) lastEventAt,max(last_report_at) lastReportAt FROM charts_hl_rate_limit_detail WHERE day>=? AND is_test=0 GROUP BY type,source,version,module ORDER BY count DESC').all(from).map(r=>{const last=db.prepare('SELECT weight,used,remaining FROM charts_hl_rate_limit_detail WHERE day>=? AND is_test=0 AND type=? AND source=? AND version=? AND module=? ORDER BY last_event_at DESC,last_report_at DESC LIMIT 1').get(from,r.type,r.source,r.version,r.module);return {...r,...last}}):[]
 const serverAvailable=has(db,'charts_server_rate_limit'),serverFrom=Math.max(Date.parse(from),resetAt??0)
 const serverDetails=serverAvailable?db.prepare('SELECT source,module,type,sum(count) count,min(event_at) firstEventAt,max(event_at) lastEventAt FROM charts_server_rate_limit WHERE event_at>=? GROUP BY source,module,type ORDER BY count DESC').all(serverFrom):[]
 const server={telemetry:serverAvailable?'AVAILABLE':'NOT_INSTALLED',hl_upstream:serverDetails.filter(r=>r.source==='hl_upstream').reduce((a,r)=>a+r.count,0),account_http:serverDetails.filter(r=>r.source==='account_http').reduce((a,r)=>a+r.count,0),details:serverDetails}
 return {schema:'polyease.charts-hl-rate-limits.v1',telemetry:'AVAILABLE',resetAt,details,server,research:researchSummary(db,researchRows,from,resetAt),days,from,firstObservedAt:first?new Date(first).toISOString():null,production:tally(production),tests:tally(tests),types,daily}
}
async function main(){if(process.argv[2]==='--checkpoint'){const db=new DatabaseSync('/var/lib/private/charts-accounts/accounts.sqlite');try{console.log(JSON.stringify(checkpointHlRateLimits(db,{researchRows:readResearchRows()})))}finally{db.close()}return}const days=Number(process.argv[2]);if(![1,7,30].includes(days))throw Error('INVALID_WINDOW');const db=new DatabaseSync('/var/lib/private/charts-accounts/accounts.sqlite',{readOnly:true});try{console.log(JSON.stringify(collectHlRateLimits(db,{days,researchRows:readResearchRows()})))}finally{db.close()}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error('CHARTS_HL_RATE_LIMITS_UNAVAILABLE',e.name,e.code??'');process.exitCode=1})
