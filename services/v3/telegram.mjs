import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {buildWalletOpeningLink,buildHistoricalFillLink} from '../../public/deeplink.mjs'
import {positionResearchLink} from '../../public/wallet-research/position-layout.mjs'
import {OPENING_WINDOW} from './wallet-openings.mjs'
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
 CREATE TABLE IF NOT EXISTS charts_wallet_follows(owner INTEGER NOT NULL REFERENCES accounts(id),address TEXT NOT NULL,weekly INTEGER NOT NULL DEFAULT 0,next_at INTEGER NOT NULL,PRIMARY KEY(owner,address)) STRICT;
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
 if(!db.prepare('PRAGMA table_info(charts_tg_queue)').all().some(c=>c.name==='wallet_message'))db.exec('ALTER TABLE charts_tg_queue ADD COLUMN wallet_message TEXT')
 if(!db.prepare('PRAGMA table_info(charts_tg_queue)').all().some(c=>c.name==='wallet_address'))db.exec('ALTER TABLE charts_tg_queue ADD COLUMN wallet_address TEXT')
 if(!db.prepare('PRAGMA table_info(charts_tg_queue)').all().some(c=>c.name==='wallet_url'))db.exec('ALTER TABLE charts_tg_queue ADD COLUMN wallet_url TEXT')
 if(!db.prepare('PRAGMA table_info(charts_wallet_follows)').all().some(c=>c.name==='open_since'))db.exec('ALTER TABLE charts_wallet_follows ADD COLUMN open_since INTEGER')
 if(!db.prepare('PRAGMA table_info(charts_wallet_follows)').all().some(c=>c.name==='site_since'))db.exec('ALTER TABLE charts_wallet_follows ADD COLUMN site_since INTEGER')
 db.exec('CREATE INDEX IF NOT EXISTS charts_tg_recent_test ON charts_tg_queue(owner,created DESC) WHERE rule_id IS NULL AND wallet_message IS NULL')
 const locale=owner=>db.prepare('SELECT locale FROM charts_tg_locale WHERE owner=?').get(owner)?.locale??'zh-Hans'
 const link=owner=>db.prepare('SELECT * FROM charts_tg_links WHERE owner=?').get(owner)
 const pending=owner=>db.prepare('SELECT status,expires FROM charts_tg_reuse WHERE owner=?').get(owner)
 const worker=()=>db.prepare('SELECT * FROM charts_tg_worker WHERE id=1').get()
 const txn=fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
 const cancel=owner=>{
  db.prepare('UPDATE charts_wallet_follows SET weekly=0,open_since=NULL WHERE owner=?').run(owner)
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
   const test=db.prepare("SELECT status,updated FROM charts_tg_queue WHERE owner=? AND rule_id IS NULL AND wallet_message IS NULL ORDER BY created DESC LIMIT 1").get(owner)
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
  walletFollows(owner){return db.prepare('SELECT address,weekly,next_at,open_since,site_since FROM charts_wallet_follows WHERE owner=? ORDER BY address').all(owner)},
  setWalletFollow(owner,address,follow,weekly,now=Date.now(),openings=undefined,site=undefined){
   if(!/^0x[0-9a-f]{40}$/.test(address)||typeof follow!=='boolean'||typeof weekly!=='boolean'||(!follow&&(weekly||openings||site))||(openings!==undefined&&typeof openings!=='boolean')||(site!==undefined&&typeof site!=='boolean'))throw Error('invalid_wallet_follow')
   return txn(()=>{
    const prior=db.prepare('SELECT weekly,next_at,open_since,site_since FROM charts_wallet_follows WHERE owner=? AND address=?').get(owner,address)
    if(follow){
     if((weekly||openings)&&!link(owner))throw Error('telegram_not_linked')
     if(!prior&&db.prepare('SELECT count(*) AS n FROM charts_wallet_follows WHERE owner=?').get(owner).n>=20)throw Error('wallet_follow_limit')
     const since=openings===false?null:openings===true?(prior?.open_since??now):(prior?.open_since??null)
     const siteSince=site===false?null:site===true?(prior?.site_since??now):(prior?.site_since??null)
     db.prepare('INSERT INTO charts_wallet_follows(owner,address,weekly,next_at,open_since,site_since) VALUES(?,?,?,?,?,?) ON CONFLICT(owner,address) DO UPDATE SET weekly=excluded.weekly,next_at=excluded.next_at,open_since=excluded.open_since,site_since=excluded.site_since').run(owner,address,Number(weekly),prior?.weekly&&weekly?prior.next_at:now+7*86400000,since,siteSince)
    }else db.prepare('DELETE FROM charts_wallet_follows WHERE owner=? AND address=?').run(owner,address)
    if(!follow||!weekly)db.prepare("UPDATE charts_tg_queue SET status='CANCELED',updated=? WHERE owner=? AND wallet_address=? AND status='PENDING' AND id LIKE 'wallet-week:%'").run(now,owner,address)
    if(!follow||openings===false)db.prepare("UPDATE charts_tg_queue SET status='CANCELED',updated=? WHERE owner=? AND wallet_address=? AND status='PENDING' AND (id LIKE 'wallet-open:%' OR id LIKE 'wallet-exit:%')").run(now,owner,address)
    return true
   })
  },
  openingWallets(){return db.prepare('SELECT DISTINCT f.address FROM charts_wallet_follows f LEFT JOIN charts_tg_links l ON l.owner=f.owner WHERE f.site_since IS NOT NULL OR (f.open_since IS NOT NULL AND l.owner IS NOT NULL) ORDER BY f.address').all().map(r=>r.address)},
  enqueueWalletOpenings(address,events,now=Date.now()){
   return txn(()=>{
    const follows=db.prepare('SELECT f.owner,f.open_since FROM charts_wallet_follows f JOIN charts_tg_links l ON l.owner=f.owner WHERE f.address=? AND f.open_since IS NOT NULL').all(address)
    let n=0
    for(const f of follows)for(const e of events){
     if(e.time<f.open_since||e.time<now-OPENING_WINDOW||e.time>now)continue
     const lang=locale(f.owner),zh=lang==='zh-Hans'||lang==='zh-Hant',hant=lang==='zh-Hant'
     const title=zh?(hant?'CHATS 關注錢包新開倉':'CHATS 关注钱包新开仓'):'CHATS · Followed wallet opened a position'
     const side=zh?(e.side==='long'?'多':'空'):(e.side==='long'?'Long':'Short')
     const notice=zh?(hant?'歷史成交提醒，非即時報價或交易指令。':'历史成交提醒，非实时报价或交易指令。'):'Observed fill, not a live quote or trade instruction.'
     const url=buildWalletOpeningLink({wallet:address,coin:e.coin,side:e.side,time:e.time,base:'https://chats.polyease.app/'})
     if(!url)continue
     const history=buildHistoricalFillLink({wallet:address,coin:e.coin,time:e.time,tid:e.tid,locale:lang,compose:true})
     const message=[title,address,e.coin+' · '+side,'Fill price: '+e.price,'Fill size: '+e.size,new Date(e.time).toISOString(),notice,'https://chats.polyease.app/wallet-research/'+address+'/',history?'https://chats.polyease.app'+history:null].filter(Boolean).join('\n')
     const id='wallet-open:'+f.owner+':'+address+':'+e.coin+':'+e.tid
     n+=db.prepare("INSERT OR IGNORE INTO charts_tg_queue(id,owner,rule_id,coin,created,status,updated,wallet_message,wallet_address,wallet_url) VALUES(?,?,NULL,?,?,'PENDING',?,?,?,?)").run(id,f.owner,e.coin,e.time,now,message,address,url).changes
    }
    return n
   })
  },
  // Leader exits for followers who opted into position alerts (same consent as openings).
  // Full closes link to the follow chart with the close prefilled; reductions link to the chart.
  enqueueWalletExits(address,events,now=Date.now()){
   return txn(()=>{
    const follows=db.prepare('SELECT f.owner,f.open_since FROM charts_wallet_follows f JOIN charts_tg_links l ON l.owner=f.owner WHERE f.address=? AND f.open_since IS NOT NULL').all(address)
    let n=0
    for(const f of follows)for(const e of events){
     if(e.time<f.open_since||e.time<now-OPENING_WINDOW||e.time>now||!['close','reduce'].includes(e.kind))continue
     const lang=locale(f.owner),zh=lang==='zh-Hans'||lang==='zh-Hant',hant=lang==='zh-Hant'
     const side=zh?(e.side==='long'?'多':'空'):(e.side==='long'?'Long':'Short')
     const title=e.kind==='close'?(zh?(hant?'CHATS 關注錢包已平倉':'CHATS 关注钱包已平仓'):'CHATS · Followed wallet closed a position'):(zh?(hant?'CHATS 關注錢包大幅減倉':'CHATS 关注钱包大幅减仓'):'CHATS · Followed wallet cut a position')
     const detail=e.kind==='close'?(zh?(hant?'已平倉 · 成交價 ':'已平仓 · 成交价 '):'Closed · fill price ')+e.price:(zh?(hant?'減倉 ':'减仓 '):'Reduced ')+e.reducedPct+'% · '+(zh?(hant?'成交價 ':'成交价 '):'fill price ')+e.price
     const hint=zh?(hant?'如你也持有同向倉位，可打開圖表檢查並自行決定是否同步平倉；不會自動下單。':'如你也持有同向仓位，可打开图表检查并自行决定是否同步平仓；不会自动下单。'):'If you hold the same side, open the chart to review and decide whether to close. No order is sent automatically.'
     const base=positionResearchLink(address,[e.coin]);if(!base)continue
     const url='https://chats.polyease.app'+base+(e.kind==='close'?'&leader_closed='+encodeURIComponent(e.coin):'')
     const history=e.kind==='close'?buildHistoricalFillLink({wallet:address,coin:e.coin,time:e.time,tid:e.tid,locale:lang,compose:true}):null
     const message=[title,address,e.coin+' · '+side,detail,new Date(e.time).toISOString(),hint,history?'https://chats.polyease.app'+history:'https://chats.polyease.app/wallet-research/'+address+'/'].filter(Boolean).join('\n')
     const key=e.kind==='close'?'close:'+e.tid:'reduce:'+e.bucket
     const id='wallet-exit:'+f.owner+':'+address+':'+e.coin+':'+key
     n+=db.prepare("INSERT OR IGNORE INTO charts_tg_queue(id,owner,rule_id,coin,created,status,updated,wallet_message,wallet_address,wallet_url) VALUES(?,?,NULL,?,?,'PENDING',?,?,?,?)").run(id,f.owner,e.coin,e.time,now,message,address,url).changes
    }
    return n
   })
  },
  enqueueWalletDigests(snapshot,now=Date.now()){
   if(snapshot?.schema!=='charts.public-wallet-research.v1'||!Array.isArray(snapshot.wallets)||!Number.isFinite(Date.parse(snapshot.captured_at))||now-Date.parse(snapshot.captured_at)>2*3600000||Date.parse(snapshot.captured_at)>now+60000)return 0
   const map=new Map(snapshot.wallets.map(w=>[w.address,w]))
   return txn(()=>{
    const due=db.prepare('SELECT f.* FROM charts_wallet_follows f JOIN charts_tg_links l ON l.owner=f.owner WHERE f.weekly=1 AND f.next_at<=? ORDER BY f.next_at LIMIT 100').all(now)
    let n=0
    for(const f of due){
     const w=map.get(f.address),p=w?.periods?.week
     if(!Number.isFinite(p?.pnl)||!Number.isFinite(p?.roi))continue
     const lang=locale(f.owner),zh=lang==='zh-Hans'||lang==='zh-Hant',hant=lang==='zh-Hant'
     const title=zh?(hant?'CHATS 錢包每週觀察':'CHATS 钱包每周观察'):'CHATS · Weekly wallet research'
     const disclaimer=zh?(hant?'僅供研究，歷史表現不代表未來收益。':'仅供研究，历史表现不代表未来收益。'):'For research only. Past performance does not predict future returns.'
     const money=v=>(v<0?'-':'')+'$'+Math.abs(v).toFixed(2)
     const message=[title,f.address,'7d PnL: '+money(p.pnl),'7d ROI: '+(p.roi*100).toFixed(2)+'%','Equity: '+(Number.isFinite(w.equity)?money(w.equity):'—'),snapshot.captured_at,'https://chats.polyease.app/wallet-research/'+f.address+'/',disclaimer].join('\n')
     const id='wallet-week:'+f.owner+':'+f.address+':'+f.next_at
     n+=db.prepare("INSERT OR IGNORE INTO charts_tg_queue(id,owner,rule_id,coin,created,status,updated,wallet_message,wallet_address) VALUES(?,?,NULL,NULL,?,'PENDING',?,?,?)").run(id,f.owner,now,now,message,f.address).changes
     db.prepare('UPDATE charts_wallet_follows SET next_at=? WHERE owner=? AND address=?').run(now+7*86400000,f.owner,f.address)
    }
    return n
   })
  },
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
   if(db.prepare("SELECT 1 FROM charts_tg_queue WHERE owner=? AND rule_id IS NULL AND wallet_message IS NULL AND created>?").get(owner,now-60000))throw Error('test_rate_limited')
   const id=randomUUID();db.prepare("INSERT INTO charts_tg_queue(id,owner,rule_id,coin,created,status,updated) VALUES(?,?,NULL,NULL,?,'PENDING',?)").run(id,owner,now,now);return id
  },
  claim(now=Date.now()){return txn(()=>{
   // Telegram has no send idempotency key. Never retry an ambiguous claimed send.
   db.prepare("UPDATE charts_tg_queue SET status='UNKNOWN',updated=? WHERE status='SENDING' AND updated<?").run(now,now-60000)
   db.prepare("UPDATE charts_tg_queue SET status='EXPIRED',updated=? WHERE status='PENDING' AND created<?").run(now,now-86400000)
   db.prepare("UPDATE charts_tg_queue SET status='EXPIRED',updated=? WHERE status='PENDING' AND (id LIKE 'wallet-open:%' OR id LIKE 'wallet-exit:%') AND created<?").run(now,now-OPENING_WINDOW)
   const rows=db.prepare("SELECT q.id,q.owner,q.coin,q.created,q.rule_id,q.wallet_message,q.wallet_address,q.wallet_url,l.chat FROM charts_tg_queue q JOIN charts_tg_links l ON l.owner=q.owner WHERE q.status='PENDING' ORDER BY q.created LIMIT 1").all()
   return rows.map(r=>{const language=locale(r.owner),job={id:r.id,chat:r.chat,coin:r.coin,created:r.created,test:r.rule_id===null&&r.wallet_message===null,locale:language};
    if(r.wallet_message!==null)job.message={title:'CHATS',body:r.wallet_message,url:r.wallet_url??('https://chats.polyease.app/wallet-research/'+r.wallet_address+'/')}
    else if(r.rule_id!==null){const row=db.prepare('SELECT evidence FROM v3_events WHERE id=? AND owner=? AND rule_id=?').get(r.id,r.owner,r.rule_id);if(row)job.message=telegramRuleMessage(JSON.parse(row.evidence),language,r.id,r.coin)}
    db.prepare("UPDATE charts_tg_queue SET status='SENDING',updated=?,locale=? WHERE id=? AND status='PENDING'").run(now,language,r.id);return job})
  })},
  ack(id,status,now=Date.now()){if(!['SENT','FAILED','UNKNOWN'].includes(status))throw Error('invalid_delivery_status')
   // A sender acknowledgement can arrive after the 60s sweep marked the claim UNKNOWN
   // (e.g. this service restarted mid-send). A late definite result replaces that guess
   // for 15 minutes; nothing is ever re-sent.
   return db.prepare("UPDATE charts_tg_queue SET status=?,updated=? WHERE id=? AND (status='SENDING' OR (status='UNKNOWN' AND ?<>'UNKNOWN' AND updated>?))").run(status,now,id,status,now-900000).changes===1}
 }
}
