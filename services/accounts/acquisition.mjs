import {readFileSync} from 'node:fs'
import {SHARE_TYPES} from '../../public/share-link.mjs'
// Coarse allowlisted first-touch acquisition. No raw referrer, URL query, IP or wallet stored.
export const SOURCES=new Set(['google','bing','other_search','x','telegram','reddit','polyease','referral','direct','unknown','chatgpt','gemini','claude','perplexity','grok','copilot','deepseek','other_ai'])
const DAY=86400000
const sitemap=readFileSync(new URL('../../public/sitemap.xml',import.meta.url),'utf8')
const landings=new Set(['/other/','/wallet-research/','/wallet-research/detail/',...Array.from(sitemap.matchAll(/<loc>https:\/\/chats\.polyease\.app([^<]*)<\/loc>/g),m=>m[1]).filter(p=>!p.includes('/wallet-research/'))])
const isLanding=p=>typeof p==='string'&&landings.has(p)
export const validEntry=x=>typeof x==='string'&&/^Q(?:0[1-9]|1[0-6])$/.test(x)
export const campaigns=new Set(['wallet_activity','wallet_study','wallet_loss','wallet_consensus','wallet_weekly','wallet_share'])
export const validContent=x=>typeof x==='string'&&/^\d{8}_[a-f0-9]{12}$/.test(x)
export function validAcquisition(b){
 if(!b||Object.keys(b).some(k=>!['visitor','source','landing','entry','campaign','content','shareType'].includes(k)))return false
 const tagged=Object.hasOwn(b,'campaign')||Object.hasOwn(b,'content')
 if(Object.hasOwn(b,'shareType')&&(!SHARE_TYPES.includes(b.shareType)||tagged))return false
 return /^[a-f0-9]{32}$/.test(b.visitor??'')&&SOURCES.has(b.source)&&isLanding(b.landing)&&(!Object.hasOwn(b,'entry')||validEntry(b.entry))&&(!tagged||(['x','telegram'].includes(b.source)&&campaigns.has(b.campaign)&&validContent(b.content)))
}
export function attachAcquisition(db){
 db.exec(`CREATE TABLE IF NOT EXISTS growth_acquisition_first(visitor TEXT PRIMARY KEY,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS growth_acquisition_visits(day TEXT NOT NULL,visitor TEXT NOT NULL,first_at INTEGER NOT NULL,PRIMARY KEY(day,visitor)) STRICT;
 CREATE INDEX IF NOT EXISTS growth_acquisition_visit_time ON growth_acquisition_visits(first_at);
 CREATE TABLE IF NOT EXISTS growth_acquisition_accounts(account_id INTEGER PRIMARY KEY,visitor TEXT NOT NULL,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL,linked_at INTEGER NOT NULL) STRICT;`)
 // Existing first touches retain their original attribution when new dimensions are installed.
 for(const table of ['growth_acquisition_first','growth_acquisition_accounts']){
  for(const column of ['entry','campaign','content'])if(!db.prepare('PRAGMA table_info('+table+')').all().some(c=>c.name===column))db.exec('ALTER TABLE '+table+' ADD COLUMN '+column+' TEXT')
  if(!db.prepare('PRAGMA table_info('+table+')').all().some(c=>c.name==='share_type')){
   const allowed=SHARE_TYPES.map(type=>"'"+type+"'").join(',')
   db.exec('ALTER TABLE '+table+' ADD COLUMN share_type TEXT CHECK(share_type IN ('+allowed+'))')
  }
 }
 const first=db.prepare('INSERT INTO growth_acquisition_first(visitor,source,landing,first_at,entry,campaign,content,share_type) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING')
 const get=db.prepare('SELECT * FROM growth_acquisition_first WHERE visitor=?')
 const visit=db.prepare('INSERT INTO growth_acquisition_visits VALUES (?,?,?) ON CONFLICT DO NOTHING')
 const account=db.prepare('SELECT created_at FROM accounts WHERE id=?')
 const link=db.prepare('INSERT INTO growth_acquisition_accounts(account_id,visitor,source,landing,first_at,linked_at,entry,campaign,content,share_type) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING')
 const pruneVisits=db.prepare('DELETE FROM growth_acquisition_visits WHERE first_at<?')
 const pruneFirst=db.prepare('DELETE FROM growth_acquisition_first WHERE first_at<? AND visitor NOT IN (SELECT visitor FROM growth_acquisition_visits)')
 let nextPrune=0
 return {record(b,id,at){
  if(!validAcquisition(b))return false
  if(at>=nextPrune){pruneVisits.run(at-90*DAY);pruneFirst.run(at-90*DAY);nextPrune=at+DAY}
  first.run(b.visitor,b.source,b.landing,at,b.entry??null,b.campaign??null,b.content??null,b.shareType??null)
  const f=get.get(b.visitor)
  visit.run(new Date(at).toISOString().slice(0,10),b.visitor,at)
  // Only attribute a registration to a touch observed before the account was created.
  // Existing accounts and later/ambiguous visits remain unknown.
  const created=id==null?null:account.get(id)?.created_at
  if(Number.isFinite(created)&&created>=f.first_at&&created<=at&&created-f.first_at<=30*DAY&&at-created<=DAY)
   link.run(id,b.visitor,f.source,f.landing,f.first_at,at,f.entry??null,f.campaign??null,f.content??null,f.share_type)
  return true
 }}
}
