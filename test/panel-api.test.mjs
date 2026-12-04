import test from 'node:test'
import assert from 'node:assert/strict'
import {createPanelApi} from '../public/v3/panel-api.mjs'
import {createRelatedMarketLookup} from '../public/pm-related.mjs'
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
const tick=()=>new Promise(r=>setImmediate(r))
const response=(data,ok=true)=>({ok,status:ok?200:503,json:async()=>data})
test('panel concurrent GETs coalesce per session and route, without retaining completed data',async()=>{
 let binding='one';const jobs=[]
 const api=createPanelApi({readSession:async()=>binding,fetcher:async(url,opts)=>{const d=deferred();jobs.push({url,opts,...d});return d.promise}})
 const a=api('v3-lists'),b=api('v3-lists'),c=api('v3-rules');await tick()
 assert.equal(jobs.length,2)
 binding='two';const d=api('v3-lists');await tick();assert.equal(jobs.length,3)
 jobs[0].resolve(response({lists:[1]}));jobs[1].resolve(response({rules:[]}));jobs[2].resolve(response({lists:[2]}))
 const [x,y,z,w]=await Promise.all([a,b,c,d]);assert.deepEqual(x,y);assert.notEqual(x,y);assert.deepEqual(z,{rules:[]});assert.deepEqual(w,{lists:[2]})
 const e=api('v3-lists');await tick();assert.equal(jobs.length,4);jobs[3].resolve(response({lists:[3]}));assert.deepEqual(await e,{lists:[3]})
})
test('panel mutations are independent and subsequent reads cannot join pre-write work; failures retry',async()=>{
 const jobs=[];const api=createPanelApi({readSession:async()=>'same',fetcher:async(url,opts)=>{const d=deferred();jobs.push({url,opts,...d});return d.promise}})
 const old=api('v3-lists');await tick()
 const write=api('v3-lists',{name:'new'});await tick()
 const another=api('v3-lists',{name:'new'});await tick()
 assert.equal(jobs.length,3);assert.equal(jobs[1].opts.method,'POST');assert.equal(jobs[2].opts.method,'POST')
 jobs[1].resolve(response({saved:true}));jobs[2].resolve(response({saved:true}));await Promise.all([write,another])
 const fresh=api('v3-lists'),joined=api('v3-lists');await tick();assert.equal(jobs.length,4)
 jobs[3].resolve(response({error:'unavailable'},false));const fail=await Promise.allSettled([fresh,joined]);assert.ok(fail.every(x=>x.reason.message==='unavailable'))
 jobs[0].resolve(response({lists:[]}));await old
 const retry=api('v3-lists');await tick();assert.equal(jobs.length,5);jobs[4].resolve(response({lists:[1]}));assert.deepEqual(await retry,{lists:[1]})
})
test('related market fast switching shares pending work, preserves cache expiry and retries errors',async()=>{
 let now=100,calls=0;const jobs=[]
 const lookup=createRelatedMarketLookup(async(url)=>{calls++;const d=deferred();jobs.push({url,...d});return d.promise},()=>now)
 const a=lookup('BTC'),b=lookup('ETH'),c=lookup('BTC');await tick();assert.equal(calls,2)
 jobs[0].resolve(response({market:{slug:'btc'}}));jobs[1].resolve(response({market:null}))
 assert.deepEqual(await a,await c);assert.equal(await b,null)
 assert.deepEqual(await lookup('BTC'),{slug:'btc'});assert.equal(calls,2)
 now+=300000;const fresh=lookup('BTC');await tick();assert.equal(calls,3);jobs[2].resolve(response(null,false));assert.equal(await fresh,null);assert.equal(await lookup('BTC'),null);assert.equal(calls,3)
})

test('prediction-market card stays off a first visit and respects a two-week dismissal',async()=>{
 const {relatedMarketEligible,dismissRelatedMarket}=await import('../public/pm-related.mjs')
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
 const day=Date.parse('2026-12-04T10:00:00Z')
 assert.equal(relatedMarketEligible(storage,day),false)
 assert.equal(relatedMarketEligible(storage,day+3600000),false)
 assert.equal(relatedMarketEligible(storage,day+86400000),true)
 dismissRelatedMarket(storage,day+86400000)
 assert.equal(relatedMarketEligible(storage,day+2*86400000),false)
 assert.equal(relatedMarketEligible(storage,day+16*86400000),true)
})
