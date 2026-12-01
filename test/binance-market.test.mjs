import test from 'node:test'
import assert from 'node:assert/strict'
import {readBinanceCatalog,createBinanceClient,binanceCandle} from '../public/binance-market.mjs'
import {market,normalizeHistory,importCandidates} from '../public/market.mjs'
import {checkEntitlement} from '../public/data/registry.mjs'

test('Binance directory keeps only active spot and USD-M perpetual symbols with reversible IDs',()=>{
 const rows=readBinanceCatalog({symbols:[{symbol:'BTCUSDT',status:'TRADING',contractType:'PERPETUAL',baseAsset:'BTC',quoteAsset:'USDT'},{symbol:'ETHUSDT',status:'BREAK',contractType:'PERPETUAL',baseAsset:'ETH',quoteAsset:'USDT'},{symbol:'BTCUSDT_2501',status:'TRADING',contractType:'CURRENT_QUARTER',baseAsset:'BTC',quoteAsset:'USDT'}]},'USDM')
 assert.deepEqual(rows.map(x=>x.coin),['BINANCE:USDM:BTCUSDT'])
 assert.equal(market(rows[0].coin).id,'BINANCE:PERP:BTCUSDT:TRADE')
 assert.deepEqual(importCandidates(market(rows[0].coin).id,new Set([rows[0].coin])),[{coin:rows[0].coin,match:'canonical'}])
 assert.notEqual(market('BTC').id,market(rows[0].coin).id)
})

test('Binance klines use direct read-only REST routes and normalize to chart bars',async()=>{
 const calls=[],fetcher=async(url,options)=>{calls.push([url,options]);return new Response(JSON.stringify([[0,'1','2','1','2','3',59999]]))}
 const client=createBinanceClient({fetcher,now:()=>1000,Socket:class{}})
 const raw=await client.request('BINANCE:SPOT:BTCUSDT','1m',0,59999)
 assert.match(calls[0][0],/^https:\/\/data-api\.binance\.vision\/api\/v3\/klines\?/)
 assert.equal(calls[0][1].credentials,'omit')
 assert.deepEqual(normalizeHistory(raw,{coin:'BINANCE:SPOT:BTCUSDT',period:'1m'}).rows.map(x=>x.close),[2])
 assert.equal(binanceCandle({t:0,o:'1',h:'2',l:'1',c:'2',v:'3',T:59999},'BINANCE:USDM:BTCUSDT','1m').s,'BINANCE:USDM:BTCUSDT')
})

test('Binance public redistribution remains gated',()=>{
 for(const id of ['binance-spot','binance-usdm']){assert.equal(checkEntitlement(id,'direct').status,'conditional');assert.equal(checkEntitlement(id,'serverPublic').allowed,false)}
})

test('Binance carries only reported quote turnover into AVP inputs',()=>{
 const coin='BINANCE:SPOT:BTCUSDT', k=[0,'1','2','1','2','3',59999,'4.5']
 assert.equal(normalizeHistory([binanceCandle(k,coin,'1m')],{coin,period:'1m'}).rows[0].turnover,4.5)
 assert.equal(normalizeHistory([binanceCandle(k.slice(0,7),coin,'1m')],{coin,period:'1m'}).rows[0].turnover,undefined)
 assert.equal(normalizeHistory([binanceCandle({...binanceCandle(k,coin,'1m'),q:'bad'},coin,'1m')],{coin,period:'1m'}).rows.length,0)
})

test('Binance shares per-market sockets, filters source events and stops on pause',()=>{
 const sockets=[],received=[]
 class FakeSocket{
  constructor(url){this.url=url;this.readyState=0;this.sent=[];sockets.push(this)}
  send(s){this.sent.push(JSON.parse(s))}
  close(){this.readyState=3;this.onclose?.()}
  open(){this.readyState=1;this.onopen?.()}
  emit(k){this.onmessage?.({data:JSON.stringify({k})})}
 }
 const client=createBinanceClient({Socket:FakeSocket})
 const specs=[{coin:'BINANCE:SPOT:BTCUSDT',period:'1m'},{coin:'BINANCE:SPOT:ETHUSDT',period:'1m'},{coin:'BINANCE:USDM:BTCUSDT',period:'1m'},{coin:'BTC',period:'1m'}]
 client.sync(specs,r=>received.push(r));client.sync(specs,r=>received.push(r))
 assert.equal(sockets.length,2)
 for(const socket of sockets)socket.open()
 assert.equal(sockets[0].url,'wss://data-stream.binance.vision/ws')
 assert.equal(sockets[1].url,'wss://fstream.binance.com/market/ws')
 assert.deepEqual(sockets[0].sent[0].params,['btcusdt@kline_1m','ethusdt@kline_1m'])
 const k={s:'BTCUSDT',i:'1m',t:0,T:59999,o:'1',h:'2',l:'1',c:'2',v:'3',x:true}
 sockets[0].emit(k);sockets[1].emit(k);sockets[1].emit({...k,s:'ETHUSDT'})
 assert.deepEqual(received.map(r=>r.s),['BINANCE:SPOT:BTCUSDT','BINANCE:USDM:BTCUSDT'])
 assert.ok(received.every(r=>r.confirmed))
 client.pause();sockets[0].emit(k);assert.equal(received.length,2)
 assert.ok(sockets.every(s=>s.readyState===3))
 client.resume();client.sync(specs,r=>received.push(r));assert.equal(sockets.length,4);client.close()
})

test('Binance listing preserves Unicode exchange symbols and existing Hyperliquid identity',()=>{
 const [row]=readBinanceCatalog({symbols:[{symbol:'币安人生USDT',status:'TRADING',baseAsset:'币安人生',quoteAsset:'USDT',isSpotTradingAllowed:true}]},'SPOT')
 assert.equal(row.coin,'BINANCE:SPOT:币安人生USDT')
 assert.equal(market(row.coin).id,'BINANCE:SPOT:币安人生USDT:TRADE')
 assert.equal(market('xyz:NVDA').id,'HYPERLIQUID:PERP:xyz:NVDA:USD:TRADE')
})

test('Spot individual and USD-M raw/aggregate trades preserve exchange identity and aggressor side',async()=>{
 const {binanceTrade}=await import('../public/binance-market.mjs')
 assert.deepEqual(binanceTrade({id:42,time:1700000000000,price:'2.5',qty:'3',isBuyerMaker:true},'BINANCE:SPOT:BTCUSDT'),{coin:'BINANCE:SPOT:BTCUSDT',time:1700000000000,tid:42,px:'2.5',sz:'3',side:'A'})
 assert.deepEqual(binanceTrade({a:43,T:1700000000001,p:'2.6',q:'4',m:false},'BINANCE:USDM:BTCUSDT',{aggregate:true}),{coin:'BINANCE:USDM:BTCUSDT',time:1700000000001,tid:43,px:'2.6',sz:'4',side:'B'})
 assert.equal(binanceTrade({a:44,T:1700000000001,p:'2.6',q:'4'},'BINANCE:USDM:BTCUSDT'),null)
})

test('Binance trade seeds use direct public REST routes and trade streams stay source isolated',async()=>{
 const calls=[],sockets=[],seen=[]
 class Socket{constructor(url){this.url=url;this.readyState=0;this.sent=[];sockets.push(this)}send(v){this.sent.push(JSON.parse(v))}close(){this.readyState=3;this.onclose?.()}open(){this.readyState=1;this.onopen?.()}emit(v){this.onmessage?.({data:JSON.stringify(v)})}}
 const fetcher=async url=>{calls.push(url);return new Response(JSON.stringify(url.includes('/fapi/')?[{id:2,time:1700000000000,price:'10',qty:'2',isBuyerMaker:true}]:[{id:1,time:1700000000000,price:'10',qty:'1',isBuyerMaker:false}]))}
 const client=createBinanceClient({fetcher,Socket})
 const spot='BINANCE:SPOT:BTCUSDT',perp='BINANCE:USDM:BTCUSDT'
 const [a,b]=await Promise.all([client.recentTrades(spot),client.recentTrades(perp)])
 assert.match(calls[0],/data-api\.binance\.vision\/api\/v3\/trades\?/)
 assert.match(calls[1],/fapi\.binance\.com\/fapi\/v1\/trades\?/)
 assert.equal(a[0].side,'B');assert.equal(b[0].side,'A')
 client.sync([],()=>{},[spot,perp],x=>seen.push(x));sockets.forEach(x=>x.open())
 sockets[0].emit({e:'trade',s:'BTCUSDT',t:3,T:1700000000002,p:'11',q:'1',m:true})
 sockets[1].emit({e:'aggTrade',s:'BTCUSDT',a:999,T:1700000000003,p:'12',q:'2',m:false});sockets[1].emit({e:'trade',s:'BTCUSDT',t:4,T:1700000000003,p:'12',q:'2',m:false})
 assert.deepEqual(seen.map(x=>x.coin),[spot,perp]);assert.deepEqual(seen.map(x=>x.tid),[3,4]);assert.equal(sockets[1].url,'wss://fstream.binance.com/public/ws')
 assert.deepEqual(sockets.map(x=>x.sent[0].params[0]),['btcusdt@trade','btcusdt@trade'])
 client.close()
})

test('bounded public aggregate history stays separate from raw spot trades',async()=>{
 const calls=[]
 const fetcher=async url=>{calls.push(String(url));return {ok:true,json:async()=>[{a:88,T:1700000000000,p:'12',q:'3',m:true,f:101,l:102}],headers:new Headers()}}
 const client=createBinanceClient({fetcher,Socket:class{},now:()=>1700000001000})
 const result=await client.historicalAggregateTrades('BINANCE:SPOT:BTCUSDT',1699999999000,1700000001000)
 assert.match(calls[0],/\/api\/v3\/aggTrades\?/)
 assert.equal(result.trades[0].tid,88)
 assert.match(result.source,/aggregated; separate from raw trade IDs/)
 await assert.rejects(client.historicalAggregateTrades('BINANCE:SPOT:BTCUSDT',0,3600001),/at most one hour/)
 await assert.rejects(client.historicalAggregateTrades('BINANCE:USDM:BTCUSDT',1690000000000,1690000001000),/latest 48 hours/)
})

test('Binance market categories use exact exchange identities and official futures metadata',async()=>{
 const {describeMarket,searchMarkets}=await import('../public/market-catalog.mjs')
 const row=(symbol,baseAsset,extra={})=>({symbol,baseAsset,quoteAsset:'USDT',status:'TRADING',...extra})
 const spot=readBinanceCatalog({symbols:[row('NVDABUSDT','NVDAB'),row('QQQBUSDT','QQQB'),row('SPYBUSDT','SPYB'),row('PAXGUSDT','PAXG'),row('EURUSDT','EUR'),row('BNBUSDT','BNB'),row('NVDAUSDT','NVDA'),row('NVDABUSDT','SOMETHINGELSE')]},'SPOT')
 assert.deepEqual(spot.map(x=>x.category),['stock','etf','etf','commodity','forex','crypto','crypto','crypto'])
 const futures=readBinanceCatalog({symbols:[row('BTCDOMUSDT','BTCDOM',{contractType:'PERPETUAL',underlyingType:'INDEX',underlyingSubType:['Index','Crypto']}),row('ALLUSDT','ALL',{contractType:'PERPETUAL',underlyingType:'INDEX'}),row('PREDICTUSDT','PREDICT',{contractType:'PERPETUAL',underlyingType:'PREMARKET'}),row('PAXGUSDT','PAXG',{contractType:'PERPETUAL',underlyingType:'COIN'}),row('BTCUSDT','BTC',{contractType:'PERPETUAL',underlyingType:'COIN',underlyingSubType:['PoW','Crypto']})]},'USDM')
 assert.deepEqual(futures.map(x=>x.category),['index','index','other','commodity','crypto'])
 assert.equal(describeMarket('BINANCE:SPOT:NVDABUSDT').category,'stock')
 assert.equal(describeMarket('BINANCE:USDM:BTCDOMUSDT').category,'index')
 assert.equal(describeMarket('BINANCE:USDM:PAXGUSDT').category,'commodity')
 assert.equal(describeMarket('BINANCE:SPOT:NVDAUSDT').category,'crypto')
 assert.deepEqual(searchMarkets(spot,{query:'英伟达',category:'stock'}).map(x=>x.coin),['BINANCE:SPOT:NVDABUSDT'])
 assert.deepEqual(searchMarkets(spot,{query:'NVIDIA',category:'stock',type:'spot'}).map(x=>x.coin),['BINANCE:SPOT:NVDABUSDT'])
 assert.equal(searchMarkets(spot,{category:'stock',type:'perp'}).length,0)
 assert.equal(searchMarkets(futures,{category:'index',type:'perp'}).length,2)
})

test('market header Binance snapshots are source-specific and shared across duplicate requests',async()=>{
 const calls=[]
 const fetcher=async url=>{calls.push(url);const u=new URL(url),symbol=u.searchParams.get('symbol'),perp=u.pathname.startsWith('/fapi/');return new Response(JSON.stringify(u.pathname.endsWith('/premiumIndex')?{symbol,markPrice:'105',lastFundingRate:'0.00012',nextFundingTime:2000000}:u.pathname.endsWith('/openInterest')?{symbol,openInterest:'500'}:{symbol,priceChangePercent:perp?'5':'-2',quoteVolume:'100000'}))}
 const client=createBinanceClient({fetcher,Socket:class{}})
 const coin='BINANCE:USDM:BTCUSDT',spot='BINANCE:SPOT:BTCUSDT'
 const [a,b,c]=await Promise.all([client.stats(coin),client.stats(coin),client.stats(spot)])
 assert.equal(a,b);assert.equal(a.change24h,5);assert.equal(a.mark,105);assert.equal(a.funding,0.00012);assert.equal(a.openInterest,500);assert.equal(a.nextFundingTime,2000000)
 assert.equal(c.change24h,-2);assert.equal(c.mark,undefined);assert.equal(c.funding,undefined);assert.equal(c.openInterest,undefined)
 assert.equal(calls.length,4);assert.equal(await client.stats(coin),a);assert.equal(calls.length,4);client.close()
})

test('Binance exact simultaneous order-book and trade reads share transport, not subsequent or different reads',async()=>{
 let calls=0
 const client=createBinanceClient({Socket:class{},now:()=>Date.now(),fetcher:async url=>{
  calls++;const u=new URL(url),symbol=u.searchParams.get('symbol')
  await new Promise(r=>setTimeout(r,5))
  return Response.json(u.pathname.endsWith('/trades')?[{id:1,time:1700000000000,price:'1',qty:'2',isBuyerMaker:true}]:u.pathname.endsWith('/depth')?{bids:[['1','2']],asks:[['2','3']],E:1700000000000}:{symbol,bidPrice:'1',askPrice:'2'})
 }})
 const coin='BINANCE:SPOT:BTCUSDT'
 const result=await Promise.all(Array.from({length:8},()=>client.book(coin,true)))
 assert.equal(calls,1);assert.deepEqual(result[0],result[7]);assert.notEqual(result[0].bids,result[7].bids)
 result[0].bids[0][0]='9';assert.equal(result[7].bids[0][0],'1')
 await Promise.all([client.book(coin),client.book(coin,true),client.book('BINANCE:SPOT:ETHUSDT'),client.recentTrades(coin),client.recentTrades(coin)])
 assert.equal(calls,5);client.close()
})

test('Binance failed shared read leaves joiner its original queued opportunity',async()=>{
 let calls=0
 const client=createBinanceClient({Socket:class{},fetcher:async()=>{calls++;return calls===1?new Response('',{status:503}):Response.json({symbol:'BTCUSDT',bidPrice:'1'})}})
 const coin='BINANCE:SPOT:BTCUSDT'
 const [a,b]=await Promise.allSettled([client.book(coin),client.book(coin)])
 assert.equal(a.status,'rejected');assert.equal(b.status,'fulfilled');assert.equal(b.value.bidPrice,'1');assert.equal(calls,2);client.close()
})

test('Binance Spot batches at most 20 due tickers, preserves per-symbol data and cache',async()=>{
 const calls=[]
 const ticker=symbol=>({symbol,priceChangePercent:'2',quoteVolume:String(symbol.length),highPrice:'3',lowPrice:'1'})
 const client=createBinanceClient({Socket:class{},fetcher:async url=>{
  calls.push(url);const q=new URL(url).searchParams
  return Response.json(q.has('symbols')?JSON.parse(q.get('symbols')).map(ticker):ticker(q.get('symbol')))
 }})
 const coins=Array.from({length:21},(_,i)=>'BINANCE:SPOT:TEST'+i+'USDT')
 const values=await Promise.all(client.statsMany(coins))
 assert.equal(calls.length,2);assert.equal(JSON.parse(new URL(calls[0]).searchParams.get('symbols')).length,20)
 assert.equal(new URL(calls[1]).searchParams.get('symbol'),'TEST20USDT')
 assert.deepEqual(values.map(x=>[x.change24h,x.volume,x.high24h,x.low24h]),coins.map(c=>[2,c.split(':')[2].length,3,1]))
 await Promise.all(client.statsMany(coins));assert.equal(calls.length,2);client.close()
})

test('Binance Spot batch partial result falls back only for the missing symbol',async()=>{
 const calls=[]
 const client=createBinanceClient({Socket:class{},fetcher:async url=>{
  calls.push(url);const q=new URL(url).searchParams
  return Response.json(q.has('symbols')?[{symbol:'BTCUSDT',priceChangePercent:'1'}]:{symbol:q.get('symbol'),priceChangePercent:'2'})
 }})
 const [a,b]=await Promise.all(client.statsMany(['BINANCE:SPOT:BTCUSDT','BINANCE:SPOT:ETHUSDT']))
 assert.equal(a.change24h,1);assert.equal(b.change24h,2);assert.equal(calls.length,2)
 assert.equal(new URL(calls[1]).searchParams.get('symbol'),'ETHUSDT');client.close()
})
