// Durable account-scoped in-app notifications and an explicitly subscribed Web Push outbox.
import {createHash} from 'node:crypto'
import {buildWalletOpeningLink,buildHistoricalFillLink} from '../../public/deeplink.mjs'
import {positionResearchLink} from '../../public/wallet-research/position-layout.mjs'
import {OPENING_WINDOW} from '../v3/wallet-openings.mjs'
const DAY=86400000
const hash=s=>createHash('sha256').update(s).digest('hex')
const allowedPushHost=h=>h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h.endsWith('.push.services.mozilla.com')||h==='web.push.apple.com'||h.endsWith('.push.apple.com')||h.endsWith('.notify.windows.com')
export function validatePushSubscription(x){
 if(!x||typeof x.endpoint!=='string'||x.endpoint.length>2048||!x.keys||typeof x.keys.p256dh!=='string'||typeof x.keys.auth!=='string')throw Error('invalid_push_subscription')
 let u;try{u=new URL(x.endpoint)}catch{throw Error('invalid_push_subscription')}
 if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!allowedPushHost(u.hostname))throw Error('invalid_push_subscription')
 const bytes=(v,n)=>/^[A-Za-z0-9_-]+$/.test(v)&&Buffer.from(v,'base64url').length===n
 if(!bytes(x.keys.p256dh,65)||Buffer.from(x.keys.p256dh,'base64url')[0]!==4||!bytes(x.keys.auth,16))throw Error('invalid_push_subscription')
 return {endpoint:u.href,keys:{p256dh:x.keys.p256dh,auth:x.keys.auth}}
}
export function attachFollowNotifications(db){
 db.exec(`
 CREATE TABLE IF NOT EXISTS charts_follow_notifications(id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id),address TEXT NOT NULL,coin TEXT NOT NULL,kind TEXT NOT NULL,side TEXT NOT NULL,price REAL NOT NULL,event_at INTEGER NOT NULL,created INTEGER NOT NULL,url TEXT NOT NULL,read_at INTEGER) STRICT;
 CREATE INDEX IF NOT EXISTS charts_follow_notifications_owner ON charts_follow_notifications(owner,created DESC);
 CREATE TABLE IF NOT EXISTS charts_follow_push(owner INTEGER NOT NULL REFERENCES accounts(id),id TEXT NOT NULL UNIQUE,subscription TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(owner,id)) STRICT;
 CREATE TABLE IF NOT EXISTS charts_follow_push_jobs(notification TEXT NOT NULL REFERENCES charts_follow_notifications(id),subscription TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,next_at INTEGER NOT NULL,done INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(notification,subscription)) STRICT;
 `)
 if(!db.prepare('PRAGMA table_info(charts_wallet_follows)').all().some(c=>c.name==='site_since'))db.exec('ALTER TABLE charts_wallet_follows ADD COLUMN site_since INTEGER')
 if(!db.prepare('PRAGMA table_info(charts_follow_notifications)').all().some(c=>c.name==='share_url'))db.exec('ALTER TABLE charts_follow_notifications ADD COLUMN share_url TEXT')
 return {
  list(owner){return db.prepare('SELECT id,address,coin,kind,side,price,event_at,url,read_at,share_url FROM charts_follow_notifications WHERE owner=? ORDER BY created DESC,id DESC LIMIT 50').all(owner)},
  unread(owner){return db.prepare('SELECT count(*) AS n FROM charts_follow_notifications WHERE owner=? AND read_at IS NULL').get(owner).n},
  read(owner,now){db.prepare('UPDATE charts_follow_notifications SET read_at=? WHERE owner=? AND read_at IS NULL').run(now,owner)},
  subscribe(owner,raw,now){const s=validatePushSubscription(raw),id=hash(s.endpoint);if(!db.prepare('SELECT 1 FROM charts_follow_push WHERE owner=? AND id=?').get(owner,id)&&db.prepare('SELECT count(*) n FROM charts_follow_push WHERE owner=?').get(owner).n>=5)throw Error('push_limit')
   // An endpoint belongs to exactly one signed-in account. Rebinding removes old pending jobs.
   db.prepare('DELETE FROM charts_follow_push_jobs WHERE subscription=?').run(id)
   db.prepare('INSERT INTO charts_follow_push VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET owner=excluded.owner,subscription=excluded.subscription,created=excluded.created').run(owner,id,JSON.stringify(s),now);return id
  },
  unsubscribe(owner,endpoint){if(typeof endpoint!=='string'||endpoint.length>2048)throw Error('invalid_push_subscription');const id=hash(endpoint);if(db.prepare('DELETE FROM charts_follow_push WHERE owner=? AND id=?').run(owner,id).changes)db.prepare('DELETE FROM charts_follow_push_jobs WHERE subscription=?').run(id)},
  enqueue(address,events,now){
   const followers=db.prepare('SELECT owner,site_since FROM charts_wallet_follows WHERE address=? AND site_since IS NOT NULL').all(address)
   let count=0
   for(const f of followers)for(const e of events){
    if(!Number.isFinite(e.time)||e.time<f.site_since||e.time<now-OPENING_WINDOW||e.time>now||!Number.isFinite(e.price)||!['long','short'].includes(e.side))continue
    const kind=e.kind??'open';if(!['open','close','reduce'].includes(kind))continue
    const key=kind==='reduce'?e.bucket:e.tid;if(key==null)continue
    const url=kind==='open'?buildWalletOpeningLink({wallet:address,coin:e.coin,side:e.side,time:e.time,base:'https://chats.polyease.app/'}):'https://chats.polyease.app'+positionResearchLink(address,[e.coin])+(kind==='close'?'&leader_closed='+encodeURIComponent(e.coin):'')
    if(!url)continue
    const id=hash([f.owner,address,e.coin,kind,key].join('|'))
    const history=kind!=='reduce'?buildHistoricalFillLink({wallet:address,coin:e.coin,time:e.time,tid:e.tid,compose:true}):null
    const shareUrl=history?'https://chats.polyease.app'+history:null
    const added=db.prepare('INSERT OR IGNORE INTO charts_follow_notifications(id,owner,address,coin,kind,side,price,event_at,created,url,read_at,share_url) VALUES(?,?,?,?,?,?,?,?,?,?,NULL,?)').run(id,f.owner,address,e.coin,kind,e.side,e.price,e.time,now,url,shareUrl).changes
    if(added){count++;db.prepare('INSERT OR IGNORE INTO charts_follow_push_jobs(notification,subscription,next_at) SELECT ?,id,? FROM charts_follow_push WHERE owner=? AND created<=?').run(id,now,f.owner,now)}
   }
   return count
  },
  jobs(now){return db.prepare(`SELECT j.notification,j.subscription,j.attempts,p.subscription AS json,n.coin,n.kind,n.side,n.url,n.share_url
   FROM charts_follow_push_jobs j JOIN charts_follow_push p ON p.id=j.subscription JOIN charts_follow_notifications n ON n.id=j.notification AND n.owner=p.owner
   JOIN charts_wallet_follows f ON f.owner=n.owner AND f.address=n.address AND f.site_since IS NOT NULL
   WHERE j.done=0 AND j.next_at<=? AND n.event_at>=? AND n.event_at>=f.site_since ORDER BY j.next_at LIMIT 30`).all(now,now-OPENING_WINDOW)},
  finish(job,now,code){if(code===404||code===410){db.prepare('DELETE FROM charts_follow_push WHERE id=?').run(job.subscription);db.prepare('DELETE FROM charts_follow_push_jobs WHERE subscription=?').run(job.subscription);return}
   const done=code===200||job.attempts>=2;db.prepare('UPDATE charts_follow_push_jobs SET attempts=attempts+1,done=?,next_at=? WHERE notification=? AND subscription=?').run(Number(done),now+60000,job.notification,job.subscription)
  },
  prune(now){db.prepare('DELETE FROM charts_follow_push_jobs WHERE notification IN (SELECT id FROM charts_follow_notifications WHERE created<?)').run(now-30*DAY);db.prepare('DELETE FROM charts_follow_notifications WHERE created<?').run(now-30*DAY)}
 }
}
export async function createFollowPush(publicKey=process.env.CHARTS_PUSH_PUBLIC_KEY,privateKey=process.env.CHARTS_PUSH_PRIVATE_KEY){
 if(!publicKey||!privateKey)return null
 const {default:webpush}=await import('web-push')
 return {publicKey,send:async job=>{try{await webpush.sendNotification(JSON.parse(job.json),JSON.stringify({title:'CHATS · Wallet activity',body:job.coin+' · '+({open:'New position',close:'Position closed',reduce:'Position reduced'}[job.kind]),url:job.url,shareUrl:job.share_url??null}),{vapidDetails:{subject:'https://chats.polyease.app',publicKey,privateKey},TTL:120,timeout:8000});return 200}catch(e){return Number(e.statusCode)||503}}}
}
