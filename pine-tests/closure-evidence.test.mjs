import test from 'node:test'
import assert from 'node:assert/strict'
import {classifyOracle,compareInventory,evaluateClosure,productionNotificationCriterion} from '../tools/acceptance/pine-closure-evidence.mjs'
test('fixed inventory compares case identity and rejects per-case matching or comparison count regression',()=>{
 const a=[{name:'a',status:'matched_scalar',matched:3,compared:3},{name:'b',status:'mismatch',matched:2,compared:3}]
 const b=[{...a[0]},{...a[1],matched:1,compared:2}]
 assert.deepEqual(compareInventory(a,b,2).regressed,['b'])
 assert.throws(()=>compareInventory(a,[a[0],{...a[1],name:'c'}],2),/identity/)
 assert.throws(()=>compareInventory(a,[a[0],a[0]],2),/inventory/)
 assert.equal(classifyOracle({name:'ta_atr',status:'mismatch'}),'numeric_reference_semantics')
 assert.equal(classifyOracle({name:'request_earnings',status:'rejected'}),'market_context_or_missing_feed')
})
test('local regressions cannot bypass the frozen complete-closure gate',()=>{
 const contract={scope:[{id:'runtime'},{id:'notifications'}]},passed={status:'PASS',evidence:['verified'],remaining:[]}
 assert.equal(evaluateClosure(contract,{runtime:passed},true).closure,'PARTIAL_OR_BLOCKED')
 assert.equal(evaluateClosure(contract,{runtime:passed,notifications:{...passed,remaining:['missing delivery']}},true).closure,'PARTIAL_OR_BLOCKED')
 assert.equal(evaluateClosure(contract,{runtime:passed,notifications:passed},false).closure,'PARTIAL_OR_BLOCKED')
 assert.equal(evaluateClosure(contract,{runtime:passed,notifications:passed},true).closure,'PASS')
})

test('explicit user-authorized external parity waiver remains unverified and cannot waive other blockers',()=>{
 const passed={status:'PASS',evidence:['verified'],remaining:[]}
 const contract={scope:[{id:'notifications'},{id:'external-parity',blocking:false,authorization:'User explicitly waived independent TradingView comparison as a blocker'}]}
 const criteria={notifications:passed,'external-parity':{status:'NOT_VERIFIED',evidence:['No official independent outputs']}}
 const result=evaluateClosure(contract,criteria,true)
 assert.equal(result.closure,'PASS')
 assert.equal(result.items[1].status,'NOT_VERIFIED')
 assert.equal(result.items[1].blocking,false)
 assert.equal(evaluateClosure(contract,{'external-parity':criteria['external-parity']},true).closure,'PARTIAL_OR_BLOCKED')
 assert.equal(evaluateClosure(contract,criteria,false).closure,'PARTIAL_OR_BLOCKED')
 assert.throws(()=>evaluateClosure({scope:[{id:'notifications',blocking:false,authorization:'not waived'}]}, {},true),/Unapproved/)
})

test('historical one-shot notification closure requires matching real rule event and SENT receipt',async()=>{
 const {readFile}=await import('node:fs/promises')
 const receipt=JSON.parse(await readFile(new URL('../tools/acceptance/pine-production-notification-evidence.json',import.meta.url),'utf8'))
 assert.equal(productionNotificationCriterion(receipt).status,'PASS')
 for(const bad of [{status:'PENDING'},{queueId:'different'},{eventCount:2},{ruleEnabled:1},{confirmedClose:null},{evidenceSha256:'missing'}])assert.notEqual(productionNotificationCriterion({...receipt,...bad}).status,'PASS')
})
