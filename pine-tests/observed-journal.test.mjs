import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {execFileSync} from 'node:child_process'
import {openObservedJournal} from '../services/pine/observed-journal.mjs'
import {openResinObservedRuntime} from '../services/pine/resin-runner.bundle.mjs'
const t=1704067200000,M=60000
const row=(timestamp,close,volume)=>({timestamp,open:close,high:close,low:close,close,volume})
const first=row(t+M,11,1)
const update=(volume,observedAt,confirmed=false)=>({...first,volume,observedAt,confirmed})
const initial={source:'//@version=6\nindicator("Journal")\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a)\nplot(b)\nplot(ta.ema(close,2))',dataset:JSON.stringify({datasetId:'journal',source:'synthetic controlled updates',symbol:'BTC',timeframe:'1',rows:[row(t,10,1),first],updates:[update(1,t+M+1)]})}
test('durable journal recovers exact observed state after close and reopen, without fabricating gaps',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'pe-pine-journal-')),path=join(dir,'session.sqlite')
 let j,reference
 try{
  j=await openObservedJournal(path,initial);reference=await openResinObservedRuntime(initial)
  for(let i=1;i<=2100;i++){const u=update(i+1,t+M+i+1);assert.deepEqual(j.push(i,u),reference.push(u))}
  const checkpoint=j.checkpoint;j.close()
  j=await openObservedJournal(path);assert.deepEqual(j.checkpoint,checkpoint)
  const u=update(2101,t+2*M,true)
  assert.deepEqual(j.push(2101,u),reference.push(u))
  const next={...row(t+2*M,12,1),observedAt:t+2*M+1,confirmed:false}
  assert.deepEqual(j.push(2102,next),reference.push(next))
  assert.throws(()=>j.push(2104,{...next,volume:2,observedAt:t+2*M+2}),/sequence gap/)
  assert.equal(j.closed,true)
  j=await openObservedJournal(path);assert.equal(j.checkpoint.seq,2102)
  assert.throws(()=>j.push(2103,{...row(t+4*M,13,1),observedAt:t+4*M+1,confirmed:false}),/continuity/)
 }finally{j?.close();reference?.close();await rm(dir,{recursive:true,force:true})}
})
test('durable journal refuses changed event content, missing event and stale writer',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'pe-pine-journal-')),path=join(dir,'session.sqlite')
 let a,b
 try{
  a=await openObservedJournal(path,initial);b=await openObservedJournal(path)
  a.push(1,update(2,t+M+2))
  assert.throws(()=>b.push(1,update(3,t+M+3)),/stale journal writer/)
  a.push(2,update(3,t+M+3));a.close()
  const db=new DatabaseSync(path)
  db.prepare('UPDATE events SET event=? WHERE seq=1').run(JSON.stringify(update(4,t+M+2)))
  db.close()
  await assert.rejects(openObservedJournal(path),/integrity mismatch/)
  const db2=new DatabaseSync(path);db2.exec('DELETE FROM events WHERE seq=2');db2.close()
  await assert.rejects(openObservedJournal(path),/missing or extra/)
 }finally{a?.close();b?.close();await rm(dir,{recursive:true,force:true})}
})

test('journal survives an independent Node process exit with exact initial and committed result identity',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'pe-pine-process-')),path=join(dir,'session.sqlite')
 const url=new URL('../services/pine/observed-journal.mjs',import.meta.url).href
 const child=`import {openObservedJournal} from ${JSON.stringify(url)}; const d=JSON.parse(process.argv[1]);const j=await openObservedJournal(d.path,d.initial);const result=j.push(1,d.event);console.log(JSON.stringify({checkpoint:j.checkpoint,result}));process.exit(0)`
 let j
 try{
  const result=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',child,JSON.stringify({path,initial,event:update(2,t+M+2)})],{encoding:'utf8',timeout:15000}))
  j=await openObservedJournal(path);assert.deepEqual(j.checkpoint,result.checkpoint)
  assert.deepEqual(j.push(2,update(3,t+M+3)).trace.values,[2,4,10.5])
  j.close()
  const db=new DatabaseSync(path);db.exec("UPDATE session SET initial_result='[]'");db.close()
  await assert.rejects(openObservedJournal(path),/initial replay diverged/)
 }finally{j?.close();await rm(dir,{recursive:true,force:true})}
})
