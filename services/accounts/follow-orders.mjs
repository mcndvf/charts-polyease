// Follow attribution: server-generated client order IDs, verified against official
// Hyperliquid order status and actual fills. No exchange write or signing here.
import {randomBytes} from 'node:crypto'
const DAY=86400000,ADDR=/^0x[0-9a-f]{40}$/,COIN=/^[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?$/,ID=/^\d{1,20}$/
const near=(a,b)=>Math.abs(a-b)<=Math.max(1e-10,Math.max(Math.abs(a),Math.abs(b))*1e-9)
const cloid=()=> '0x'+randomBytes(16).toString('hex')
export async function officialFollowInfo(body,fetcher=fetch){
 const r=await fetcher('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(6000)})
 if(!r.ok)throw Error('follow_info_'+r.status);return r.json()
}
export async function verifyFollowAccount(master,wallet,info=officialFollowInfo){
 if(!ADDR.test(master??'')||!ADDR.test(wallet??''))return false
 if(master===wallet)return true
 const rows=await info({type:'subAccounts',user:master})
 return Array.isArray(rows)&&rows.some(r=>r.subAccountUser?.toLowerCase()===wallet&&r.master?.toLowerCase()===master)
}
export function validFollowOrder(x){
 return !!x&&ADDR.test(x.leader??'')&&ADDR.test(x.wallet??'')&&typeof x.coin==='string'&&x.coin.length<=40&&COIN.test(x.coin)&&['A','B'].includes(x.side)&&['open','close'].includes(x.kind)&&typeof x.protect==='boolean'
}
export function verifiedOrder(row,raw){
 const o=raw?.order?.order
 if(raw?.status!=='order'||!o||o.cloid?.toLowerCase()!==row.cloid||o.coin!==row.coin||o.side!==row.side||!!o.isTrigger!==(row.kind==='protection')||!!o.reduceOnly!==(row.kind!=='open')||!ID.test(String(o.oid))||!Number.isSafeInteger(o.timestamp)||o.timestamp<row.created-2000)return null
 const original=Number(o.origSz),remaining=Number(o.sz)
 if(!(original>0)||!Number.isFinite(remaining)||remaining<0||remaining>original+1e-9)return null
 return {oid:String(o.oid),timestamp:o.timestamp,status:raw.order.status,expected:raw.order.status==='filled'?original:Math.max(0,original-remaining)}
}
function parseFill(x){
 if(!x||!ID.test(String(x.oid))||!ID.test(String(x.tid))||!Number.isSafeInteger(x.time)||typeof x.coin!=='string'||!COIN.test(x.coin)||!['A','B'].includes(x.side))return null
 const size=Number(x.sz),start=Number(x.startPosition),price=Number(x.px),pnl=Number(x.closedPnl),fee=Number(x.fee)
 if(!(size>0&&price>0)||![size,start,price,pnl,fee].every(Number.isFinite))return null
 return {oid:String(x.oid),tid:String(x.tid),time:x.time,coin:x.coin,side:x.side,size,start,price,pnl,fee,feeToken:x.feeToken}
}
export function verifiedFills(row,order,raw){
 if(!Array.isArray(raw))throw Error('invalid_fill_response')
 return [...new Map(raw.map(parseFill).filter(f=>f&&f.oid===order.oid&&f.coin===row.coin&&f.side===row.side&&f.time>=order.timestamp-1000).map(f=>[f.tid,f])).values()]
}
// Realized PnL is attributed ONLY to a fully observed flat-to-flat cycle
// whose every fill belongs to orders tagged to the same leader. Mixed,
// untagged, reversed, discontinuous or non-USDC-fee cycles are excluded.
export function verifiedFollowCycles(raw,orders){
 if(!Array.isArray(raw)||raw.length>=2000)return []
 const byOid=new Map(orders.filter(o=>o.oid).map(o=>[o.oid,o])),states=new Map(),out=[],seen=new Set()
 const trackedCoins=new Set(orders.map(o=>o.coin));if(raw.some(x=>trackedCoins.has(x?.coin)&&!parseFill(x)))return []
 const fills=raw.map(parseFill).filter(Boolean).sort((a,b)=>a.time-b.time||(BigInt(a.tid)<BigInt(b.tid)?-1:BigInt(a.tid)>BigInt(b.tid)?1:0))
 for(const f of fills){
  if(seen.has(f.tid))continue;seen.add(f.tid)
  const o=byOid.get(f.oid),tag=o&&o.coin===f.coin&&o.side===f.side&&f.time>=o.created-2000?o.leader:null
  const end=f.start+(f.side==='B'?f.size:-f.size)
  let s=states.get(f.coin)
  if(near(f.start,0)){s={leader:tag,valid:!!tag&&o.kind==='open',size:0,first:f.tid,opened:f.time,pnl:0};states.set(f.coin,s)}
  if(!s)continue
  if(!near(s.size,f.start)||!tag||tag!==s.leader||f.feeToken!=='USDC'||(!near(end,0)&&!near(f.start,0)&&Math.sign(end)!==Math.sign(f.start)))s.valid=false
  s.size=end;s.pnl+=f.pnl-f.fee
  if(near(end,0)){if(s.valid)out.push({coin:f.coin,leader:s.leader,first:s.first,last:f.tid,opened:s.opened,closed:f.time,pnl:s.pnl});states.delete(f.coin)}
 }
 return out
}
export function attachFollowOrders(db){
 db.exec(`
 CREATE TABLE IF NOT EXISTS charts_follow_orders(cloid TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES accounts(id),leader TEXT NOT NULL,wallet TEXT NOT NULL,coin TEXT NOT NULL,side TEXT NOT NULL,kind TEXT NOT NULL,created INTEGER NOT NULL,oid TEXT,status TEXT NOT NULL DEFAULT 'pending',next_at INTEGER NOT NULL,done INTEGER NOT NULL DEFAULT 0,attempts INTEGER NOT NULL DEFAULT 0) STRICT;
 CREATE INDEX IF NOT EXISTS charts_follow_orders_poll ON charts_follow_orders(done,next_at);
 CREATE INDEX IF NOT EXISTS charts_follow_orders_owner ON charts_follow_orders(owner,wallet,created);
 CREATE TABLE IF NOT EXISTS charts_follow_fills(cloid TEXT NOT NULL REFERENCES charts_follow_orders(cloid),wallet TEXT NOT NULL,tid TEXT NOT NULL,filled_at INTEGER NOT NULL,size REAL NOT NULL,price REAL NOT NULL,PRIMARY KEY(wallet,tid)) STRICT;
 CREATE INDEX IF NOT EXISTS charts_follow_fills_cloid ON charts_follow_fills(cloid);
 CREATE TABLE IF NOT EXISTS charts_follow_cycles(owner INTEGER NOT NULL REFERENCES accounts(id),wallet TEXT NOT NULL,leader TEXT NOT NULL,coin TEXT NOT NULL,first_tid TEXT NOT NULL,last_tid TEXT NOT NULL,opened INTEGER NOT NULL,closed INTEGER NOT NULL,pnl REAL NOT NULL,PRIMARY KEY(wallet,first_tid,last_tid)) STRICT;
 CREATE INDEX IF NOT EXISTS charts_follow_cycles_owner_leader ON charts_follow_cycles(owner,leader);
 `)
 return {
  register(owner,x,now){
   if(!validFollowOrder(x))throw Error('invalid_follow_order')
   if(db.prepare('SELECT count(*) n FROM charts_follow_orders WHERE owner=? AND created>?').get(owner,now-60000).n>=40)throw Error('follow_order_limit')
   const insert=db.prepare('INSERT INTO charts_follow_orders(cloid,owner,leader,wallet,coin,side,kind,created,next_at) VALUES(?,?,?,?,?,?,?,?,?)')
   const id=cloid(),stop=x.protect&&x.kind==='open'?cloid():null
   db.exec('BEGIN IMMEDIATE');try{insert.run(id,owner,x.leader,x.wallet,x.coin,x.side,x.kind,now,now+3000);if(stop)insert.run(stop,owner,x.leader,x.wallet,x.coin,x.side==='B'?'A':'B','protection',now,now+3000);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
   return {cloid:id,stopCloid:stop}
  },
  pending(now){return db.prepare('SELECT * FROM charts_follow_orders WHERE done=0 AND next_at<=? ORDER BY next_at LIMIT 2').all(now)},
  defer(row,now,unknown=false){const expired=unknown&&now-row.created>DAY;db.prepare('UPDATE charts_follow_orders SET attempts=attempts+1,next_at=?,done=?,status=CASE WHEN ? THEN \'unverified\' ELSE status END WHERE cloid=?').run(now+Math.min(300000,15000*2**Math.min(row.attempts,5)),Number(expired),Number(expired),row.cloid)},
  observed(row,order,raw,now){
   const fills=verifiedFills(row,order,raw)
   const add=db.prepare('INSERT OR IGNORE INTO charts_follow_fills VALUES(?,?,?,?,?,?)')
   for(const f of fills.filter(f=>f.time<=now))add.run(row.cloid,row.wallet,f.tid,f.time,f.size,f.price)
   const amount=db.prepare('SELECT coalesce(sum(size),0) n FROM charts_follow_fills WHERE cloid=?').get(row.cloid).n
   const live=['open','triggered'].includes(order.status)
   const complete=!live&&(order.expected===0||near(amount,order.expected)||amount>order.expected)
   db.prepare('UPDATE charts_follow_orders SET oid=?,status=?,done=?,attempts=0,next_at=? WHERE cloid=?').run(order.oid,order.status,Number(complete),now+(live?120000:30000),row.cloid)
   const known=db.prepare('SELECT oid,leader,coin,side,kind,created FROM charts_follow_orders WHERE owner=? AND wallet=? AND oid IS NOT NULL').all(row.owner,row.wallet)
   const insert=db.prepare('INSERT OR IGNORE INTO charts_follow_cycles VALUES(?,?,?,?,?,?,?,?,?)')
   for(const c of verifiedFollowCycles(raw,known))insert.run(row.owner,row.wallet,c.leader,c.coin,c.first,c.last,c.opened,c.closed,c.pnl)
  },
  start(row,now){return Math.max(now-30*DAY,db.prepare('SELECT min(created) at FROM charts_follow_orders WHERE owner=? AND wallet=? AND created>=?').get(row.owner,row.wallet,now-30*DAY).at??row.created)-2000},
  summary(owner){
   const orders=db.prepare(`SELECT o.leader,count(DISTINCT CASE WHEN o.kind!='protection' AND f.tid IS NOT NULL THEN o.cloid END) AS filled_orders,count(DISTINCT f.wallet||':'||f.tid) AS fills,count(DISTINCT CASE WHEN o.done=0 THEN o.cloid END) AS pending FROM charts_follow_orders o LEFT JOIN charts_follow_fills f ON f.cloid=o.cloid WHERE o.owner=? GROUP BY o.leader`).all(owner)
   const cycles=new Map(db.prepare('SELECT leader,count(*) AS cycles,sum(pnl) AS pnl FROM charts_follow_cycles WHERE owner=? GROUP BY leader').all(owner).map(r=>[r.leader,r]))
   return orders.map(r=>({...r,cycles:cycles.get(r.leader)?.cycles??0,realized:cycles.get(r.leader)?.pnl??null}))
  }
 }
}
export async function reconcileFollowOrders(store,now,info=officialFollowInfo,active=()=>true){
 for(const row of store.pending(now)){
  if(!active())return
  try{
   const raw=await info({type:'orderStatus',user:row.wallet,oid:row.cloid})
   if(!active())return
   const order=verifiedOrder(row,raw)
   if(!order){store.defer(row,now,raw?.status==='unknownOid');continue}
   // A resting order with no fill needs only the light order-status query.
   const rows=order.expected>0||order.status==='filled'?await info({type:'userFillsByTime',user:row.wallet,startTime:store.start(row,now),endTime:now,aggregateByTime:false}):[]
   if(!active())return
   store.observed(row,order,rows,now)
  }catch(e){if(!active())return;store.defer(row,now);if(e.message==='follow_info_429')break}
 }
}
