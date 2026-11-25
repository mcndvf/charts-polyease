import {normalizeBook,normalizeContext} from '../../public/pro/market.mjs'
import {intervals,normalizeCandle} from '../../public/market.mjs'
import {DatabaseSync} from 'node:sqlite'
import {checkEntitlement} from '../../public/data/registry.mjs'
import {WebSocket,WebSocketServer} from 'ws'

const MIN=60000,MAX_ROWS=5000,TTL=15000,MAX_BODY=4096
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const symbol=x=>typeof x==='string'&&/^[A-Za-z0-9_:@.-]{1,64}$/.test(x)
const origin=p=>p==='1w'?Date.UTC(1970,0,5):0
const bucket=(t,p)=>Math.floor((t-origin(p))/intervals[p])*intervals[p]+origin(p)
const send=(ws,obj)=>{if(ws.readyState!==1)return false;if(ws.bufferedAmount>256*1024){ws.close(1013,'slow consumer');return false}try{ws.send(typeof obj==='string'?obj:JSON.stringify(obj));return true}catch{return false}}
export function marketEntitled(){return ['hyperliquid-rest','hyperliquid-ws'].every(id=>checkEntitlement(id,'serverPublic').allowed)}
export function canonicalInfo(q,now){
 if((exact(q,['type'])||exact(q,['type','dex'])&&q.dex==='xyz')&&['meta','metaAndAssetCtxs','allMids'].includes(q.type))return {body:q,key:q.type+(q.dex?':'+q.dex:''),ttl:q.type==='meta'?300000:q.type==='allMids'?1000:10000,weight:20}
 if(exact(q,['type','coin'])&&q.type==='recentTrades'&&symbol(q.coin))return {body:q,key:'trades:'+q.coin,ttl:1000,weight:120}
 if(!exact(q,['type','req'])||q.type!=='candleSnapshot'||!exact(q.req,['coin','interval','startTime','endTime']))throw Error('invalid_request')
 const {coin,interval,startTime,endTime}=q.req,ms=intervals[interval]
 if(!symbol(coin)||!Object.hasOwn(intervals,interval)||!ms||!Number.isSafeInteger(startTime)||!Number.isSafeInteger(endTime)||startTime<0||startTime>now||endTime<startTime||endTime>now+5000||endTime-startTime>MAX_ROWS*ms)throw Error('invalid_range')
 const end=bucket(Math.min(now,endTime),interval),start=Math.max(bucket(startTime,interval),end-(MAX_ROWS-1)*ms)
 const count=(end-start)/ms+1
 // Match the exchange's inclusive interval semantics; never request beyond the present.
 return {body:{type:'candleSnapshot',req:{coin,interval,startTime:Math.max(0,start),endTime:Math.min(now,end+ms-1)}},key:'candle:'+coin+':'+interval+':'+start+':'+end,series:'candle:'+coin+':'+interval,ttl:end+ms>now?TTL:300000,weight:20+Math.ceil(Math.min(MAX_ROWS,count)/60)}
}
export function canonicalSub(s){
 if((exact(s,['type'])||exact(s,['type','dex'])&&s.dex==='xyz')&&s.type==='allMids')return {key:'allMids'+(s.dex?':'+s.dex:''),sub:s}
 if(exact(s,['type','coin'])&&['trades','l2Book','activeAssetCtx'].includes(s.type)&&symbol(s.coin))return {key:s.type+':'+s.coin,sub:s}
 if(exact(s,['type','coin','interval'])&&s.type==='candle'&&symbol(s.coin)&&Object.hasOwn(intervals,s.interval))return {key:'candle:'+s.coin+':'+s.interval,sub:s}
 throw Error('invalid_subscription')
}
// One shared rolling-window budget, not one token bucket per user/worker.
// Queue admission is bounded; failed requests still consume their reservation.
export function createBudget({limit=600,windowMs=MIN,now=Date.now,concurrency=4,maxQueue=800}={}){
 let spent=[],active=0,queue=[],timer=null,blocked=0,closed=false
 const stats={weight:0,requests:0,rejected:0,limited:0}
 function drain(){
  clearTimeout(timer);timer=null;if(closed)return
  const t=now();spent=spent.filter(x=>t-x.t<windowMs)
  let used=spent.reduce((s,x)=>s+x.w,0)
  while(active<concurrency&&queue.length){
   const j=queue[0]
   if(t>=j.deadline){queue.shift();j.reject(Error('queue_timeout'));continue}
   if(t<blocked||used+j.w>limit){const due=Math.min(j.deadline,Math.max(blocked,spent[0]?spent[0].t+windowMs:t+100));timer=setTimeout(drain,Math.max(1,due-t));return}
   queue.shift();spent.push({t,w:j.w});used+=j.w;active++;stats.weight+=j.w;stats.requests++
   Promise.resolve().then(j.run).then(j.resolve,j.reject).finally(()=>{active--;drain()})
  }
 }
 return {run(w,fn,priority=1){if(closed||!Number.isFinite(w)||w<=0||w>limit||queue.length>=maxQueue){stats.rejected++;return Promise.reject(Error('budget_busy'))}return new Promise((resolve,reject)=>{const job={w,run:fn,resolve,reject,deadline:now()+12000,priority};const at=queue.findIndex(q=>q.priority>priority);if(at<0)queue.push(job);else queue.splice(at,0,job);drain()})},cooldown(ms=MIN){stats.limited++;blocked=Math.max(blocked,now()+ms);drain()},stats:()=>({...stats,active,queued:queue.length,windowWeight:spent.filter(x=>now()-x.t<windowMs).reduce((s,x)=>s+x.w,0)}),close(){closed=true;clearTimeout(timer);for(const j of queue)j.reject(Error('closed'));queue=[]}}
}
export function createSnapshotStore(database=':memory:',maxBytes=128*1024*1024){
 const db=new DatabaseSync(database)
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA busy_timeout=2000; CREATE TABLE IF NOT EXISTS market_snapshot(k TEXT PRIMARY KEY, raw TEXT NOT NULL, observed INTEGER NOT NULL, expires INTEGER NOT NULL, bytes INTEGER NOT NULL) STRICT')
 const read=db.prepare('SELECT raw,observed,expires FROM market_snapshot WHERE k=?'),put=db.prepare('INSERT INTO market_snapshot VALUES(?,?,?,?,?) ON CONFLICT(k) DO UPDATE SET raw=excluded.raw,observed=excluded.observed,expires=excluded.expires,bytes=excluded.bytes'),prune=db.prepare('DELETE FROM market_snapshot WHERE k IN (SELECT k FROM market_snapshot ORDER BY observed LIMIT 32)'),total=db.prepare('SELECT coalesce(sum(bytes),0) AS n FROM market_snapshot')
 return {get(k,t){const x=read.get(k);return x&&x.expires>t?{data:JSON.parse(x.raw),observedAt:x.observed,expires:x.expires}:null},put(k,x){const raw=JSON.stringify(x.data),bytes=Buffer.byteLength(raw);if(bytes>maxBytes)return;put.run(k,raw,x.observedAt,x.expires,bytes);while(total.get().n>maxBytes)prune.run()},close(){db.close()}}
}
function validateResult(q,raw){
 if(q.type==='candleSnapshot'){
  if(!Array.isArray(raw)||raw.length>MAX_ROWS+1)throw Error('invalid_upstream')
  const r=q.req,rows=new Map()
  for(const x of raw){const n=normalizeCandle(x,{coin:r.coin,period:r.interval});if(!n||bucket(n.timestamp,r.interval)!==n.timestamp||n.timestamp<r.startTime||n.timestamp>r.endTime)throw Error('invalid_upstream');rows.set(x.t,x)}
  return [...rows.values()].sort((a,b)=>a.t-b.t).slice(-MAX_ROWS)
 }
 if(q.type==='meta'||q.type==='metaAndAssetCtxs'){
  const m=q.type==='meta'?raw:raw?.[0]
  if(!Array.isArray(m?.universe)||m.universe.length>5000||m.universe.some(x=>!symbol(x?.name)||q.dex==='xyz'&&!x.name.startsWith('xyz:')||!q.dex&&x.name.includes(':'))||q.type==='metaAndAssetCtxs'&&(!Array.isArray(raw?.[1])||raw[1].length!==m.universe.length))throw Error('invalid_upstream')
 }else if(q.type==='recentTrades'){if(!Array.isArray(raw)||raw.length>2000||raw.some(x=>x.coin!==q.coin))throw Error('invalid_upstream')}
 else if(!plain(raw))throw Error('invalid_upstream')
 return raw
}
export function createMarketHub({fetcher=fetch,openUpstream=()=>new WebSocket('wss://api.hyperliquid.xyz/ws',{maxPayload:4*1024*1024}),now=Date.now,database=':memory:',budgetLimit=600,upstreamSlots=2,maxTopics=800,maxClients=12000,maxPerClient=400,idleMs=300000,flushMs=250,quotesMs=750,cacheLimit=1200,storeBytes=128*1024*1024,seriesRowLimit=250000,cacheBytesLimit=96*1024*1024,strictCatalog=false}={}){
 const budget=createBudget({limit:budgetLimit,now}),store=createSnapshotStore(database,storeBytes),cache=new Map(),seriesCache=new Map(),pending=new Map(),topics=new Map(),clients=new Map(),latest=new Map(),queued=new Map(),stats={http:0,hit:0,diskHit:0,seriesHit:0,incremental:0,coalesced:0,upstreamHttp:0,upstreamConnections:0,upstreamSubscribe:0,upstreamUnsubscribe:0,frames:0,fanout:0,slow:0,rejected:0}
 const slots=Array.from({length:upstreamSlots},()=>({ws:null,topics:new Set(),retry:null,backoff:1000,heart:null}))
 const sendTimes=[],connectTimes=[],invalidated=new Map(),watchFilters=new WeakMap()
 let stopped=false,flushTimer=null,quoteTimer=null,wireTimer=null,catalog=null,catalogUntil=0
 let cacheBytes=0,seriesRows=0
 function remember(k,x){
  const bytes=Buffer.byteLength(JSON.stringify(x.data));if(bytes>cacheBytesLimit)return
  if(cache.has(k))cacheBytes-=cache.get(k).bytes
  cache.delete(k);cache.set(k,{...x,bytes});cacheBytes+=bytes
  while(cache.size>cacheLimit||cacheBytes>cacheBytesLimit){const key=cache.keys().next().value;cacheBytes-=cache.get(key).bytes;cache.delete(key)}
 }
 function seedSeries(key,rows,observedAt,authoritative=false){
  if(!key||!rows.length)return
  let item=seriesCache.get(key);if(!item)item={rows:new Map(),verifiedAt:0}
  seriesCache.delete(key);seriesCache.set(key,item)
  if(authoritative)item.verifiedAt=observedAt
  for(const raw of rows){
   const stamp=Number(raw.t),prior=item.rows.get(stamp),at=raw._marketObservedAt??observedAt
   if(prior&&prior._marketObservedAt>at)continue
   if(!prior)seriesRows++
   item.rows.set(stamp,{...raw,_marketObservedAt:at})
  }
  if(item.rows.size>MAX_ROWS){const sorted=[...item.rows.keys()].sort((a,b)=>a-b);for(const k of sorted.slice(0,-MAX_ROWS)){item.rows.delete(k);seriesRows--}}
  while(seriesRows>seriesRowLimit||seriesCache.size>maxTopics){const k=seriesCache.keys().next().value;seriesRows-=seriesCache.get(k).rows.size;seriesCache.delete(k)}
 }
 // An active stream can satisfy a history request without REST if every
 // requested interval was actually observed; repair missing/stale tails.
 function readSeries(c,t){
  const item=seriesCache.get(c.series),topic=topics.get(c.series)
  if(!item||!topic?.ack||!item.verifiedAt||t-item.verifiedAt>3600000)return null
  const r=c.body.req,ms=intervals[r.interval],end=bucket(r.endTime,r.interval),rows=[];let missing=null
  for(let stamp=r.startTime;stamp<=end;stamp+=ms){
   const x=item.rows.get(stamp),elapsed=stamp+ms<=t,ok=x&&(elapsed?x._marketObservedAt>=stamp+ms:t-x._marketObservedAt<=10000)
   if(!ok){if(missing===null)missing=stamp;continue}
   rows.push(x)
  }
  if(missing!==null){
   // Only short tail repair; a historical hole or absent seed requires full native snapshot.
   if(missing>=end-3*ms&&missing>r.startTime)return {repairStart:Math.max(r.startTime,missing-ms)}
   return null
  }
  return {data:rows,observedAt:Math.max(...rows.map(x=>x._marketObservedAt)),expires:t+Math.min(c.ttl,1000)}
 }
 async function prepare(){
  if(!strictCatalog||catalog&&catalogUntil>now())return
  const native=await info({type:'meta'})
  let xyz=null;try{xyz=await info({type:'meta',dex:'xyz'})}catch{}
  catalog=new Set([...native.data.universe,...(xyz?.data.universe??[])].filter(c=>!c.isDelisted).map(c=>c.name));catalogUntil=now()+(xyz?300000:30000)
 }
 async function info(q){
  if(stopped)throw Error('closed')
  stats.http++;const c=canonicalInfo(q,now()),coin=c.body.req?.coin??c.body.coin
  if(strictCatalog&&coin){await prepare();if(!catalog?.has(coin))throw Error('unknown_market')}
  const t=now(),old=cache.get(c.key)
  const live=c.series?readSeries(c,t):null
  if(live?.data){stats.seriesHit++;return live}
  if(old&&old.expires>t&&old.observedAt>(invalidated.get(c.series)??-1)){stats.hit++;return old}
  const disk=store.get(c.key,t);if(disk&&disk.observedAt>(invalidated.get(c.series)??-1)){stats.diskHit++;remember(c.key,disk);if(c.series)seedSeries(c.series,disk.data,disk.observedAt,true);return disk}
  if(pending.has(c.key)){stats.coalesced++;return pending.get(c.key)}
  const req=live?.repairStart!==undefined?{...c.body,req:{...c.body.req,startTime:live.repairStart}}:c.body
  const weight=req===c.body?c.weight:20+Math.ceil(((bucket(req.req.endTime,req.req.interval)-req.req.startTime)/intervals[req.req.interval]+1)/60)
  const work=budget.run(weight,async()=>{
   stats.upstreamHttp++;if(req!==c.body)stats.incremental++
   const res=await fetcher('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(req),signal:AbortSignal.timeout(15000),redirect:'error'})
   if(res.status===429){const retry=Number(res.headers?.get('retry-after'));budget.cooldown(Math.max(MIN,Number.isFinite(retry)?retry*1000:0));throw Error('upstream_limited')}
   if(!res.ok)throw Error('upstream_http')
   // Bound the body before allocating an unbounded string.
   let text='',bytes=0;const decoder=new TextDecoder()
   if(!res.body)throw Error('empty_upstream')
   for await(const chunk of res.body){bytes+=chunk.byteLength;if(bytes>4*1024*1024)throw Error('upstream_too_large');text+=decoder.decode(chunk,{stream:true})}
   text+=decoder.decode()
   let data=validateResult(req,JSON.parse(text));const observedAt=now()
   if(c.series){
    data=data.map(row=>({...row,_marketObservedAt:observedAt}))
    seedSeries(c.series,data,observedAt,req===c.body)
    if(req!==c.body){
     const repaired=readSeries(c,observedAt)
     if(repaired?.data)data=repaired.data
     else{const item=seriesCache.get(c.series);if(item)item.verifiedAt=0;throw Error('gap_unresolved')}
    }
   }
   const x={data,observedAt,expires:observedAt+c.ttl}
   remember(c.key,x);if(c.series||c.body.type==='meta')store.put(c.key,x);return x
  },c.body.type==='meta'||c.body.type==='metaAndAssetCtxs'?0:c.ttl===TTL?1:2).finally(()=>pending.delete(c.key))
  pending.set(c.key,work);return work
 }
 function filteredQuotes(msg,filter){
  if(!filter)return msg
  return {...msg,data:{...msg.data,mids:Object.fromEntries(filter.coins.filter(coin=>Object.hasOwn(msg.data.mids,coin)).map(coin=>[coin,msg.data.mids[coin]]))}}
 }
 function broadcast(topic,msg){
  const wire=typeof msg==='string'?msg:JSON.stringify(msg),variants=new Map()
  for(const client of topic.clients){
   let payload=wire
   if(msg.channel==='allMids'){
    const filter=watchFilters.get(client)
    if(filter){if(!variants.has(filter.key))variants.set(filter.key,JSON.stringify(filteredQuotes(msg,filter)));payload=variants.get(filter.key)}
   }
   if(send(client,payload))stats.fanout++;else if(client.bufferedAmount>256*1024)stats.slow++
  }
 }
 function flushQuotes(){quoteTimer=null;for(const key of ['allMids','allMids:xyz']){const topic=topics.get(key),msg=latest.get(key);if(topic?.ack&&msg)broadcast(topic,msg)}}

 function flush(){flushTimer=null;for(const [key,frames] of queued){const topic=topics.get(key);if(topic)for(const msg of frames.values())broadcast(topic,msg)}queued.clear()}
 function defer(topic,msg){
  let frames=queued.get(topic.key);if(!frames)queued.set(topic.key,frames=new Map())
  const t=msg.channel==='candle'?msg.data.t:'latest';frames.set(t,msg)
  if(frames.size>16){for(const m of frames.values())broadcast(topic,m);frames.clear()}
  if(!flushTimer)flushTimer=setTimeout(flush,flushMs)
 }
 function receive(slot,raw){
  let msg;try{msg=JSON.parse(String(raw))}catch{return}
  if(msg.channel==='subscriptionResponse'){
   let k;try{k=canonicalSub(msg.data?.subscription).key}catch{return}
   const topic=topics.get(k)
   if(topic?.slot===slot&&msg.data.method==='subscribe'&&topic.sent){topic.ack=true;broadcast(topic,msg)}
   return
  }
  const data=msg.data
  let key
  if(msg.channel==='candle'){if(!normalizeCandle(data,{coin:data?.s,period:data?.i})||bucket(Number(data.t),data.i)!==Number(data.t)||Number(data.t)>now())return;key='candle:'+data.s+':'+data.i}
  else if(msg.channel==='allMids'){if(!plain(data?.mids))return;key='allMids'+(data.dex==='xyz'?':xyz':'')}
  else if(msg.channel==='trades'){if(!Array.isArray(data)||!data.length||data.some(x=>x.coin!==data[0].coin))return;key='trades:'+data[0].coin}
  else if(msg.channel==='l2Book'){if(!normalizeBook(data,data?.coin))return;key='l2Book:'+data.coin}
  else if(msg.channel==='activeAssetCtx'){if(!normalizeContext(data,data?.coin))return;key='activeAssetCtx:'+data.coin}
  else return
  const topic=topics.get(key);if(!topic||topic.slot!==slot||!topic.ack)return
  stats.frames++
  // Full candle snapshots may replace earlier updates within the same candle.
  // Every distinct bar and every actual trade batch is kept in order.
  if(msg.channel==='trades')broadcast(topic,msg)
  else{
   const observedAt=now();msg={...msg,sourceObservedAt:observedAt}
   if(msg.channel==='candle')seedSeries(key,[{...data,_marketObservedAt:observedAt}],observedAt)
   latest.set(key,msg);if(msg.channel==='allMids'){if(!quoteTimer)quoteTimer=setTimeout(flushQuotes,quotesMs)}else defer(topic,msg)
  }
 }
 function connect(slot){
  if(stopped||slot.ws||!slot.topics.size)return
  const t=now();while(connectTimes.length&&t-connectTimes[0]>=MIN)connectTimes.shift()
  if(connectTimes.length>=20){slot.retry=setTimeout(()=>{slot.retry=null;connect(slot)},Math.max(1,MIN-(t-connectTimes[0])));return}
  connectTimes.push(t);stats.upstreamConnections++
  let ws;try{ws=openUpstream()}catch{slot.retry=setTimeout(()=>{slot.retry=null;connect(slot)},slot.backoff);slot.backoff=Math.min(30000,slot.backoff*2);return}
  slot.ws=ws
  ws.on('open',()=>{if(slot.ws!==ws)return;slot.backoff=1000;drainWire();slot.heart=setInterval(()=>{if(slot.ws===ws&&ws.readyState===1)wire(ws,{method:'ping'})},25000)})
  ws.on('message',data=>{if(slot.ws===ws)receive(slot,data)})
  ws.on('error',()=>{try{ws.terminate?.()}catch{}})
  ws.on('close',()=>{
   if(slot.ws!==ws)return;slot.ws=null;clearInterval(slot.heart)
   // Loss of an upstream connection invalidates live continuity. Never fake
   // a current candle or keep reporting the old subscription as acknowledged.
   for(const topic of slot.topics){topic.sent=false;topic.ack=false;const item=seriesCache.get(topic.key);if(item)item.verifiedAt=0;invalidated.set(topic.key,now());latest.delete(topic.key);queued.delete(topic.key);for(const client of topic.clients)client.close(1012,'upstream disconnected')}
   if(!stopped&&slot.topics.size&&!slot.retry){slot.retry=setTimeout(()=>{slot.retry=null;connect(slot)},slot.backoff);slot.backoff=Math.min(30000,slot.backoff*2)}
  })
 }
 function wire(ws,msg){
  const t=now();while(sendTimes.length&&t-sendTimes[0]>=MIN)sendTimes.shift()
  if(sendTimes.length>=1500)return false
  if(send(ws,msg)){sendTimes.push(t);return true}return false
 }
 function drainWire(){
  clearTimeout(wireTimer);wireTimer=null;if(stopped)return
  let retry=false
  for(const slot of slots){
   if(slot.ws?.readyState!==1)continue
   for(const topic of [...slot.topics]){
    if(topic.remove){if(topic.sent&&!wire(slot.ws,{method:'unsubscribe',subscription:topic.sub})){retry=true;continue}if(topic.sent)stats.upstreamUnsubscribe++;slot.topics.delete(topic);topics.delete(topic.key);latest.delete(topic.key);queued.delete(topic.key);continue}
    if(!topic.sent){if(wire(slot.ws,{method:'subscribe',subscription:topic.sub})){topic.sent=true;stats.upstreamSubscribe++}else retry=true}
   }
  }
  if(retry)wireTimer=setTimeout(drainWire,500)
 }
 function unsubscribe(client,key){
  const set=clients.get(client),topic=topics.get(key);if(!set?.delete(key)||!topic)return
  topic.clients.delete(client)
  if(!stopped&&!topic.clients.size&&!topic.idle)topic.idle=setTimeout(()=>{topic.idle=null;if(topic.clients.size)return;topic.remove=true;if(topic.slot.ws?.readyState!==1){topic.slot.topics.delete(topic);topics.delete(key);latest.delete(key);queued.delete(key)}else drainWire()},idleMs)
 }
 function attach(client){
  if(stopped||clients.size>=maxClients){client.close(1013,'capacity');return false}
  const set=new Set();clients.set(client,set)
  let received=0,windowStart=now()
  client.on('message',raw=>{
   try{
    if(Buffer.byteLength(raw)>MAX_BODY)throw Error('too_large')
    if(now()-windowStart>=MIN){windowStart=now();received=0}if(++received>1000)throw Error('client_rate')
    const msg=JSON.parse(String(raw));if(exact(msg,['method'])&&msg.method==='ping'){send(client,{channel:'pong'});return}
    if(exact(msg,['method','coins'])&&msg.method==='watch'){
     if(msg.coins===null){watchFilters.delete(client);return}
     if(!Array.isArray(msg.coins)||msg.coins.length>500||!msg.coins.every(symbol))throw Error('invalid_watch')
     const coins=[...new Set(msg.coins)].sort(),filter={coins,key:JSON.stringify(coins)};watchFilters.set(client,filter)
     for(const key of ['allMids','allMids:xyz']){const latestQuote=latest.get(key);if(set.has(key)&&latestQuote&&now()-latestQuote.sourceObservedAt<10000)send(client,filteredQuotes(latestQuote,filter))}
     return
    }
    if(!exact(msg,['method','subscription'])||!['subscribe','unsubscribe'].includes(msg.method))throw Error('invalid_message')
    const {key,sub}=canonicalSub(msg.subscription)
    if(msg.method==='unsubscribe'){unsubscribe(client,key);send(client,{channel:'subscriptionResponse',data:{method:'unsubscribe',subscription:sub}});return}
    if(set.has(key))return
    if(strictCatalog&&sub.coin&&!catalog?.has(sub.coin)){stats.rejected++;send(client,{channel:'error',data:{message:'unknown_market',subscription:sub}});return}
    if(set.size>=maxPerClient)throw Error('client_topics')
    let topic=topics.get(key)
    if(!topic){if(topics.size>=maxTopics){const idle=[...topics.values()].find(t=>!t.clients.size);if(idle){clearTimeout(idle.idle);idle.idle=null;idle.remove=true;drainWire()}}if(topics.size>=maxTopics){stats.rejected++;send(client,{channel:'error',data:{message:'topic_capacity',subscription:sub}});return}const slot=slots.reduce((a,b)=>a.topics.size<=b.topics.size?a:b);topic={key,sub,slot,clients:new Set(),sent:false,ack:false,idle:null,remove:false};topics.set(key,topic);slot.topics.add(topic);if(!slot.retry)connect(slot)}
    clearTimeout(topic.idle);topic.idle=null;topic.remove=false;topic.clients.add(client);set.add(key)
    if(topic.ack){send(client,{channel:'subscriptionResponse',data:{method:'subscribe',subscription:sub}});const pendingFrames=queued.get(key);if(latest.has(key)&&!pendingFrames?.size&&now()-latest.get(key).sourceObservedAt<10000)send(client,key.startsWith('allMids')?filteredQuotes(latest.get(key),watchFilters.get(client)):latest.get(key))}
    drainWire()
   }catch(e){stats.rejected++;send(client,{channel:'error',data:{message:e.message}});client.close(1008,'subscription rejected')}
  })
  client.on('close',()=>{for(const key of [...set])unsubscribe(client,key);clients.delete(client)})
  client.on('error',()=>client.close())
  return true
 }
 return {info,attach,prepare,stats:()=>({...stats,clients:clients.size,topics:topics.size,logical:[...clients.values()].reduce((n,s)=>n+s.size,0),acknowledged:[...topics.values()].filter(t=>t.ack).length,pending:pending.size,cache:cache.size,cacheBytes,seriesRows,budget:budget.stats()}),close(){stopped=true;clearTimeout(flushTimer);clearTimeout(quoteTimer);clearTimeout(wireTimer);budget.close();for(const t of topics.values())clearTimeout(t.idle);for(const c of clients.keys())c.close(1001,'shutdown');for(const s of slots){clearTimeout(s.retry);clearInterval(s.heart);s.ws?.close()}return Promise.allSettled([...pending.values()]).then(()=>store.close())}}
}
// HTTP/WS adapter. The production call site must pass the registry gate.
// Only injected test fixtures can exercise the candidate without real rights.
export function attachMarketGateway(server,{enabled=false,hub=null,publicOrigin,createHub=()=>createMarketHub()}={}){
 const active=enabled&&!!publicOrigin
 const marketHub=active?(hub??createHub()):null
 const wss=active?new WebSocketServer({noServer:true,maxPayload:MAX_BODY,perMessageDeflate:false}):null
 let inFlight=0;const status=()=>({enabled:active,mode:active?'shared':'direct',...(marketHub?{stats:marketHub.stats()}:{})})
 async function handle(req,res){
  if(req.url==='/gateway/market/status'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({enabled:active,mode:active?'shared':'direct'}));return true}
  if(req.url!=='/gateway/market/info')return false
  const reply=(code,obj,headers={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});res.end(JSON.stringify(obj))}
  if(!active){reply(503,{error:'shared_market_disabled'});return true}
  if(req.method!=='POST'||req.headers.origin!==publicOrigin||!String(req.headers['content-type']).startsWith('application/json')){reply(403,{error:'invalid_request'});return true}
  if(inFlight>=12000){reply(429,{error:'market_busy'},{'Retry-After':'5'});return true}
  inFlight++;try{let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>MAX_BODY){reply(413,{error:'too_large'});return true}}
   const x=await marketHub.info(JSON.parse(body));reply(200,x.data,{'X-Market-Observed-At':String(x.observedAt)})
  }catch(e){reply(['invalid_request','invalid_range','unknown_market'].includes(e.message)?400:['budget_busy','upstream_limited','queue_timeout'].includes(e.message)?429:503,{error:'market_unavailable'})}finally{inFlight--}
  return true
 }
 server.on('upgrade',async(req,socket,head)=>{if(req.url!=='/gateway/market/ws'||!active||req.headers.origin!==publicOrigin){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return}try{await marketHub.prepare();if(!socket.destroyed)wss.handleUpgrade(req,socket,head,ws=>marketHub.attach(ws))}catch{if(!socket.destroyed)socket.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n')}})
 server.on('close',()=>{wss?.close();marketHub?.close()})
 return {handle,status}
}
