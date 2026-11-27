import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {telegramRuleMessage} from './telegram-message.mjs'
const hash=s=>createHash('sha256').update(s).digest('hex')
const validChat=s=>typeof s==='string'&&/^[1-9][0-9]{0,18}$/.test(s)
const userName=s=>typeof s==='string'&&/^[A-Za-z0-9_]{1,32}$/.test(s)?s:null
const ttl=600000
import {LOCALES,isLocale} from '../../public/i18n/locales.mjs'
const localeList=LOCALES.map(l=>"'"+l+"'").join(',')
const localeTable=name=>`CREATE TABLE ${name}(owner INTEGER PRIMARY KEY REFERENCES accounts(id),locale TEXT NOT NULL CHECK(locale IN (${localeList}))) STRICT`
export function attachChartsTelegram(db){
 db.exec(`
 CREATE TABLE IF NOT EXISTS charts_tg_links(owner INTEGER PRIMARY KEY REFERENCES accounts(id),chat TEXT NOT NULL UNIQUE,username TEXT,linked INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS charts_tg_tokens(owner INTEGER PRIMARY KEY REFERENCES accounts(id),digest TEXT NOT NULL UNIQUE,expires INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS charts_tg_reuse(owner INTEGER PRIMARY KEY REFERENCES accounts(id),id TEXT NOT NULL UNIQUE,wallet TEXT NOT NULL,expires INTEGER NOT NULL,chat TEXT,status TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS charts_tg_rules(rule_id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id)) STRICT;
 CREATE TABLE IF NOT EXISTS charts_tg_queue(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,rule_id TEXT,coin TEXT,created INTEGER NOT NULL,status TEXT NOT NULL,updated INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS charts_tg_worker(id INTEGER PRIMARY KEY CHECK(id=1),bot TEXT NOT NULL,seen INTEGER NOT NULL) STRICT;
 `)
 // Upgrade the old three-language CHECK constraint transactionally without changing other Telegram records.
 const old=db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='charts_tg_locale'").get()
 if(!old)db.exec(localeTable('charts_tg_locale'))
 else if(!LOCALES.every(l=>old.sql.includes("'"+l+"'"))){
  db.exec('BEGIN IMMEDIATE')
  try{
   db.exec(localeTable('charts_tg_locale_next'))
   db.exec('INSERT INTO charts_tg_locale_next SELECT owner,locale FROM charts_tg_locale; DROP TABLE charts_tg_locale; ALTER TABLE charts_tg_locale_next RENAME TO charts_tg_locale')
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 if(!db.prepare('PRAGMA table_info(charts_tg_queue)').all().some(c=>c.name==='locale'))db.exec('ALTER TABLE charts_tg_queue ADD COLUMN locale TEXT')
 const locale=owner=>db.prepare('SELECT locale FROM charts_tg_locale WHERE owner=?').get(owner)?.locale??'zh-Hans'
 const link=owner=>db.prepare('SELECT * FROM charts_tg_links WHERE owner=?').get(owner)
 const pending=owner=>db.prepare('SELECT status,expires FROM charts_tg_reuse WHERE owner=?').get(owner)
 const worker=()=>db.prepare('SELECT * FROM charts_tg_worker WHERE id=1').get()
 const txn=fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
 const cancel=owner=>{
  db.prepare("UPDATE charts_tg_queue SET status='CANCELED',updated=? WHERE owner=? AND status='PENDING'").run(Date.now(),owner)
  db.prepare('DELETE FROM charts_tg_rules WHERE owner=?').run(owner)
  db.prepare('DELETE FROM charts_tg_tokens WHERE owner=?').run(owner)
  db.prepare('DELETE FROM charts_tg_reuse WHERE owner=?').run(owner)
  db.prepare('DELETE FROM v3_external_rules WHERE owner=?').run(owner)
  db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE owner=? AND status='PENDING'").run(owner)
 }
 const bind=(owner,chat,username,now)=>{
  if(!validChat(chat))throw Error('invalid_chat')
  const existing=db.prepare('SELECT owner FROM charts_tg_links WHERE chat=?').get(chat)
  if(existing&&existing.owner!==owner)return false
  // Changing destination invalidates earlier consent; same destination preserves it.
  if(link(owner)?.chat!==chat)cancel(owner)
  db.prepare('INSERT INTO charts_tg_links VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET chat=excluded.chat,username=excluded.username,linked=excluded.linked').run(owner,chat,userName(username),now)
  return true
 }
 const bot=now=>{const w=worker();return w&&now-w.seen<=90000?w.bot:null}
 const completeWithLocale=(token,chat,username,now=Date.now())=>{
  if(typeof token!=='string'||!/^charts_[A-Za-z0-9_-]{32}$/.test(token)||!validChat(chat))return {linked:false}
  return txn(()=>{
   const t=db.prepare('DELETE FROM charts_tg_tokens WHERE digest=? RETURNING owner,expires').get(hash(token))
   const linked=!!t&&t.expires>now&&bind(t.owner,chat,username,now)
   return linked?{linked:true,locale:locale(t.owner)}:{linked:false}
  })
 }
 return {
  locale,
  setLocale(owner,value){
   if(!isLocale(value))throw Error('invalid_locale')
   db.prepare('INSERT INTO charts_tg_locale VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET locale=excluded.locale').run(owner,value)
  },
  status(owner,now=Date.now()){
   const l=link(owner),r=pending(owner),t=db.prepare('SELECT expires FROM charts_tg_tokens WHERE owner=?').get(owner)
   const test=db.prepare("SELECT status,updated FROM charts_tg_queue WHERE owner=? AND rule_id IS NULL ORDER BY created DESC LIMIT 1").get(owner)
   return {locale:locale(owner),configured:!!bot(now),linked:!!l,username:l?.username??null,pending:!!t&&t.expires>now,reuse:r&&r.expires>now?r.status:null,test:test??null}
  },
  heartbeat(username,now=Date.now()){
   if(!/^[A-Za-z0-9_]{5,32}$/.test(username))throw Error('invalid_bot')
   db.prepare('INSERT INTO charts_tg_worker VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET bot=excluded.bot,seen=excluded.seen').run(username,now)
  },
  start(owner,now=Date.now()){
   const b=bot(now);if(!b)throw Error('telegram_unavailable')
   const token='charts_'+randomBytes(24).toString('base64url')
   db.prepare('DELETE FROM charts_tg_tokens WHERE expires<=?').run(now)
   db.prepare('INSERT INTO charts_tg_tokens VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET digest=excluded.digest,expires=excluded.expires').run(owner,hash(token),now+ttl)
   return {url:'https://t.me/'+b+'?start='+token,expires:now+ttl}
  },
  completeWithLocale,
  complete(token,chat,username,now=Date.now()){return completeWithLocale(token,chat,username,now).linked},
  unlink(owner){return txn(()=>{cancel(owner);db.prepare('DELETE FROM charts_tg_links WHERE owner=?').run(owner);return true})},
  block(chat){if(!validChat(chat))return false;return txn(()=>{const l=db.prepare('SELECT owner FROM charts_tg_links WHERE chat=?').get(chat);if(!l)return false;cancel(l.owner);db.prepare('DELETE FROM charts_tg_links WHERE owner=?').run(l.owner);return true})},
  requestReuse(owner,wallet,now=Date.now()){
   if(!bot(now)||typeof wallet!=='string'||!db.prepare('SELECT 1 FROM wallet_identities WHERE account_id=? AND lower(address)=?').get(owner,wallet.toLowerCase()))throw Error('verified_wallet_required')
   db.prepare("INSERT INTO charts_tg_reuse VALUES(?,?,?,?,NULL,'PENDING') ON CONFLICT(owner) DO UPDATE SET id=excluded.id,wallet=excluded.wallet,expires=excluded.expires,chat=NULL,status='PENDING'").run(owner,randomUUID(),wallet.toLowerCase(),now+ttl)
  },
  reuseRequests(now=Date.now()){return db.prepare("SELECT id,wallet FROM charts_tg_reuse WHERE status='PENDING' AND expires>? LIMIT 25").all(now)},
  reuseResult(id,chat,now=Date.now()){
   if(chat!==null&&!validChat(chat))throw Error('invalid_chat')
   return db.prepare("UPDATE charts_tg_reuse SET chat=?,status=? WHERE id=? AND status='PENDING' AND expires>?").run(chat,chat?'AVAILABLE':'UNAVAILABLE',id,now).changes===1
  },
  confirmReuse(owner,now=Date.now()){return txn(()=>{const r=db.prepare("SELECT * FROM charts_tg_reuse WHERE owner=? AND expires>? AND status='AVAILABLE'").get(owner,now);if(!r||!bind(owner,r.chat,null,now))throw Error('reuse_unavailable');db.prepare('DELETE FROM charts_tg_reuse WHERE owner=?').run(owner);return true})},
  linked:owner=>!!link(owner),
  consent(owner,id,enabled){
   if(!db.prepare('SELECT 1 FROM v3_rules WHERE id=? AND owner=?').get(id,owner))return false
   if(enabled&&!link(owner))throw Error('telegram_not_linked')
   return txn(()=>{
    if(enabled)db.prepare('INSERT OR IGNORE INTO charts_tg_rules VALUES(?,?)').run(id,owner)
    else db.prepare('DELETE FROM charts_tg_rules WHERE rule_id=? AND owner=?').run(id,owner)
    // Do not send through both the legacy wallet bridge and the independent binding.
    db.prepare('DELETE FROM v3_external_rules WHERE rule_id=? AND owner=?').run(id,owner)
    db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE rule_id=? AND owner=? AND status='PENDING'").run(id,owner)
    if(!enabled)db.prepare("UPDATE charts_tg_queue SET status='CANCELED',updated=? WHERE rule_id=? AND owner=? AND status='PENDING'").run(Date.now(),id,owner)
    return true
   })
  },
  cancelRule(id,remove=false){
   if(remove)db.prepare('DELETE FROM charts_tg_rules WHERE rule_id=?').run(id)
   db.prepare("UPDATE charts_tg_queue SET status='CANCELED',updated=? WHERE rule_id=? AND status='PENDING'").run(Date.now(),id)
  },
  enqueueRule(id,owner,rule,coin,now){
   if(link(owner)&&db.prepare('SELECT 1 FROM charts_tg_rules WHERE rule_id=? AND owner=?').get(rule,owner))db.prepare("INSERT OR IGNORE INTO charts_tg_queue(id,owner,rule_id,coin,created,status,updated) VALUES(?,?,?,?,?,'PENDING',?)").run(id,owner,rule,coin,now,now)
  },
  test(owner,now=Date.now()){
   if(!link(owner)||!bot(now))throw Error('telegram_not_linked')
   if(db.prepare("SELECT 1 FROM charts_tg_queue WHERE owner=? AND rule_id IS NULL AND created>?").get(owner,now-60000))throw Error('test_rate_limited')
   const id=randomUUID();db.prepare("INSERT INTO charts_tg_queue(id,owner,rule_id,coin,created,status,updated) VALUES(?,?,NULL,NULL,?,'PENDING',?)").run(id,owner,now,now);return id
  },
  claim(now=Date.now()){return txn(()=>{
   // Telegram has no send idempotency key. Never retry an ambiguous claimed send.
   db.prepare("UPDATE charts_tg_queue SET status='UNKNOWN',updated=? WHERE status='SENDING' AND updated<?").run(now,now-60000)
   db.prepare("UPDATE charts_tg_queue SET status='EXPIRED',updated=? WHERE status='PENDING' AND created<?").run(now,now-86400000)
   const rows=db.prepare("SELECT q.id,q.owner,q.coin,q.created,q.rule_id,l.chat FROM charts_tg_queue q JOIN charts_tg_links l ON l.owner=q.owner WHERE q.status='PENDING' ORDER BY q.created LIMIT 1").all()
   return rows.map(r=>{const language=locale(r.owner),job={id:r.id,chat:r.chat,coin:r.coin,created:r.created,test:r.rule_id===null,locale:language};
    if(r.rule_id!==null){const row=db.prepare('SELECT evidence FROM v3_events WHERE id=? AND owner=? AND rule_id=?').get(r.id,r.owner,r.rule_id);if(row)job.message=telegramRuleMessage(JSON.parse(row.evidence),language,r.id,r.coin)}
    db.prepare("UPDATE charts_tg_queue SET status='SENDING',updated=?,locale=? WHERE id=? AND status='PENDING'").run(now,language,r.id);return job})
  })},
  ack(id,status,now=Date.now()){if(!['SENT','FAILED','UNKNOWN'].includes(status))throw Error('invalid_delivery_status');return db.prepare("UPDATE charts_tg_queue SET status=?,updated=? WHERE id=? AND status='SENDING'").run(status,now,id).changes===1}
 }
}
