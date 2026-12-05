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
export function collectHlRateLimits(db,{days=7,now=Date.now()}={}){
 if(![1,7,30].includes(days))throw Error('INVALID_WINDOW')
 if(!has(db,'charts_hl_rate_limit_daily'))return {schema:'polyease.charts-hl-rate-limits.v1',telemetry:'NOT_INSTALLED',days}
 const from=day(Date.parse(day(now))-(days-1)*DAY)
 const all=db.prepare('SELECT day,visitor,device,locale,type,source,is_test,count,first_at,last_at FROM charts_hl_rate_limit_daily WHERE day>=?').all(from)
 const first=db.prepare('SELECT min(first_at) t FROM charts_hl_rate_limit_daily').get()?.t
 const production=all.filter(r=>!r.is_test),tests=all.filter(r=>r.is_test)
 const types=grouped(production,r=>r.type).sort((a,b)=>b.upstream.events-a.upstream.events||(b.cooldown.events+b.browser_budget.events)-(a.cooldown.events+a.browser_budget.events))
 const daily=grouped(production,r=>r.day).sort((a,b)=>b.key.localeCompare(a.key))
 const details=has(db,'charts_hl_rate_limit_detail')?db.prepare('SELECT type,source,version,module,sum(count) count,min(nullif(first_event_at,0)) firstEventAt,max(nullif(last_event_at,0)) lastEventAt,max(last_report_at) lastReportAt FROM charts_hl_rate_limit_detail WHERE day>=? AND is_test=0 GROUP BY type,source,version,module ORDER BY count DESC').all(from).map(r=>{const last=db.prepare('SELECT weight,used,remaining FROM charts_hl_rate_limit_detail WHERE day>=? AND is_test=0 AND type=? AND source=? AND version=? AND module=? ORDER BY last_event_at DESC,last_report_at DESC LIMIT 1').get(from,r.type,r.source,r.version,r.module);return {...r,...last}}):[]
 const resetAt=has(db,'charts_hl_rate_limit_baseline')?db.prepare('SELECT reset_at FROM charts_hl_rate_limit_baseline WHERE id=1').get()?.reset_at??null:null
 return {schema:'polyease.charts-hl-rate-limits.v1',telemetry:'AVAILABLE',resetAt,details,days,from,firstObservedAt:first?new Date(first).toISOString():null,production:tally(production),tests:tally(tests),types,daily}
}
async function main(){const days=Number(process.argv[2]);if(![1,7,30].includes(days))throw Error('INVALID_WINDOW');const db=new DatabaseSync('/var/lib/private/charts-accounts/accounts.sqlite',{readOnly:true});try{console.log(JSON.stringify(collectHlRateLimits(db,{days})))}finally{db.close()}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error('CHARTS_HL_RATE_LIMITS_UNAVAILABLE',e.name,e.code??'');process.exitCode=1})
