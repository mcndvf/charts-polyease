// Opt-in, local-only archive of a wallet's fills so history older than the exchange's 10,000-fill window survives.
const FLAG='charts.fills.archive'
const DB='charts-fill-archive',STORE='fills'
export const archiveEnabled=(storage=globalThis.localStorage)=>{try{return storage.getItem(FLAG)==='1'}catch{return false}}
export function setArchiveEnabled(on,storage=globalThis.localStorage){try{on?storage.setItem(FLAG,'1'):storage.removeItem(FLAG)}catch{}}
const open=(idb)=>new Promise((resolve,reject)=>{
 const r=idb.open(DB,1)
 r.onupgradeneeded=()=>r.result.createObjectStore(STORE)
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})
const tx=(db,mode,fn)=>new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),out=fn(t.objectStore(STORE));t.oncomplete=()=>resolve(out?.result);t.onerror=()=>reject(t.error)})
export function createFillArchive({idb=globalThis.indexedDB,enabled=archiveEnabled}={}){
 return {
  async load(address){if(!enabled()||!idb)return [];try{const db=await open(idb);const v=await tx(db,'readonly',s=>s.get(address.toLowerCase()));db.close();return Array.isArray(v)?v:[]}catch{return []}},
  async save(address,fills){if(!enabled()||!idb)return;try{const db=await open(idb);await tx(db,'readwrite',s=>s.put(fills,address.toLowerCase()));db.close()}catch{}},
  async clear(){if(!idb)return;try{const db=await open(idb);await tx(db,'readwrite',s=>s.clear());db.close()}catch{}}
 }
}
