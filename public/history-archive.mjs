// Closed exchange candles only. Identity is exact exchange routing symbol + period.
import {intervals,normalizeHistory,market,binanceMarket} from './market.mjs'
export const MAX_HISTORY=20000, HISTORY_PAGE=5000
export const historyDepths=Object.freeze([500,1000,2000,5000,10000,20000])
export const historyKey=({coin,period})=>market(coin).id+'|'+period
export function historyRange(spec,now,depth){
 const ms=intervals[spec.period],anchor=spec.period==='1w'?345600000:0
 if(!ms||!historyDepths.includes(depth)||!Number.isSafeInteger(now))throw Error('Invalid history range')
 const end=Math.floor((now-anchor)/ms)*ms+anchor-1
 return {start:Math.max(anchor,end+1-depth*ms),end,ms}
}
export function validateHistoryRange(spec,start,end,now=Date.now()){
 const ms=intervals[spec?.period],anchor=spec?.period==='1w'?345600000:0
 if(!ms||typeof spec.coin!=='string'||!(/^[A-Za-z0-9_:@./-]{1,64}$/.test(spec.coin)||binanceMarket(spec.coin))||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||(start-anchor)%ms!==0||(end+1-anchor)%ms!==0||end<start||end>=now||end-start+1>MAX_HISTORY*ms)throw Error('Invalid closed history range')
 return ms
}
export function validateArchiveRows(raw,spec,start,end,now=Date.now()){
 const ms=validateHistoryRange(spec,start,end,now)
 const {rows,rejected,duplicates}=normalizeHistory(raw,spec)
 if(rejected||duplicates||rows.some(r=>r.timestamp<start||r.closeTime>end||(r.timestamp-start)%ms!==0||r.provisional)||raw.some(r=>r.confirmed===false))throw Error('Invalid history data')
 // Preserve raw exchange representation and exact market identity; never accept user uploads into server storage.
 return raw.map(r=>{const {s,i,t,T,o,h,l,c,v}=r;return {s,i,t,T,o,h,l,c,v}}).sort((a,b)=>Number(a.t)-Number(b.t))
}
export function missingHistoryRanges(rows,start,end,ms){
 const have=new Set(rows.map(r=>Number(r.t))),out=[]
 let a=null
 for(let t=start;t<=end;t+=ms){
  if(!have.has(t)){if(a===null)a=t}
  else if(a!==null){out.push({start:a,end:t-1});a=null}
 }
 if(a!==null)out.push({start:a,end})
 return out
}
// Store interface read/put is implemented independently in browser and server.
// One lock per series prevents duplicate concurrent requests. Work newest-first.
export function createHistoryArchive({store,fetchPage,now=Date.now,lock,canFetch=()=>true,maxPages=48}){
 const pending=new Map(),empty=new Map()
 async function run(spec,start,end){
  const ms=validateHistoryRange(spec,start,end,now()),key=historyKey(spec)
  let rows=validateArchiveRows(await store.read(key,start,end),spec,start,end,now())
  let upstream=0,cacheRows=rows.length
  const merged=new Map(rows.map(x=>[Number(x.t),x]))
  for(const gap of missingHistoryRanges(rows,start,end,ms).reverse()){
   for(let b=gap.end;b>=gap.start&&upstream<maxPages;){
    const a=Math.max(gap.start,b+1-HISTORY_PAGE*ms)
    const missingKey=JSON.stringify([key,a,b])
    if(canFetch(spec,a,b,now())&&!(empty.get(missingKey)>now())){
     const got=validateArchiveRows(await fetchPage(spec,a,b),spec,a,b,now())
     upstream++;if(got.length){await store.put(key,got);for(const x of got)merged.set(Number(x.t),x)}else{empty.set(missingKey,now()+300000);while(empty.size>1024)empty.delete(empty.keys().next().value)}
    }
    b=a-1
   }
  }
  rows=[...merged.values()].sort((a,b)=>Number(a.t)-Number(b.t))
  return {rows,cacheRows,upstream,missing:missingHistoryRanges(rows,start,end,ms)}
 }
 return {async get(spec,start,end){
  const key=historyKey(spec),job=()=>run(spec,start,end)
  if(lock)return lock(key,job)
  const prior=pending.get(key)??Promise.resolve(),next=prior.catch(()=>{}).then(job)
  pending.set(key,next);try{return await next}finally{if(pending.get(key)===next)pending.delete(key)}
 }}
}
// Hyperliquid REST only exposes the latest 5000 candles. Older gaps remain
// explicitly missing, until they have been captured or an authorized archive exists.
export function nativeHistoryAvailable(spec,start,end,now){
 if(binanceMarket(spec.coin))return true
 const ms=intervals[spec.period],anchor=spec.period==='1w'?345600000:0
 const current=Math.floor((now-anchor)/ms)*ms+anchor
 return end>=current-4999*ms
}
export function browserHistoryStore({indexedDB=globalThis.indexedDB,maxRows=250000}={}){
 let db
 const memory=new Map()
 function open(){if(!indexedDB)return Promise.resolve(null);if(!db)db=new Promise((resolve,reject)=>{
  const q=indexedDB.open('charts-closed-history-v1',1)
  q.onupgradeneeded=()=>{const s=q.result.createObjectStore('bars',{keyPath:['series','t']});s.createIndex('stored','stored')}
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 }).catch(()=>null);return db}
 const done=tx=>new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(tx.error)})
 return {
  async read(series,start,end){
   const d=await open(),fallback=()=>[...memory.values()].filter(x=>x.series===series&&x.t>=start&&x.t<=end).map(x=>x.raw);if(!d)return fallback()
   try{const disk=await new Promise((resolve,reject)=>{const q=d.transaction('bars').objectStore('bars').getAll(IDBKeyRange.bound([series,start],[series,end]));q.onsuccess=()=>resolve(q.result.map(x=>x.raw));q.onerror=()=>reject(q.error)});return [...new Map([...disk,...fallback()].map(r=>[Number(r.t),r])).values()]}catch{return fallback()}
  },
  async put(series,rows){
   const d=await open(),fallback=()=>{for(const raw of rows){const t=Number(raw.t),key=JSON.stringify([series,t]);memory.set(key,{series,t,raw})}while(memory.size>maxRows)memory.delete(memory.keys().next().value)};if(!d){fallback();return}
   try{const tx=d.transaction('bars','readwrite'),s=tx.objectStore('bars'),stored=Date.now()
   for(const raw of rows)s.put({series,t:Number(raw.t),stored,raw})
   const count=s.count();count.onsuccess=()=>{let excess=count.result-maxRows;if(excess<=0)return;const c=s.index('stored').openCursor();c.onsuccess=()=>{if(c.result&&excess-->0){c.result.delete();c.result.continue()}}}
   await done(tx)}catch{fallback()}
  }
 }
}
