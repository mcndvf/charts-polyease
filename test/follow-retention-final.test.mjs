import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {attachFollowNotifications,validatePushSubscription} from '../services/accounts/follow-notifications.mjs'
import {attachFollowOrders,verifiedOrder,verifiedFills,verifiedFollowCycles,reconcileFollowOrders,verifyFollowAccount} from '../services/accounts/follow-orders.mjs'
import {followStopPercent,followStopPrice,FOLLOW_DEFAULTS} from '../public/leader-chart.mjs'
import {planOpen} from '../public/hl-exchange.mjs'
const a='0x'+'a'.repeat(40),b='0x'+'b'.repeat(40),leader='0x'+'c'.repeat(40),now=Date.now()
function dbFixture(){const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY); INSERT INTO accounts VALUES(1),(2); CREATE TABLE charts_wallet_follows(owner INTEGER,address TEXT,site_since INTEGER,PRIMARY KEY(owner,address));');return db}
const fill=(oid,tid,time,start,side,sz='1',closedPnl='0',fee='0.1')=>({oid,tid,time,startPosition:String(start),coin:'BTC',side,sz,px:'100',closedPnl,fee,feeToken:'USDC'})
test('fresh-capacity market stop for batch and single open has correct direction and reduce-only grouping',()=>{
 for(const side of ['long','short']){
  const sl=followStopPrice(side,100,followStopPercent(FOLLOW_DEFAULTS,5))
  assert.equal(sl,side==='long'?90:110.00000000000001)
  const i=planOpen({account:{address:a,name:null},asset:{coin:'BTC',index:0,szDecimals:3},coin:'BTC',side,notional:100,mark:100,sl})
  assert.equal(i.action.grouping,'normalTpsl');assert.equal(i.action.orders[1].r,true);assert.equal(Number(i.action.orders[1].t.trigger.triggerPx),side==='long'?90:110)
 }
 assert.equal(followStopPrice('long',100,followStopPercent({stopLoss:0},5)),null)
})
test('site inbox only opted-in accounts, deduplicates, cancellation suppresses new notifications, and push validates endpoints',()=>{
 const db=dbFixture(),n=attachFollowNotifications(db)
 db.prepare('INSERT INTO charts_wallet_follows VALUES(?,?,?)').run(1,leader,now-100)
 db.prepare('INSERT INTO charts_wallet_follows VALUES(?,?,?)').run(2,leader,null)
 const event={coin:'BTC',side:'long',price:100,size:1,time:now,tid:'123'}
 assert.equal(n.enqueue(leader,[event,event],now),1);assert.equal(n.enqueue(leader,[event],now),0)
 assert.equal(n.unread(1),1);assert.equal(n.unread(2),0);assert.match(n.list(1)[0].url,/wallet_open=/)
 n.read(2,now);assert.equal(n.unread(1),1);n.read(1,now);assert.equal(n.unread(1),0)
 const keys={p256dh:Buffer.concat([Buffer.from([4]),Buffer.alloc(64,1)]).toString('base64url'),auth:Buffer.alloc(16,2).toString('base64url')}
 assert.throws(()=>validatePushSubscription({endpoint:'https://127.0.0.1/x',keys}))
 assert.throws(()=>validatePushSubscription({endpoint:'https://fcm.googleapis.com.evil.example/x',keys}))
 const endpoint='https://fcm.googleapis.com/fcm/send/mock'
 n.subscribe(1,{endpoint,keys},now)
 assert.equal(n.enqueue(leader,[{...event,tid:'124',kind:'close'}],now),1)
 assert.equal(n.jobs(now).length,1);assert.match(n.jobs(now)[0].url,/leader_closed=BTC/)
 n.finish(n.jobs(now)[0],now,410);assert.equal(n.jobs(now).length,0)
 db.prepare('UPDATE charts_wallet_follows SET site_since=NULL WHERE owner=1').run()
 assert.equal(n.enqueue(leader,[{...event,tid:'125'}],now),0);db.close()
})
test('official cloid verification rejects wrong order and never counts a submit without actual fills',async()=>{
 const db=dbFixture(),s=attachFollowOrders(db)
 const ids=s.register(1,{leader,wallet:a,coin:'BTC',side:'B',kind:'open',protect:true},now)
 assert.match(ids.cloid,/^0x[0-9a-f]{32}$/);assert.match(ids.stopCloid,/^0x[0-9a-f]{32}$/)
 assert.equal(s.summary(1)[0].filled_orders,0);assert.deepEqual(s.summary(2),[])
 const row=s.pending(now+4000).find(r=>r.cloid===ids.cloid)
 const result={status:'order',order:{status:'filled',order:{cloid:ids.cloid,coin:'BTC',side:'B',isTrigger:false,reduceOnly:false,oid:1,timestamp:now+1,origSz:'1',sz:'0'}}}
 assert.equal(verifiedOrder(row,{...result,order:{...result.order,order:{...result.order.order,coin:'ETH'}}}),null)
 const order=verifiedOrder(row,result)
 assert.equal(verifiedFills(row,order,[fill(2,2,now+2,0,'B')]).length,0)
 await reconcileFollowOrders(s,now+5000,async body=>body.type==='orderStatus'?(body.oid===ids.cloid?result:{status:'unknownOid'}):[fill(1,1,now+2,0,'B')])
 assert.equal(s.summary(1)[0].filled_orders,1)
 assert.equal(s.summary(1)[0].realized,null)
 assert.equal(await verifyFollowAccount(a,b,async()=>[{subAccountUser:b,master:a}]),true)
 assert.equal(await verifyFollowAccount(a,b,async()=>[{subAccountUser:b,master:leader}]),false)
 db.close()
})
test('only complete same-leader flat-to-flat cycles earn attributed realized PnL',()=>{
 const orders=[{oid:'1',leader,coin:'BTC',side:'B',kind:'open',created:now},{oid:'2',leader,coin:'BTC',side:'A',kind:'close',created:now+10}]
 const f=[fill(1,1,now+1,0,'B'),fill(2,2,now+11,1,'A','1','5','0.2')]
 const c=verifiedFollowCycles(f,orders);assert.equal(c.length,1);assert.ok(Math.abs(c[0].pnl-4.7)<1e-9)
 assert.deepEqual(verifiedFollowCycles([f[0],fill(99,3,now+2,1,'B'),fill(98,4,now+3,2,'A'),f[1]],orders),[])
 assert.deepEqual(verifiedFollowCycles(f,[orders[0],{...orders[1],leader:b}]),[])
 assert.deepEqual(verifiedFollowCycles([f[0],{...f[1],feeToken:'OTHER'}],orders),[])
 assert.deepEqual(verifiedFollowCycles([f[0],{...f[1],startPosition:'2'}],orders),[])
})
