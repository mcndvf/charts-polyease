// Revalidate a previously recorded real-feed witness on this candidate build.
// The raw event recording remains local, not part of the public distribution.
import assert from 'node:assert/strict'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {openObservedJournal} from '../../services/pine/observed-journal.mjs'
import {openResinObservedRuntime} from '../../services/pine/resin-runner.bundle.mjs'
const raw=await readFile(process.argv[2])
const {report,initial,events}=JSON.parse(raw)
assert.equal(report.status,'PASS')
assert.equal(report.consumerDisconnected,true)
assert.equal(report.exactState,true)
assert.ok(report.preMatches>0&&report.postMatches>0&&report.gap>0)
assert.equal(events.length,report.observations)
assert.equal(events.length-1,report.before+report.gap+report.after)
assert.deepEqual(JSON.parse(initial.dataset).updates,[events[0]])
assert.equal(events.slice(1).filter(e=>e.confirmed).length,report.confirmedCloses)
assert.ok(report.confirmedCloses>0)
const dir=await mkdtemp(join(tmpdir(),'pe-pine-replay-')),path=join(dir,'journal.sqlite')
let j,r
try{
 r=await openResinObservedRuntime(initial);j=await openObservedJournal(path,initial)
 assert.deepEqual(r.initial,j.initial)
 let seq=0,buffer=[]
 for(const event of events.slice(1)){
  seq++
  const expected=r.push(event)
  if(seq<=report.before){
   assert.deepEqual(j.push(seq,event),expected)
   if(seq===report.before){j.close();j=null}
  }else if(seq<=report.before+report.gap){
   buffer.push({seq,event,expected})
   if(seq===report.before+report.gap){
    j=await openObservedJournal(path)
    for(const b of buffer)assert.deepEqual(j.push(b.seq,b.event),b.expected)
   }
  }else assert.deepEqual(j.push(seq,event),expected)
 }
 const checkpoint=j.checkpoint
 assert.equal(checkpoint.seq,seq)
 assert.throws(()=>j.push(seq+2,events.at(-1)),/sequence gap/)
 j=await openObservedJournal(path);assert.deepEqual(j.checkpoint,checkpoint)
 console.log('LIVE_CAPTURE_REPLAY_PASS',JSON.stringify({source:report.source,recordedAt:report.recordedAt,observations:events.length,gap:report.gap,confirmedCloses:report.confirmedCloses,recordingSha256:createHash('sha256').update(raw).digest('hex'),originalEngine:report.checkpoint.engine,checkpoint,missingEventRejected:true}))
}finally{j?.close();r?.close();await rm(dir,{recursive:true,force:true})}
