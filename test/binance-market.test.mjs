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
