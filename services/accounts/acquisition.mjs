import {readFileSync} from 'node:fs'
// Coarse allowlisted first-touch acquisition. No raw referrer, URL query, IP or wallet stored.
export const SOURCES=new Set(['google','bing','other_search','x','telegram','reddit','polyease','referral','direct','unknown','chatgpt','gemini','claude','perplexity','grok','copilot','deepseek','other_ai'])
const DAY=86400000
const sitemap=readFileSync(new URL('../../public/sitemap.xml',import.meta.url),'utf8')
const landings=new Set(['/other/',...Array.from(sitemap.matchAll(/<loc>https:\/\/chats\.polyease\.app([^<]*)<\/loc>/g),m=>m[1])])
const isLanding=p=>typeof p==='string'&&landings.has(p)
export function validAcquisition(b){return b&&Object.keys(b).length===3&&/^[a-f0-9]{32}$/.test(b.visitor??'')&&SOURCES.has(b.source)&&isLanding(b.landing)}
export function attachAcquisition(db){
 db.exec(`CREATE TABLE IF NOT EXISTS growth_acquisition_first(visitor TEXT PRIMARY KEY,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS growth_acquisition_visits(day TEXT NOT NULL,visitor TEXT NOT NULL,first_at INTEGER NOT NULL,PRIMARY KEY(day,visitor)) STRICT;
 CREATE INDEX IF NOT EXISTS growth_acquisition_visit_time ON growth_acquisition_visits(first_at);
 CREATE TABLE IF NOT EXISTS growth_acquisition_accounts(account_id INTEGER PRIMARY KEY,visitor TEXT NOT NULL,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL,linked_at INTEGER NOT NULL) STRICT;`)
 const first=db.prepare('INSERT INTO growth_acquisition_first VALUES (?,?,?,?) ON CONFLICT DO NOTHING')
 const get=db.prepare('SELECT * FROM growth_acquisition_first WHERE visitor=?')
 const visit=db.prepare('INSERT INTO growth_acquisition_visits VALUES (?,?,?) ON CONFLICT DO NOTHING')
 const account=db.prepare('SELECT created_at FROM accounts WHERE id=?')
 const link=db.prepare('INSERT INTO growth_acquisition_accounts VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING')
 const pruneVisits=db.prepare('DELETE FROM growth_acquisition_visits WHERE first_at<?')
 const pruneFirst=db.prepare('DELETE FROM growth_acquisition_first WHERE first_at<? AND visitor NOT IN (SELECT visitor FROM growth_acquisition_visits)')
 let nextPrune=0
 return {record(b,id,at){
  if(!validAcquisition(b))return false
  if(at>=nextPrune){pruneVisits.run(at-90*DAY);pruneFirst.run(at-90*DAY);nextPrune=at+DAY}
  first.run(b.visitor,b.source,b.landing,at)
  const f=get.get(b.visitor)
  visit.run(new Date(at).toISOString().slice(0,10),b.visitor,at)
  // Only attribute a registration to a touch observed before the account was created.
  // Existing accounts and later/ambiguous visits remain unknown.
  const created=id==null?null:account.get(id)?.created_at
  if(Number.isFinite(created)&&created>=f.first_at&&created<=at&&created-f.first_at<=30*DAY&&at-created<=DAY)
   link.run(id,b.visitor,f.source,f.landing,f.first_at,at)
  return true
 }}
}
