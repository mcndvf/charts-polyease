import {intervals} from './market.mjs'

const routes={SPOT:{rest:'https://data-api.binance.vision/api/v3',ws:'wss://data-stream.binance.vision/ws'},USDM:{rest:'https://fapi.binance.com/fapi/v1',ws:'wss://fstream.binance.com/market/ws'}}
export const isBinance=coin=>typeof coin==='string'&&/^BINANCE:(SPOT|USDM):[\p{L}\p{N}]{2,30}$/u.test(coin)
export const parts=coin=>{if(!isBinance(coin))throw Error('invalid_binance_market');const [,kind,symbol]=coin.split(':');return {kind,symbol,...routes[kind]}}
export function readBinanceCatalog(raw,kind){
 if(!routes[kind]||!Array.isArray(raw?.symbols))throw Error('invalid_binance_catalog')
 return raw.symbols.flatMap(x=>{
  if(x.status!=='TRADING'||kind==='SPOT'&&x.isSpotTradingAllowed===false||kind==='USDM'&&x.contractType!=='PERPETUAL'||!/^[\p{L}\p{N}]{2,30}$/u.test(x.symbol??'')||!x.baseAsset||!x.quoteAsset)return []
  return [{coin:`BINANCE:${kind}:${x.symbol}`,source:kind==='SPOT'?'binance-spot':'binance-usdm',dex:'',ticker:x.baseAsset,pair:`${x.baseAsset}/${x.quoteAsset}`,category:'crypto',names:[x.symbol],volume:null}]
 })
}
export function binanceCandle(k,coin,period){
 const row=Array.isArray(k)?{t:k[0],o:k[1],h:k[2],l:k[3],c:k[4],v:k[5],T:k[6]}:{t:k.t,o:k.o,h:k.h,l:k.l,c:k.c,v:k.v,T:k.T}
 return {...row,s:coin,i:period,confirmed:Array.isArray(k)?undefined:k.x===true}
}
export function binanceTrade(raw,coin){
 const {kind}=parts(coin),tid=Number(kind==='SPOT'?raw?.id??raw?.t:raw?.a),time=Number(kind==='SPOT'?raw?.time??raw?.T:raw?.T),px=raw?.price??raw?.p,sz=raw?.qty??raw?.q,maker=raw?.m??(kind==='SPOT'?raw?.isBuyerMaker:undefined)
 if(!Number.isSafeInteger(tid)||tid<0||!Number.isSafeInteger(time)||time<=0||!Number.isFinite(Number(px))||Number(px)<=0||!Number.isFinite(Number(sz))||Number(sz)<=0||typeof maker!=='boolean')return null
 return {coin,time,tid,px:String(px),sz:String(sz),side:maker?'A':'B'}
}
export function createBinanceClient({fetcher=fetch,Socket=WebSocket,now=Date.now}={}){
 const catalogs=new Map(),pending=new Map(),last=new Map(),sockets=new Map(),queues=new Map(),blocked=new Map(),controllers=new Set()
 let generation=0,active=true,nextId=0
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 const inactive=()=>new DOMException('Binance market paused','AbortError')
 function queued(kind,url){
  const epoch=generation
  const job=(queues.get(kind)??Promise.resolve()).catch(()=>{}).then(async()=>{
   if(!active||epoch!==generation)throw inactive()
   const wait=Math.max(0,250-(now()-(last.get(kind)??0)),(blocked.get(kind)??0)-now())
   if(wait)await delay(wait)
   if(!active||epoch!==generation)throw inactive()
   const controller=new AbortController();controllers.add(controller);last.set(kind,now())
   try{
    const response=await fetcher(url,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]),credentials:'omit'})
    if(!response.ok){
     const error=Error('Binance HTTP '+response.status);error.status=response.status;error.retryAfter=response.headers.get('Retry-After')
     if(response.status===429||response.status===418){const seconds=Number(error.retryAfter);blocked.set(kind,now()+Math.max(response.status===418?60000:5000,Number.isFinite(seconds)?seconds*1000:0))}
     throw error
    }
    return await response.json()
   }finally{controllers.delete(controller)}
  })
  queues.set(kind,job);return job
 }
 async function request(coin,period,startTime,endTime){
  const {kind,symbol,rest}=parts(coin);if(!Object.hasOwn(intervals,period))throw Error('unsupported_binance_period')
  const key=JSON.stringify([coin,period,startTime,endTime]);if(pending.has(key))return pending.get(key)
  const epoch=generation
  const task=(async()=>{
   const result=[];let cursor=Math.max(0,Math.floor(startTime)),end=Math.floor(endTime)
   for(let page=0;page<10&&cursor<=end;page++){
    if(!active||epoch!==generation)throw inactive()
    const params=new URLSearchParams({symbol,interval:period,limit:'500',startTime:String(cursor),endTime:String(end)})
    const raw=await queued(kind,`${rest}/klines?${params}`)
    if(!Array.isArray(raw))throw Error('invalid_binance_klines')
    result.push(...raw.map(k=>binanceCandle(k,coin,period)));if(raw.length<500)break
    const next=Number(raw.at(-1)[0])+intervals[period];if(!Number.isSafeInteger(next)||next<=cursor)break
    cursor=next
   }
   return result
  })().finally(()=>{if(pending.get(key)===task)pending.delete(key)});pending.set(key,task);return task
 }
 async function catalog(kind){
  if(!routes[kind])throw Error('invalid_binance_kind');const old=catalogs.get(kind);if(old&&now()-old.at<300000)return old.rows
  const key='catalog:'+kind;if(pending.has(key))return pending.get(key)
  const task=queued(kind,`${routes[kind].rest}/exchangeInfo`).then(raw=>{const rows=readBinanceCatalog(raw,kind);catalogs.set(kind,{at:now(),rows});return rows}).finally(()=>{if(pending.get(key)===task)pending.delete(key)})
  pending.set(key,task);return task
 }
 function drop(kind){
  const item=sockets.get(kind);if(!item)return
  sockets.delete(kind);clearTimeout(item.timer);clearTimeout(item.flushTimer);clearInterval(item.idleTimer);item.socket?.close()
 }
 function flush(item){
  if(item.socket?.readyState!==1||item.flushTimer)return
  const remove=[...item.sent].filter(x=>!item.wanted.has(x)),add=[...item.wanted.keys()].filter(x=>!item.sent.has(x))
  if(!remove.length&&!add.length)return
  const params=(remove.length?remove:add).slice(0,200),method=remove.length?'UNSUBSCRIBE':'SUBSCRIBE'
  try{item.socket.send(JSON.stringify({method,params,id:++nextId}));for(const p of params)remove.length?item.sent.delete(p):item.sent.add(p)}
  catch{item.socket.close();return}
  item.flushTimer=setTimeout(()=>{item.flushTimer=null;flush(item)},300)
 }
 function open(kind,item){
  if(!active||sockets.get(kind)!==item||!item.wanted.size)return
  const socket=new Socket(routes[kind].ws);item.socket=socket;item.sent=new Set()
  socket.onopen=()=>{if(sockets.get(kind)===item&&item.socket===socket){item.lastData=now();item.onReady?.(kind);clearInterval(item.idleTimer);item.idleTimer=setInterval(()=>{if(item.socket===socket&&now()-item.lastData>90000)socket.close()},30000);flush(item)}}
  socket.onmessage=e=>{if(sockets.get(kind)!==item||item.socket!==socket)return;try{
   const msg=JSON.parse(e.data),payload=msg.data??msg,k=payload.k
   if(msg.code!==undefined){socket.close();return}
   const stream=k?.s?.toLowerCase()+'@kline_'+k?.i,spec=item.wanted.get(stream)
   if(spec&&k.s===spec.symbol&&k.i===spec.period){item.attempt=0;item.lastData=now();item.onCandle(binanceCandle(k,spec.coin,spec.period))}
   const tradeSpec=item.wanted.get(payload.s?.toLowerCase()+'@'+(kind==='SPOT'?'trade':'aggTrade'))
   if(tradeSpec&&payload.s===tradeSpec.symbol&&payload.e===(kind==='SPOT'?'trade':'aggTrade')){const trade=binanceTrade(payload,tradeSpec.coin);if(trade){item.attempt=0;item.lastData=now();item.onTrade?.(trade)}}
  }catch{}}
  socket.onclose=()=>{if(sockets.get(kind)!==item||item.socket!==socket)return
   clearTimeout(item.flushTimer);clearInterval(item.idleTimer);item.idleTimer=null;item.flushTimer=null;item.socket=null;item.onDisconnect?.(kind)
   if(active&&item.wanted.size)item.timer=setTimeout(()=>{item.timer=null;open(kind,item)},Math.min(30000,1000*2**Math.min(item.attempt++,5))+Math.random()*500)
  }
  socket.onerror=()=>socket.close()
 }
 function sync(specs,onCandle,tradeCoins=[],onTrade=null,onDisconnect=null,onReady=null){
  if(!active)return
  const groups=new Map()
  for(const spec of specs){if(!isBinance(spec.coin)||!Object.hasOwn(intervals,spec.period))continue
   const {kind,symbol}=parts(spec.coin),group=groups.get(kind)??new Map();groups.set(kind,group)
   if(group.size<1024)group.set(symbol.toLowerCase()+'@kline_'+spec.period,{...spec,symbol})
  }
  for(const coin of tradeCoins){if(!isBinance(coin))continue;const {kind,symbol}=parts(coin),group=groups.get(kind)??new Map();groups.set(kind,group);if(group.size<1024)group.set(symbol.toLowerCase()+'@'+(kind==='SPOT'?'trade':'aggTrade'),{coin,symbol})}
  for(const kind of sockets.keys())if(!groups.has(kind))drop(kind)
  for(const [kind,wanted] of groups){
   let item=sockets.get(kind)
   if(!item){item={wanted,onCandle,onTrade,onDisconnect,onReady,attempt:0,timer:null,flushTimer:null,socket:null,sent:new Set()};sockets.set(kind,item);open(kind,item)}
   else {item.wanted=wanted;item.onCandle=onCandle;item.onTrade=onTrade;item.onDisconnect=onDisconnect;item.onReady=onReady;flush(item)}
  }
 }
 async function recentTrades(coin){const {kind,symbol,rest}=parts(coin),path=kind==='SPOT'?'trades':'aggTrades';const params=new URLSearchParams({symbol,limit:'1000'});const raw=await queued(kind,`${rest}/${path}?${params}`);if(!Array.isArray(raw))throw Error('invalid_binance_trades');return raw.map(row=>binanceTrade(row,coin)).filter(Boolean)}
 async function historicalAggregateTrades(coin,startTime,endTime){
  const {kind,symbol,rest}=parts(coin)
  if(!Number.isSafeInteger(startTime)||!Number.isSafeInteger(endTime)||startTime<0||endTime<=startTime||endTime-startTime>3600000)throw Error('Choose a UTC interval of at most one hour')
  if(kind==='USDM'&&startTime<now()-48*3600000)throw Error('Binance USD-M API aggregate history is limited to the latest 48 hours')
  const result=[];let fromId=null
  for(let page=0;page<25;page++){
   const params=new URLSearchParams({symbol,limit:'1000'})
   if(fromId===null){params.set('startTime',String(startTime));params.set('endTime',String(endTime))}
   else params.set('fromId',String(fromId))
   const raw=await queued(kind,`${rest}/aggTrades?${params}`)
   if(!Array.isArray(raw))throw Error('invalid_binance_aggregate_trades')
   const rows=raw.map(x=>binanceTrade(x,`BINANCE:USDM:${symbol}`))
   // Spot and USD-M aggregate responses share a, T, p, q and m fields.
   if(rows.some(x=>!x)||raw.some(x=>!Number.isSafeInteger(Number(x.a))))throw Error('invalid_binance_aggregate_trades')
   for(const row of rows)if(row.time>=startTime&&row.time<=endTime)result.push({...row,coin})
   if(raw.length<1000||Number(raw.at(-1).T)>endTime)break
   fromId=Number(raw.at(-1).a)+1
   if(!Number.isSafeInteger(fromId))throw Error('invalid_binance_aggregate_id')
   if(page===24)throw Error('Aggregate interval exceeds the 25,000 event limit; choose a shorter interval')
  }
  return {trades:result,source:kind==='SPOT'?'Binance Spot public aggTrades (aggregated; separate from raw trade IDs)':'Binance USD-M public aggTrades (aggregated)',startTime,endTime}
 }
 function pause(){if(!active)return;active=false;generation++;for(const kind of sockets.keys())drop(kind);for(const controller of controllers)controller.abort();pending.clear()}
 function resume(){active=true}
 function close(){pause()}
 return {request,catalog,recentTrades,historicalAggregateTrades,sync,close,pause,resume}
}
