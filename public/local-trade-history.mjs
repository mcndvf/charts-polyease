import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {loadArchive} from './archive/engine.mjs'
import {canonicalTrades,tradeSnapshot,verifySnapshotEvidence} from './supercharts-trades.mjs'
import {validChartSpec} from './chart-types.mjs'
import {isObserved,verifyObservedSelection} from './observed-view.mjs'
const MAX_SEGMENTS=256,MAX_BYTES=64*1024*1024
const encoder=new TextEncoder()
export async function verifiedTradeSegment(raw,coin){
 const parsed=typeof raw==='string'?JSON.parse(raw):raw
 let snapshot
 if(parsed.payload_json){
  const a=await loadArchive(parsed)
  if(a.payload.coin!==coin)throw Error(uiText('归档市场不匹配'))
  snapshot=await tradeSnapshot(a.payload.records.filter(r=>r.kind==='trade').map(r=>({...r.data,receivedAt:r.received})),{source:'validated local observed archive',archiveHash:a.hash,segmentId:a.hash,start:a.payload.start_ms,end:a.payload.end_ms,disconnect:a.payload.end_reason!=='duration'})
 }else{
  snapshot=await tradeSnapshot(parsed.trades,parsed.coverage,parsed.profileVersion)
  if(parsed.schema!==snapshot.schema||parsed.sha256!==snapshot.sha256)throw Error(uiText('快照哈希不匹配'))
  if(await verifySnapshotEvidence(parsed,snapshot)){
   if(!validChartSpec(parsed.spec)||!isObserved(parsed.spec))throw Error(uiText('快照图表配置无效'))
   verifyObservedSelection(snapshot.trades,parsed.spec,parsed.interval,parsed.selected)
  }
 }
 if(!snapshot.trades.length||snapshot.trades.length>25000||snapshot.trades.some(t=>t.coin!==coin))throw Error(uiText('归档没有有效成交或市场/数量不匹配'))
 const start=snapshot.coverage.start??snapshot.trades[0].time,end=snapshot.coverage.end??snapshot.trades.at(-1).time
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<start)throw Error(uiText('归档覆盖范围无效'))
 return {id:snapshot.sha256,coin,start,end,count:snapshot.trades.length,snapshot}
}
export const isAggregateTradeCoverage=coverage=>coverage?.aggregate===true||/aggTrade/i.test(coverage?.source??'')
export function combineObservedProfiles(segments){
 if(!segments.length)throw Error(uiText('请选择历史观察段'))
 const items=[...new Map(segments.map(s=>[s.id,s])).values()].sort((a,b)=>a.start-b.start)
 if(items.some(x=>x.coin!==items[0].coin))throw Error(uiText('不同市场不可合并轮廓'))
 const kinds=new Set(items.map(s=>isAggregateTradeCoverage(s.snapshot.coverage)))
 if(kinds.size>1)throw Error('Cannot combine aggregate and raw trade ID namespaces')
 const input=items.flatMap(s=>s.snapshot.trades),trades=canonicalTrades(input)
 if(trades.length>25000)throw Error(uiText('选定观察段超过25000笔；请选择较短区间'))
 let gapMs=0,overlaps=0,end=items[0].end
 for(const s of items.slice(1)){if(s.start>end)gapMs+=s.start-end;else if(s.start<end)overlaps++;end=Math.max(end,s.end)}
 return {trades,coverage:{source:kinds.has(true)?'verified local aggTrade segments, observed only':'verified local segments, observed only',...(kinds.has(true)?{aggregate:true}:{}),segmentId:'profile:'+items.map(s=>s.id).join(':').slice(0,300),start:items[0].start,end,segmentCount:items.length,gapMs,overlaps,duplicateCount:input.length-trades.length,archiveHashes:items.map(s=>s.id),disconnect:true}}
}
function open(){return new Promise((resolve,reject)=>{
 const r=indexedDB.open('charts-local-trades-v1',1)
 r.onupgradeneeded=()=>{r.result.createObjectStore('segments',{keyPath:'id'});r.result.createObjectStore('metadata',{keyPath:'id'})}
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})}
async function transact(names,mode,fn){
 const db=await open()
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(names,mode)
  let result
  try{result=fn(tx)}catch(e){tx.abort();reject(e);return}
  tx.oncomplete=()=>resolve(typeof result==='function'?result():result?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??Error('Archive transaction aborted'))
 })}finally{db.close()}
}
export async function listTradeHistory(coin){
 const rows=await transact(['metadata'],'readonly',tx=>tx.objectStore('metadata').getAll())
 return rows.filter(r=>r.coin===coin).sort((a,b)=>b.start-a.start)
}
export async function readTradeHistory(id){
 const item=await transact(['segments'],'readonly',tx=>tx.objectStore('segments').get(id))
 if(!item)throw Error(uiText('本地归档不存在'))
 // Rehash immutable raw trades on every restore.
 const checked=await tradeSnapshot(item.snapshot.trades,item.snapshot.coverage,item.snapshot.profileVersion)
 if(checked.sha256!==id)throw Error(uiText('本地归档完整性校验失败'))
 return item
}
export async function storeTradeHistory(items){
 if(!items.length)return 0
 const unique=[...new Map(items.map(x=>[x.id,x])).values()]
 const metadata=await transact(['metadata'],'readonly',tx=>tx.objectStore('metadata').getAll())
 const known=new Set(metadata.map(x=>x.id)),added=unique.filter(x=>!known.has(x.id))
 const metas=added.map(({snapshot,...x})=>({...x,bytes:encoder.encode(JSON.stringify(snapshot)).length}))
 if(metadata.length+added.length>MAX_SEGMENTS||metadata.reduce((n,x)=>n+x.bytes,0)+metas.reduce((n,x)=>n+x.bytes,0)>MAX_BYTES)throw Error(uiText('本地历史容量64 MiB/256段已达上限；未删除旧归档'))
 await transact(['segments','metadata'],'readwrite',tx=>{
  for(let i=0;i<added.length;i++){tx.objectStore('segments').add(added[i]);tx.objectStore('metadata').add(metas[i])}
 })
 return added.length
}
