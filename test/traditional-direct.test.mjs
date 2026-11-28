import test from 'node:test'
import assert from 'node:assert/strict'
import {createDirectMarket} from '../public/traditional/client.mjs'
const time='2026-11-27T15:00:00Z',now=()=>Date.parse('2026-11-28T00:00:00Z')
test('OANDA browser client preserves midpoint and quote tick count',async()=>{
 const seen=[]
 const c=createDirectMarket({provider:'oanda',environment:'practice',token:'fixture',now,fetcher:async(u,o)=>{
  assert.equal(u.origin,'https://api-fxpractice.oanda.com');assert.equal(o.method,'GET');assert.equal(o.headers.Authorization,'Bearer fixture');assert.equal(o.cache,'no-store');assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.ok(!u.href.includes('fixture'));seen.push(u)
  if(u.pathname.endsWith('/accounts'))return Response.json({accounts:[{id:'123-456'}]})
  if(u.pathname.endsWith('/instruments'))return Response.json({instruments:[{name:'XAU_USD',type:'METAL'},{name:'SPX500_USD',type:'CFD'}]})
  if(u.pathname.endsWith('/candles')){assert.equal(u.searchParams.get('price'),'M');return Response.json({instrument:'XAU_USD',granularity:'H1',candles:[{time,mid:{o:'100',h:'103',l:'98',c:'101'},volume:20,complete:true}]})}
  return Response.json({prices:[{instrument:'XAU_USD',time,bids:[{price:'100'}],asks:[{price:'102'}],status:'tradeable'}]})
 }})
 try{assert.deepEqual((await c.catalog()).map(x=>x.id),['OANDA:XAU_USD:MID']);assert.equal((await c.candles('XAU_USD','1h'))[0].volume,20);assert.equal((await c.quote('XAU_USD')).mid,101);await assert.rejects(c.candles('../bad','1h'),/invalid_symbol/);assert.equal(seen.length,4)}finally{c.close()}
 await assert.rejects(c.catalog(),/disconnected/)
})
test('Alpaca uses selected feed and raw trade bars',async()=>{
 const c=createDirectMarket({provider:'alpaca',environment:'practice',key:'fixture-key',secret:'fixture-secret',feed:'iex',now,fetcher:async(u,o)=>{
  assert.equal(o.method,'GET');assert.equal(o.headers['APCA-API-SECRET-KEY'],'fixture-secret')
  if(u.pathname.endsWith('/assets')){assert.equal(u.origin,'https://paper-api.alpaca.markets');return Response.json([{symbol:'SPY',class:'us_equity',status:'active',exchange:'ARCA'}])}
  assert.equal(u.origin,'https://data.alpaca.markets');assert.equal(u.searchParams.get('feed'),'iex')
  if(u.pathname.endsWith('/bars')){assert.equal(u.searchParams.get('adjustment'),'raw');return Response.json({symbol:'SPY',bars:[{t:time,o:100,h:103,l:98,c:101,v:200}]})}
  return Response.json({quotes:{SPY:{t:time,bp:0,ap:102}}})
 }})
 try{assert.equal((await c.catalog())[0].id,'ALPACA:IEX:SPY:TRADE:RAW');assert.equal((await c.candles('SPY','1h'))[0].volume,200);await assert.rejects(c.quote('SPY'),/invalid_data/)}finally{c.close()}
})
test('rate limiting and authorization errors fail closed',async()=>{
 let calls=0;const c=createDirectMarket({provider:'alpaca',environment:'practice',key:'fixture-key',secret:'fixture-secret',now,fetcher:async()=>{calls++;return new Response('limit',{status:429})}})
 try{await assert.rejects(c.catalog(),/rate_limited/);await assert.rejects(c.catalog(),/rate_limited/);assert.equal(calls,1)}finally{c.close()}
 const a=createDirectMarket({provider:'oanda',environment:'live',token:'fixture',fetcher:async()=>new Response('denied',{status:401})})
 try{await assert.rejects(a.catalog(),/^Error: provider_401$/)}finally{a.close()}
})
