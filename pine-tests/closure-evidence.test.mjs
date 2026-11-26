import test from 'node:test'
import assert from 'node:assert/strict'
import {classifyOracle,compareInventory,evaluateClosure} from '../tools/acceptance/pine-closure-evidence.mjs'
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
