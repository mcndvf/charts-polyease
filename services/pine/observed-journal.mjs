// Internal, single-writer, durable exact-event recovery candidate.
// No exchange backfill is inferred. An observed event is committed before
// its result is acknowledged; recovery replays the same ordered journal.
import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {openResinObservedRuntime} from './resin-runner.bundle.mjs'
const hash=value=>createHash('sha256').update(value).digest('hex')
const engine=hash(readFileSync(new URL('./resin-runner.bundle.mjs',import.meta.url)))
const maxEvents=50000,maxRecordBytes=4096
const digest=(prev,seq,event,result)=>hash(JSON.stringify([prev,seq,event,result]))
const root=(source,dataset,initialResult)=>hash(JSON.stringify([engine,source,dataset,initialResult]))
function openDB(path){
 const db=new DatabaseSync(path)
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=1000; CREATE TABLE IF NOT EXISTS session (id INTEGER PRIMARY KEY CHECK(id=1), engine TEXT NOT NULL, source TEXT NOT NULL, dataset TEXT NOT NULL, initial_result TEXT NOT NULL, seq INTEGER NOT NULL, head TEXT NOT NULL); CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, event TEXT NOT NULL, result TEXT NOT NULL, digest TEXT NOT NULL);')
 return db
}
function tx(db,fn){
 db.exec('BEGIN IMMEDIATE')
 try{const v=fn();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}
}
export async function openObservedJournal(path,initial){
 const db=openDB(path)
 let runtime,closed=false,seq=0,head
 const close=()=>{if(closed)return;closed=true;try{runtime?.close()}finally{db.close()}}
 try{
  // Never hold a write lock across untrusted guest execution.
  let meta=db.prepare('SELECT * FROM session WHERE id=1').get()
  if(!meta){
   if(!initial||typeof initial.source!=='string'||typeof initial.dataset!=='string')throw Error('Missing journal initialization')
   runtime=await openResinObservedRuntime(initial)
   const initialResult=JSON.stringify(runtime.initial)
   head=root(initial.source,initial.dataset,initialResult)
   tx(db,()=>{db.prepare('INSERT INTO session VALUES(1,?,?,?,?,?,?)').run(engine,initial.source,initial.dataset,initialResult,0,head)})
  }else{
   if(meta.engine!==engine)throw Error('Journal engine changed; exact recovery not certified')
   if(initial&&(initial.source!==meta.source||initial.dataset!==meta.dataset))throw Error('Journal identity mismatch')
   if(!Number.isSafeInteger(meta.seq)||meta.seq<0||meta.seq>maxEvents)throw Error('Invalid journal cursor')
   runtime=await openResinObservedRuntime({source:meta.source,dataset:meta.dataset})
   if(JSON.stringify(runtime.initial)!==meta.initial_result)throw Error('Journal initial replay diverged')
   head=root(meta.source,meta.dataset,meta.initial_result)
   const records=db.prepare('SELECT * FROM events ORDER BY seq').all()
   if(records.length!==meta.seq)throw Error('Journal missing or extra committed events')
   for(const r of records){
    if(r.seq!==seq+1||r.event.length>maxRecordBytes||r.digest!==digest(head,r.seq,r.event,r.result))throw Error('Journal event integrity mismatch')
    const actual=JSON.stringify(runtime.push(JSON.parse(r.event)))
    if(actual!==r.result)throw Error('Journal replay diverged')
    seq=r.seq;head=r.digest
   }
   if(head!==meta.head)throw Error('Journal checkpoint mismatch')
  }
  return {initial:runtime.initial,get checkpoint(){return {seq,head,engine}},get closed(){return closed},close,push(sequence,event){
   if(closed)throw Error('Journal closed')
   try{
    if(sequence!==seq+1||sequence>maxEvents)throw Error('Journal sequence gap or capacity limit')
    const encoded=JSON.stringify(event)
    if(typeof encoded!=='string'||Buffer.byteLength(encoded)>maxRecordBytes)throw Error('Journal event size')
    const result=runtime.push(JSON.parse(encoded)),serialized=JSON.stringify(result),next=digest(head,sequence,encoded,serialized)
    tx(db,()=>{
     const current=db.prepare('SELECT seq,head FROM session WHERE id=1').get()
     if(current.seq!==seq||current.head!==head)throw Error('Concurrent or stale journal writer')
     db.prepare('INSERT INTO events VALUES(?,?,?,?)').run(sequence,encoded,serialized,next)
     db.prepare('UPDATE session SET seq=?,head=? WHERE id=1').run(sequence,next)
    })
    seq=sequence;head=next
    return result
   }catch(e){close();throw e}
  }}
 }catch(e){close();throw e}
}
