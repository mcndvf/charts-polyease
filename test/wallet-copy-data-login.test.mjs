import test from 'node:test'
import assert from 'node:assert/strict'
import {copyEvidence,passesCopyFilter,resolutionCounts} from '../public/wallet-research/copy-metrics.mjs'
import {rankingValue,rankWallets} from '../public/wallet-research/experience.mjs'
import {loginReturn,loginURL,rememberLoginReturn,markGoogleLogin,googleLoginPending,clearLoginReturn} from '../public/login-entry.mjs'
const a='0x'+'ab'.repeat(20),b='0x'+'cd'.repeat(20)
const r={address:a},s={address:b}
const evidence={
 windows:{[a]:{'1':{status:'available','30s':-2,'5m':-1,valid_days:1},'7':{status:'insufficient',valid_days:3,failed_days:1},'30':{status:'no_new_positions',valid_days:30}},[b]:{'1':{status:'available','30s':4,'5m':3,valid_days:1},'7':{status:'available','30s':-5,'5m':1,valid_days:7}}},
 replication:{[a]:{evaluated:5,sampled:6,delays:{'30s':{sum_pct:4},'5m':{sum_pct:2}},resolution_counts:{'1m':2,'5m':1,'15m':1,'5m/1m':1}},[b]:{evaluated:4,delays:{'30s':{sum_pct:100},'5m':{sum_pct:100}}}},
 replicationLoaded:true,windowsLoaded:true,replicationPending:new Set([a])
}
test('same-window and historical replay never substitute their periods or returns',()=>{
 assert.equal(rankingValue(r,{},'day','delay30',evidence),-2)
 assert.equal(rankingValue(r,{},'week','delay30',evidence),null)
 assert.equal(rankingValue(r,{},'allTime','delay30',evidence),null)
 for(const p of ['day','week','month','allTime'])assert.equal(rankingValue(r,{},p,'rep30',evidence),4)
 assert.equal(rankingValue(s,{},'day','rep30',evidence),null)
 assert.equal(passesCopyFilter(a,'day','window','30',evidence),false)
 assert.equal(passesCopyFilter(a,'day','replication','both',evidence),true)
 assert.equal(passesCopyFilter(b,'week','window','30',evidence),false)
 assert.deepEqual(rankWallets([r,s],{},'day','delay30','desc',evidence),[s,r])
 assert.deepEqual(rankWallets([r,s],{},'day','rep30','desc',evidence),[r,s])
})
test('coverage, pending and resolution labels use existing evidence rather than invented returns',()=>{
 assert.equal(copyEvidence(a,'week','delay30',evidence).status,'insufficient')
 assert.equal(copyEvidence(a,'month','delay30',evidence).status,'no_new_positions')
 assert.equal(copyEvidence(a,'allTime','delay30',evidence).status,'unsupported')
 assert.equal(copyEvidence(a,'day','rep30',evidence).pending,true)
 assert.deepEqual(resolutionCounts(evidence.replication[a]),{one:2,five:1,fifteen:1,mixed:1,unknown:0})
 assert.equal(resolutionCounts({evaluated:5,resolution_counts:{'1m':3}}),null)
})
test('unified chooser retains local intent only through the explicit login flow',()=>{
 const map=new Map(),storage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k)}
 const dest='/wallet-research/'+a+'/?view=history#wr-cycles'
 const url=loginURL(dest),hash=url.slice('/account/'.length)
 assert.equal(rememberLoginReturn(hash,storage,1000),dest)
 markGoogleLogin(storage,1001)
 assert.equal(googleLoginPending(storage,1002),true)
 assert.equal(rememberLoginReturn('',storage,1002),dest)
 clearLoginReturn(storage)
 assert.equal(rememberLoginReturn('',storage,1003),null)
 assert.equal(rememberLoginReturn(hash,storage,2000),dest)
 assert.equal(rememberLoginReturn('',storage,2001),null)
 for(const bad of ['//outside.example/','https://outside.example/','/account/api/session','/account/','/\\outside.example/'])assert.equal(loginReturn(bad),null)
})
