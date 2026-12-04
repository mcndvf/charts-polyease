import {growthContext} from './growth.mjs'
import {isLocale} from '../../public/i18n/locales.mjs'
import {HL_RATE_TYPES,HL_RATE_SOURCES} from '../../public/hl-rate-types.mjs'
const types=new Set(HL_RATE_TYPES),sources=new Set(HL_RATE_SOURCES)
const fields=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k))
export function validHlRateLimit(body){
 if(!fields(body,['visitor','device','locale','test','events'])||!growthContext({visitor:body.visitor,device:body.device})||typeof body.locale!=='string'||body.locale.length>16||typeof body.test!=='boolean'||!Array.isArray(body.events)||!body.events.length||body.events.length>16)return false
 const seen=new Set()
 return body.events.every(e=>{
  if(!fields(e,['type','source','count'])||!types.has(e.type)||!sources.has(e.source)||!Number.isInteger(e.count)||e.count<1||e.count>1000)return false
  const key=e.type+'|'+e.source;if(seen.has(key))return false;seen.add(key);return true
 })
}
export function attachHlRateLimits(db){
 db.exec(`CREATE TABLE IF NOT EXISTS charts_hl_rate_limit_daily(day TEXT NOT NULL,visitor TEXT NOT NULL,device TEXT NOT NULL,locale TEXT NOT NULL,type TEXT NOT NULL,source TEXT NOT NULL,is_test INTEGER NOT NULL,account_id INTEGER,count INTEGER NOT NULL,first_at INTEGER NOT NULL,last_at INTEGER NOT NULL,PRIMARY KEY(day,visitor,device,locale,type,source,is_test)) STRICT; CREATE INDEX IF NOT EXISTS charts_hl_rate_limit_time ON charts_hl_rate_limit_daily(last_at);`)
 const insert=db.prepare(`INSERT INTO charts_hl_rate_limit_daily VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET count=min(1000000,charts_hl_rate_limit_daily.count+excluded.count),last_at=excluded.last_at,account_id=coalesce(excluded.account_id,charts_hl_rate_limit_daily.account_id)`)
 const prune=db.prepare('DELETE FROM charts_hl_rate_limit_daily WHERE last_at<?')
 let nextPrune=0
 return {record(body,account,now){
  if(now>=nextPrune){prune.run(now-90*86400000);nextPrune=now+86400000}
  const day=new Date(now).toISOString().slice(0,10),locale=isLocale(body.locale)?body.locale:'unknown'
  db.exec('BEGIN')
  try{for(const e of body.events)insert.run(day,body.visitor,body.device,locale,e.type,e.source,body.test?1:0,account??null,e.count,now,now);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }}
}
