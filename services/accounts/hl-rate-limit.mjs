import {growthContext} from './growth.mjs'
import {isLocale} from '../../public/i18n/locales.mjs'
import {HL_RATE_TYPES,HL_RATE_SOURCES,HL_RATE_MODULES} from '../../public/hl-rate-types.mjs'
const types=new Set(HL_RATE_TYPES),sources=new Set(HL_RATE_SOURCES)
const fields=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k))
export function validHlRateLimit(body){
 if(!fields(body,['visitor','device','locale','test','events'])||!growthContext({visitor:body.visitor,device:body.device})||typeof body.locale!=='string'||body.locale.length>16||typeof body.test!=='boolean'||!Array.isArray(body.events)||!body.events.length||body.events.length>16)return false
 const seen=new Set()
 return body.events.every(e=>{
  const legacy=fields(e,['type','source','count']),detailed=fields(e,['type','source','count','module','version','firstAt','lastAt','weight','used','remaining'])
  if((!legacy&&!detailed)||!types.has(e.type)||!sources.has(e.source)||!Number.isInteger(e.count)||e.count<1||e.count>1000)return false
  if(detailed&&(!HL_RATE_MODULES.includes(e.module)||!(/^[a-f0-9]{20}$/.test(e.version)||e.version==='unknown')||!Number.isSafeInteger(e.firstAt)||!Number.isSafeInteger(e.lastAt)||e.firstAt<=0||e.firstAt>e.lastAt||![e.weight,e.used,e.remaining].every(v=>v===null||Number.isSafeInteger(v)&&v>=0&&v<=100000)))return false
  const key=[e.type,e.source,e.module??'',e.version??''].join('|');if(seen.has(key))return false;seen.add(key);return true
 })
}
export function attachHlRateLimits(db){
 db.exec(`CREATE TABLE IF NOT EXISTS charts_hl_rate_limit_daily(day TEXT NOT NULL,visitor TEXT NOT NULL,device TEXT NOT NULL,locale TEXT NOT NULL,type TEXT NOT NULL,source TEXT NOT NULL,is_test INTEGER NOT NULL,account_id INTEGER,count INTEGER NOT NULL,first_at INTEGER NOT NULL,last_at INTEGER NOT NULL,PRIMARY KEY(day,visitor,device,locale,type,source,is_test)) STRICT; CREATE INDEX IF NOT EXISTS charts_hl_rate_limit_time ON charts_hl_rate_limit_daily(last_at);`)
 db.exec(`CREATE TABLE IF NOT EXISTS charts_hl_rate_limit_detail(day TEXT NOT NULL,visitor TEXT NOT NULL,device TEXT NOT NULL,locale TEXT NOT NULL,type TEXT NOT NULL,source TEXT NOT NULL,is_test INTEGER NOT NULL,version TEXT NOT NULL,module TEXT NOT NULL,count INTEGER NOT NULL,first_event_at INTEGER NOT NULL,last_event_at INTEGER NOT NULL,last_report_at INTEGER NOT NULL,weight INTEGER,used INTEGER,remaining INTEGER,PRIMARY KEY(day,visitor,device,locale,type,source,is_test,version,module)) STRICT; CREATE TABLE IF NOT EXISTS charts_hl_rate_limit_baseline(id INTEGER PRIMARY KEY CHECK(id=1),reset_at INTEGER NOT NULL) STRICT;`)
 const detail=db.prepare(`INSERT INTO charts_hl_rate_limit_detail VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET count=min(1000000,count+excluded.count),first_event_at=CASE WHEN first_event_at=0 THEN excluded.first_event_at WHEN excluded.first_event_at=0 THEN first_event_at ELSE min(first_event_at,excluded.first_event_at) END,last_event_at=max(last_event_at,excluded.last_event_at),last_report_at=excluded.last_report_at,weight=CASE WHEN excluded.last_event_at>=last_event_at THEN excluded.weight ELSE weight END,used=CASE WHEN excluded.last_event_at>=last_event_at THEN excluded.used ELSE used END,remaining=CASE WHEN excluded.last_event_at>=last_event_at THEN excluded.remaining ELSE remaining END`)
 const baseline=db.prepare('SELECT reset_at FROM charts_hl_rate_limit_baseline WHERE id=1')
 const pruneDetail=db.prepare('DELETE FROM charts_hl_rate_limit_detail WHERE last_report_at<?')
 const insert=db.prepare(`INSERT INTO charts_hl_rate_limit_daily VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET count=min(1000000,charts_hl_rate_limit_daily.count+excluded.count),last_at=excluded.last_at,account_id=coalesce(excluded.account_id,charts_hl_rate_limit_daily.account_id)`)
 const prune=db.prepare('DELETE FROM charts_hl_rate_limit_daily WHERE last_at<?')
 db.exec(`CREATE TABLE IF NOT EXISTS charts_server_rate_limit(event_at INTEGER NOT NULL,source TEXT NOT NULL,module TEXT NOT NULL,type TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(event_at,source,module,type)) STRICT;`)
 const serverInsert=db.prepare('INSERT INTO charts_server_rate_limit VALUES(?,?,?,?,1) ON CONFLICT DO UPDATE SET count=count+1')
 const serverPrune=db.prepare('DELETE FROM charts_server_rate_limit WHERE event_at<?')
 let nextServerPrune=0,nextPrune=0
 return {recordServer(source,module,type,now){
  if(!['hl_upstream','account_http'].includes(source)||!['wallet-alert','follow-verify','follow-reconcile','account-api'].includes(module)||typeof type!=='string'||!/^[-A-Za-z0-9]{1,64}$/.test(type))return
  if(source==='hl_upstream'&&!types.has(type))type='other'
  if(now>=nextServerPrune){serverPrune.run(now-90*86400000);nextServerPrune=now+86400000}
  serverInsert.run(now,source,module,type)
 },record(body,account,now){
  if(now>=nextPrune){prune.run(now-90*86400000);pruneDetail.run(now-90*86400000);nextPrune=now+86400000}
  const day=new Date(now).toISOString().slice(0,10),locale=isLocale(body.locale)?body.locale:'unknown'
  db.exec('BEGIN')
  try{const resetAt=baseline.get()?.reset_at??0;for(const e of body.events){
   // Older bundles have only report timestamps; retain them as unknown rather than inventing occurrence time.
   if(e.lastAt!=null&&e.lastAt<resetAt)continue
   const first=e.firstAt!=null&&e.firstAt<=now+60000?Math.min(now,e.firstAt):null,last=e.lastAt!=null&&e.lastAt<=now+60000?Math.min(now,e.lastAt):null
   insert.run(day,body.visitor,body.device,locale,e.type,e.source,body.test?1:0,account??null,e.count,now,now)
   detail.run(day,body.visitor,body.device,locale,e.type,e.source,body.test?1:0,e.version??'unknown',e.module??'unknown',e.count,first??0,last??0,now,e.weight??null,e.used??null,e.remaining??null)
  }db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }}
}
