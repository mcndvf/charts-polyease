import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {decodeMarkets,selectMarkets,groupMarkets,changeLevel,breadth,sortMarkets,readWalletMarkets,chartLink,tradeLink,walletLink,PHONE_LIMIT} from '../public/market-map/model.mjs'
import {squarify,layoutMap,tileLabel} from '../public/market-map/layout.mjs'
import {createMarketFeed,STALE_MS,FIRST_DATA_MS} from '../public/market-map/feed.mjs'
import {seedWatchlist,seedCoins,seedMarkets} from '../public/market.mjs'
import {describeMarket} from '../public/market-catalog.mjs'
import {startAccounts} from '../services/accounts/server.mjs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const ctx=(o={})=>({funding:'0.0000125',openInterest:'10',prevDayPx:'100',dayNtlVlm:'5000000',premium:'0',oraclePx:'100',markPx:'103',midPx:'103',impactPxs:null,dayBaseVlm:'1',...o})
const meta=(...names)=>({universe:names.map(name=>({name,szDecimals:2,maxLeverage:10}))})
const entry=(coin,category,volume,change24h=1,extra={})=>({coin,dex:coin.includes(':')?coin.split(':')[0]:'',ticker:coin.split(':').at(-1),category,volume,change24h,mark:100,openInterest:volume/200,funding:.00001,...extra})
// Real distribution observed on 2026-12-28 (24h volume in $M, by class).
const SNAPSHOT={crypto:[3101,726,259,184,100,46.9,33,22.5,22.1,15.6,9.6,8.7,8.7,8.6,7.2,6.9,5.7,5.3,5.3,5.2,4.9,4.4,4.3,4.1,3.9,3.6,3.3,3,2.5,2.1,2.1,2,2,2,1.9,1.9,1.8,1.7,1.7,1.6,1.5,1.5,1.4,1.4,1.4,1.3,1.2,1.1,1.1,1.1,1,1,1,1],stock:[245,143,111,79,70,63,50,41,26,24,19,18.6,17.7,14,14,13.8,13.8,12.6,12.3,11.9,11.1,10.5,8.5,8,7.4,7.3,6.7,5.4,5.4,5.2,4.8,4.6,4.4,4.3,3.8,3.6,3.4,3.3,3,2.4,2.3,2.2,2.2,2,2,1.9,1.8,1.8,1.7,1.7,1.7,1.5,1.4,1.4,1.2,1.1,1],etf:[137,61,36,23,16,5.3,1.9],commodity:[79,47,39,29,15.8,7.6,7.1],index:[305,300,1.9],forex:[8.8,3.1]}
const real=Object.entries(SNAPSHOT).flatMap(([c,list])=>list.map((v,i)=>entry((c==='crypto'?'':'xyz:')+c.slice(0,2).toUpperCase()+i,c,v*1e6)))

test('markets are matched by venue name and a mismatched venue is reported, never guessed',()=>{
 const now=()=>1000,snap={receivedAt:900,ctxs:[['xyz',[ctx({markPx:'95'})]],['',[ctx(),ctx({prevDayPx:'0'})]],['io',[ctx(),ctx()]]]}
 const {byVenue,missing}=decodeMarkets([meta('BTC','ETH'),meta('xyz:NVDA'),meta('io:NVDA')],snap,{now})
 assert.equal(byVenue.get('')[0].coin,'BTC');assert.equal(Math.round(byVenue.get('')[0].change24h),3)
 assert.equal(byVenue.get('')[1].change24h,null)
 assert.equal(Math.round(byVenue.get('xyz')[0].change24h),-5)
 assert.deepEqual(missing,['io'])
})
test('selection drops thin and unpriced markets, folds same-class duplicates and leaves unclassified tickers apart',()=>{
 const rows=selectMarkets([entry('BTC','crypto',9e6),entry('X','crypto',999999),entry('Y','crypto',5e6,null),entry('io:NVDA','stock',2e6),entry('xyz:NVDA','stock',8e6),entry('io:FOO','other',3e6),entry('para:FOO','other',2e6),{...entry('Z','crypto',5e6),source:'spot'}])
 assert.deepEqual(rows.map(e=>e.coin),['BTC','xyz:NVDA','io:FOO','para:FOO'])
 assert.deepEqual(rows[1].alternates.map(e=>e.coin),['io:NVDA'])
 assert.deepEqual(selectMarkets(rows,{category:'stock'}).map(e=>e.coin),['xyz:NVDA'])
 assert.equal(selectMarkets(real,{limit:PHONE_LIMIT}).length,40)
})
test('change levels are symmetric and unknown values stay neutral',()=>{
 assert.deepEqual([0,.24,.25,1,3,6,33].map(changeLevel),[0,0,1,2,3,4,4])
 assert.deepEqual([-.1,-.5,-2,-5,-9].map(changeLevel),[0,-1,-2,-3,-4]);assert.equal(changeLevel(null),0)
})
test('breadth and sorting use the displayed markets only',()=>{
 const rows=selectMarkets([entry('A','crypto',4e6,2),entry('B','crypto',3e6,-4),entry('C','crypto',2e6,0),entry('xyz:S','stock',9e6,-1,{funding:-.002})])
 assert.deepEqual(breadth(rows),[{category:'crypto',up:1,down:1,total:3},{category:'stock',up:0,down:1,total:1}])
 assert.equal(sortMarkets(rows,'gainers')[0].coin,'A');assert.equal(sortMarkets(rows,'losers')[0].coin,'B');assert.equal(sortMarkets(rows,'funding')[0].coin,'xyz:S');assert.equal(sortMarkets(rows)[0].coin,'xyz:S')
})
test('treemap fills its area exactly without overlap',()=>{
 const box={x:0,y:0,w:900,h:500},tiles=squarify([5,4,3,2,1,1,.5].map((weight,i)=>({key:String(i),weight})),box)
 assert.ok(Math.abs(tiles.reduce((n,t)=>n+t.w*t.h,0)-450000)<1e-6)
 for(const [i,a] of tiles.entries()){assert.ok(a.x>=-1e-9&&a.y>=-1e-9&&a.x+a.w<=900+1e-6&&a.y+a.h<=500+1e-6);for(const b of tiles.slice(i+1))assert.ok(a.x+a.w<=b.x+1e-6||b.x+b.w<=a.x+1e-6||a.y+a.h<=b.y+1e-6||b.y+b.h<=a.y+1e-6)}
 assert.deepEqual(squarify([],box),[]);assert.deepEqual(squarify([{key:'a',weight:1}],{w:0,h:5}),[])
})
test('a real market distribution keeps desktop tiles readable and phone tiles tappable by name',()=>{
 const count=(rows,w,h)=>{const {tiles}=layoutMap(groupMarkets(rows),w,h);return {all:tiles.length,full:tiles.filter(t=>tileLabel(t,'NVDA').change).length,named:tiles.filter(t=>tileLabel(t,'NVDA').ticker).length}}
 // Map area at a 1440x900 window and on a 375 px phone. The acceptance script checks the
 // 90-tile target in a real browser; this fixture guards the layout against regressions.
 // Raw-volume sizing would label fewer than 40.
 const desktop=count(selectMarkets(real),1110,570);assert.equal(desktop.all,real.length);assert.ok(desktop.full>=80,JSON.stringify(desktop))
 const phone=count(selectMarkets(real,{limit:PHONE_LIMIT}),357,500);assert.equal(phone.all,40);assert.ok(phone.named>=36,JSON.stringify(phone))
})
test('long tickers are hidden rather than cut',()=>{
 assert.equal(tileLabel({w:44,h:20},'CASHCAT').ticker,false);const l=tileLabel({w:60,h:20},'CASHCAT');assert.ok(l.ticker&&l.size*7*.73<=58)
})
test('links carry only the market; trading links never carry a side, amount or leverage',()=>{
 assert.equal(chartLink('xyz:NVDA'),'/?symbol=xyz%3ANVDA');assert.equal(walletLink('HYPE'),'/wallet-research/?market=HYPE')
 assert.deepEqual([...new URL(tradeLink('HYPE'),'https://x').searchParams.keys()],['symbol','nav'])
 const app=read('public/app.js');assert.match(app,/if\(q\.get\('nav'\)==='trade'\)q\.delete\('nav'\)/)
 // The order panel opens after the linked market is active, never before.
 assert.match(app,/render\(\)\n if\(linkedTrade\)\{linkedTrade=false;if\(pane\.coin===link\.coin\)hubEntry\(\)\}/);assert.match(app,/navDestination==='trade'\)\{if\(!linkedTrade\)hubEntry\(\)\}/)
})
test('wallet positions are hidden when stale, malformed or missing',()=>{
 const now=1e12,doc={schema:'charts.wallet-markets.v1',generated_ms:now-60000,position_median_ms:now-600000,universe:129,markets:{HYPE:[7,17,150000,6970000],BAD:[1,2],NEG:[-1,0,0,0]}}
 const w=readWalletMarkets(doc,now);assert.deepEqual(w.markets.get('HYPE'),{long:7,short:17,longUsd:150000,shortUsd:6970000});assert.equal(w.markets.size,1)
 assert.equal(readWalletMarkets({...doc,position_median_ms:now-7200001},now),null);assert.equal(readWalletMarkets({...doc,generated_ms:now-1800001},now),null);assert.equal(readWalletMarkets({...doc,schema:'x'},now),null);assert.equal(readWalletMarkets(null,now),null)
})
test('the wallet job publishes a compact per-market summary',()=>{
 const code="import sys,json;sys.path.insert(0,'tools');from wallet_research_slices import market_positions;print(json.dumps(market_positions({'generated_ms':5,'position_median_ms':4,'universe':2,'markets':[{'coin':'BTC','counts':{'long':1,'short':2},'notionals':{'long':10.4,'short':20.6},'wallets':[1]},{'coin':'ETH','counts':{},'notionals':{}}]})))"
 assert.deepEqual(JSON.parse(execFileSync('python3',['-c',code],{cwd:new URL('..',import.meta.url),encoding:'utf8'})),{schema:'charts.wallet-markets.v1',generated_ms:5,position_median_ms:4,universe:2,markets:{BTC:[1,2,10,21]}})
})

function harness({info,hidden=false}={}){
 let clock=1e6;const timers=[],sockets=[],states=[],updates=[],listeners=new Map()
 class Socket extends EventTarget{constructor(url){super();this.url=url;this.readyState=0;this.sent=[];sockets.push(this)}send(x){this.sent.push(JSON.parse(x))}close(){if(this.readyState===3)return;this.readyState=3;this.dispatchEvent(new Event('close'))}open(){this.readyState=1;this.dispatchEvent(new Event('open'))}push(ctxs){const e=new Event('message');e.data=JSON.stringify({channel:'allDexsAssetCtxs',data:{ctxs}});this.dispatchEvent(e)}}
 const doc={hidden,addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)}
 const calls=[],feed=createMarketFeed({onUpdate:u=>updates.push(u),onState:s=>states.push(s),WebSocketImpl:Socket,doc,now:()=>clock,info:async q=>{calls.push(q);return info(q)},schedule:(fn,ms)=>{const t={fn,at:clock+ms};timers.push(t);return t},cancel:t=>{const i=timers.indexOf(t);if(i>=0)timers.splice(i,1)}})
 const flush=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r))}
 const advance=async ms=>{const end=clock+ms;for(;;){const next=timers.filter(t=>t.at<=end).sort((a,b)=>a.at-b.at)[0];if(!next)break;timers.splice(timers.indexOf(next),1);clock=next.at;next.fn();await flush()}clock=end;await flush()}
 return {feed,doc,sockets,states,updates,calls,flush,advance,visibility:async h=>{doc.hidden=h;listeners.get('visibilitychange')();await flush()}}
}
const metas=[meta('BTC'),meta('xyz:NVDA')],live=[['',[ctx()]],['xyz',[ctx()]]]
test('feed subscribes once while visible and unsubscribes immediately when hidden',async()=>{
 const h=harness({info:async()=>metas});h.feed.start();await h.flush();const s=h.sockets[0];s.open();s.push(live);await h.flush()
 assert.deepEqual(h.updates.at(-1).entries.map(e=>e.coin),['BTC','xyz:NVDA']);assert.equal(h.states.at(-1),'live')
 await h.visibility(true);assert.deepEqual(s.sent.at(-1),{method:'unsubscribe',subscription:{type:'allDexsAssetCtxs'}});assert.equal(s.readyState,3)
 await h.advance(600000);assert.equal(h.sockets.length,1,'no reconnect while hidden');assert.equal(h.calls.length,1)
 await h.visibility(false);assert.equal(h.sockets.length,2);h.feed.stop()
})
test('a page opened in the background makes no request',async()=>{
 const h=harness({info:async()=>metas,hidden:true});h.feed.start();await h.advance(120000);assert.equal(h.sockets.length,0);assert.equal(h.calls.length,0);h.feed.stop()
})
test('late catalogue data completes the first screen without waiting for another price message',async()=>{
 let release;const h=harness({info:()=>new Promise(r=>release=r)});h.feed.start();await h.flush();h.sockets[0].open();h.sockets[0].push(live);assert.equal(h.updates.length,0)
 release(metas);await h.flush();assert.equal(h.updates.length,1);h.feed.stop()
})
test('a venue with a changed listing keeps its last verified rows and refreshes the catalogue',async()=>{
 const h=harness({info:async()=>metas});h.feed.start();await h.flush();h.sockets[0].open();h.sockets[0].push(live);await h.advance(31000)
 h.sockets[0].push([['',[ctx()]],['xyz',[ctx(),ctx()]]]);await h.flush()
 assert.deepEqual(h.updates.at(-1).entries.map(e=>e.coin),['BTC','xyz:NVDA']);assert.equal(h.calls.filter(q=>q.type==='allPerpMetas').length,2);h.feed.stop()
})
test('without a socket the feed falls back to two bounded REST reads and says the view is partial',async()=>{
 const h=harness({info:async q=>q.type==='allPerpMetas'?metas:q.dex?[metas[1],[ctx()]]:[metas[0],[ctx()]]});h.feed.start();await h.flush()
 await h.advance(FIRST_DATA_MS+100);assert.equal(h.states.at(-1),'partial');assert.equal(h.updates.at(-1).entries.length,2)
 await h.advance(59000);assert.equal(h.calls.filter(q=>q.type==='metaAndAssetCtxs').length,2);h.feed.stop()
})
test('silence marks prices stale, then a working connection recovers',async()=>{
 const h=harness({info:async q=>{if(q.type==='allPerpMetas')return metas;throw Error('HTTP 429')}});h.feed.start();await h.flush();h.sockets[0].open();h.sockets[0].push(live);await h.flush()
 await h.advance(STALE_MS+1);assert.equal(h.states.at(-1),'stale');await h.advance(3000);assert.equal(h.sockets.length,2)
 h.sockets[1].open();h.sockets[1].push(live);await h.flush();assert.equal(h.states.at(-1),'live');h.feed.stop()
})
test('total failure is reported as an error, not an empty market',async()=>{
 const h=harness({info:async()=>{throw Error('offline')}});h.feed.start();await h.advance(FIRST_DATA_MS+100);assert.equal(h.states.at(-1),'error');assert.equal(h.updates.length,0);h.feed.stop()
})

test('first-visit watchlist mixes ten crypto markets with listed stock, index and commodity markets',()=>{
 const native=Array.from({length:20},(_,i)=>describeMarket('C'+i,ctx({dayNtlVlm:String((i+1)*1e6)})))
 const rows=[...native,...seedMarkets.map(c=>describeMarket(c,ctx())),describeMarket('xyz:OTHER',ctx({dayNtlVlm:'9e9'})),{coin:'BINANCE:USDM:BTCUSDT',volume:1e12}]
 const list=seedWatchlist(rows);assert.equal(list.length,15);assert.deepEqual(list.slice(0,4),[...seedCoins]);assert.deepEqual(list.slice(4,6),['C19','C18']);assert.deepEqual(list.slice(10),[...seedMarkets])
 assert.deepEqual(seedWatchlist(native).length,10,'unlisted markets are skipped');assert.deepEqual(seedWatchlist([]),[...seedCoins])
})
test('the page is served, indexable and reachable from both navigation systems',async t=>{
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false});t.after(()=>new Promise(r=>server.close(r)))
 for(const p of ['/market-map/','/market-map/app.bundle.js','/market-map/style.css'])assert.equal((await fetch(origin+p)).status,200,p)
 const html=read('public/market-map/index.html');assert.match(html,/<link rel="canonical" href="https:\/\/chats\.polyease\.app\/market-map\/">/);assert.match(html,/name="robots" content="index,follow/)
 assert.match(read('public/sitemap.xml'),/<loc>https:\/\/chats\.polyease\.app\/market-map\/<\/loc>/);assert.match(read('public/index.html'),/id="market-map-nav" href="\/market-map\/"/);assert.match(read('public/ia-navigation.mjs'),/link\('市场地图','\/market-map\/'\)/)
})
