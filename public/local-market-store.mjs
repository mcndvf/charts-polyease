import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {parseMarketFile} from './markets/engine.mjs'
const memory=new Map()
function open(){return new Promise((resolve,reject)=>{
 const r=indexedDB.open('charts-local-market-v1',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('snapshots',{keyPath:'id'})
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})}
async function transaction(mode,fn){
 const db=await open()
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots'),req=fn(store)
  tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)
 })}finally{db.close()}
}
export async function storeLocalMarket(raw){
 const snapshot=await parseMarketFile(raw)
 const all=await transaction('readonly',s=>s.getAll())
 if(!all.some(x=>x.id===snapshot.id)&&(all.length>=16||all.reduce((n,x)=>n+new TextEncoder().encode(x.raw).length,0)+new TextEncoder().encode(raw).length>32*1024*1024))throw Error(uiText('本地行情存储已达16份或32 MiB；没有删除任何旧文件'))
 await transaction('readwrite',s=>s.put({id:snapshot.id,raw}));memory.set(snapshot.id,snapshot);return snapshot
}
export async function loadLocalMarkets(){
 const all=await transaction('readonly',s=>s.getAll())
 for(const x of all){try{const v=await parseMarketFile(x.raw);if(v.id===x.id)memory.set(v.id,v)}catch{}}
 return [...memory.values()]
}
export const getLocalMarket=id=>memory.get(id)
export const localMarkets=()=>[...memory.values()]
export async function deleteLocalMarket(id){await transaction('readwrite',s=>s.delete(id));memory.delete(id)}
