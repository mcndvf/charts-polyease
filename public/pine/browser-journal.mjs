// Local-only journal. Commit the exact batch and a digest of its response
// before acknowledging the recorder. Recover only after transport loss,
// never retry a guest rejection or fabricate missing market events.
import {createResinStreamClient} from './client.mjs'
const DB='charts-pine-observed-v1',MAX_EVENTS=50000,MAX_BYTES=32*1024*1024
const encode=x=>JSON.stringify(x)
async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(encode(x)))),v=>v.toString(16).padStart(2,'0')).join('')}
const bytes=x=>new TextEncoder().encode(encode(x)).length
function openDB(){return new Promise((resolve,reject)=>{
 const r=indexedDB.open(DB,1)
 r.onupgradeneeded=()=>{r.result.createObjectStore('sessions',{keyPath:'id'});r.result.createObjectStore('batches',{keyPath:['id','seq']})}
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})}
async function tx(mode,fn){
 const db=await openDB()
 try{return await new Promise((resolve,reject)=>{
  const t=db.transaction(['sessions','batches'],mode),s=t.objectStore('sessions'),b=t.objectStore('batches')
  let value,reason
  const abort=e=>{reason=e;try{t.abort()}catch{}}
  t.oncomplete=()=>resolve(value);t.onerror=()=>reject(reason??t.error);t.onabort=()=>reject(reason??t.error??Error('Pine journal transaction aborted'))
  try{fn(s,b,v=>{value=v},abort)}catch(e){abort(e)}
 })}finally{db.close()}
}
const read=(s,b,resolve)=>{const a=s.getAll(),r=b.getAll();let x,y;const finish=()=>{if(x&&y)resolve({sessions:x,batches:y})};a.onsuccess=()=>{x=a.result;finish()};r.onsuccess=()=>{y=r.result;finish()}}
async function initialRecord(id,input,response){
 const result=await digest(response),head=await digest([input,result])
 return {id,input,result,head,seq:0,count:0,size:bytes(input)+512}
}
async function begin(meta){
 await tx('readwrite',(s,b,done,abort)=>{
  const req=s.getAll()
  req.onsuccess=()=>{const all=req.result;if(all.length>=16||all.reduce((sum,r)=>sum+r.size,0)+meta.size>MAX_BYTES)return abort(Error('Local Pine journal storage limit'));s.add(meta);done(true)}
 })
}
async function append(meta,updates,response){
 const result=await digest(response),seq=meta.seq+1,count=meta.count+updates.length
 const batch={id:meta.id,seq,updates,result,head:await digest([meta.head,seq,updates,result])}
 const size=meta.size+bytes(batch)
 if(count>MAX_EVENTS||size>MAX_BYTES)throw Error('Local Pine journal event limit')
 const next={...meta,seq,count,size,head:batch.head}
 await tx('readwrite',(s,b,done,abort)=>{
  const req=s.getAll()
  req.onsuccess=()=>{
   const all=req.result,current=all.find(r=>r.id===meta.id)
   if(!current||current.seq!==meta.seq||current.head!==meta.head)return abort(Error('Stale Pine journal writer'))
   if(all.reduce((sum,r)=>sum+r.size,0)-current.size+size>MAX_BYTES)return abort(Error('Local Pine journal storage limit'))
   b.add(batch);s.put(next);done(true)
  }
 })
 return next
}
export async function recoverBrowserJournal(id,createClient=createResinStreamClient){
 const all=await tx('readonly',read),meta=all.sessions.find(x=>x.id===id)
 if(!meta)throw Error('Missing Pine journal')
 const batches=all.batches.filter(x=>x.id===id).sort((a,b)=>a.seq-b.seq)
 if(batches.length!==meta.seq||meta.count>MAX_EVENTS)throw Error('Incomplete Pine journal')
 const client=createClient()
 try{
  const initial=await client.start(meta.input)
  if(await digest(initial)!==meta.result)throw Error('Pine journal initial result changed')
  let head=await digest([meta.input,meta.result]),count=0,last=initial
  for(const [i,b] of batches.entries()){
   if(b.seq!==i+1||b.head!==await digest([head,b.seq,b.updates,b.result]))throw Error('Pine journal integrity mismatch')
   last=await client.push(b.updates)
   if(await digest(last)!==b.result)throw Error('Pine journal replay diverged')
   head=b.head;count+=b.updates.length
  }
  if(head!==meta.head||count!==meta.count)throw Error('Pine journal checkpoint mismatch')
  return {client,meta,last}
 }catch(e){client.close();throw e}
}
export function createDurableResinStreamClient(createClient=createResinStreamClient){
 let client=createClient(),meta=null,closed=false,recoveries=0
 return {
  get closed(){return closed},get journalId(){return meta?.id},get recoveries(){return recoveries},
  close(reason){closed=true;client.close(reason)},
  async start(input){
   const response=await client.start(input)
   meta=await initialRecord(crypto.randomUUID(),input,response)
   try{await begin(meta)}catch(e){client.close();closed=true;throw e}
   return response
  },
  async push(updates){
   if(closed||!meta)throw Error('Durable Pine stream unavailable')
   let response
   try{response=await client.push(updates)}catch(e){
    // Transport failure only. A timeout, semantic error or explicit stop
    // must stay terminal; repeatedly executing a bad script is not recovery.
    if(closed||e.code!=='PINE_TRANSPORT_LOST')throw e
    client.close()
    const r=await recoverBrowserJournal(meta.id,createClient)
    if(closed){r.client.close();throw Error('Durable Pine stream stopped')}
    if(r.meta.head!==meta.head){r.client.close();throw Error('Pine journal changed')}
    client=r.client;recoveries++
    response=await client.push(updates)
   }
   if(closed)throw Error('Durable Pine stream stopped')
   try{meta=await append(meta,updates,response)}catch(e){client.close();closed=true;throw e}
   return response
  }
 }
}
