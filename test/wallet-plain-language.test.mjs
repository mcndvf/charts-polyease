import test from 'node:test'
import assert from 'node:assert/strict'
import {entryExplanation,snapshotAge,evidenceLimits,marketSummary} from '../public/wallet-research/plain-language.mjs'
test('price comparison uses correct long and short signs, and missing is not zero',()=>{
 for(const [v,side,expected] of [[5,'long',/lower by|低/],[-5,'long',/higher by|高/],[5,'short',/higher by|高/],[-5,'short',/lower by|低/]])assert.match(entryExplanation(v,side),expected)
 assert.match(entryExplanation(null,'long'),/unavailable|缺少/)
 assert.match(entryExplanation(0,'short'),/same|相同/)
})
test('snapshot age distinguishes stale and missing',()=>{
 assert.match(snapshotAge(1,31*60000+1),/Older|较旧/)
 assert.match(snapshotAge(null),/unknown|未知/)
 assert.doesNotMatch(snapshotAge(1,29*60000+1),/Older|较旧/)
})
test('market summary distinguishes actual position count and notional, not trading advice',()=>{
 const m={counts:{long:5,short:3},qualified:{long:0,short:1},notionals:{long:100,short:200}}
 const summary=marketSummary(m,String)
 assert.match(summary,/More long|持多仓/);assert.match(summary,/Larger short|空头持仓金额更大/);assert.match(summary,/200 vs 100/)
 assert.match(marketSummary({counts:{},qualified:{},notionals:{long:0,short:0}},String),/No positions|暂无持仓/)
})
test('explanations cover stale or insufficient research evidence without changing the candidate rule',()=>{
 const now=1e9,m={qualified:{long:2},direction:'long',wallets:[{address:'a',side:'long',at:now-31*60000,history:{qualified:true}}],flow:[{}, {}, {coverage:0,end:now-16*60000,intersection:{long:[]}}]}
 const reasons=evidenceLimits(m,now);assert.equal(reasons.length,3)
 assert.equal(evidenceLimits({...m,qualified:{long:1}},now).length,3)
})
