import test from 'node:test'
import assert from 'node:assert/strict'
import {profileFillEvidence,withProfileFillEvidence} from '../public/wallet-research/fill-evidence.mjs'
import {readFileSync} from 'node:fs'
const address='0x5db22b067c3ec6a8435ec37555abeab44cd58a21'
const data=JSON.parse(readFileSync(new URL('../public/wallet-research/profiles.json',import.meta.url),'utf8'))
test('research marker uses only the exact published wallet/coin/time and original values',()=>{
 const r=data.wallets[address].fills.data.recent.find(x=>x.coin==='PYTH')
 const e=profileFillEvidence(data,address,r.coin,r.time)
 assert.ok(e.length);assert.equal(e[0].price,r.price);assert.equal(e[0].size,r.size);assert.equal(e[0].account,address);assert.equal(e[0].time,r.time)
 assert.deepEqual(profileFillEvidence(data,address,'BTC',r.time),[])
 assert.deepEqual(profileFillEvidence({...data,source:'other'},address,r.coin,r.time),[])
})
test('live wallet fills supersede the same published observation without double counting',()=>{
 const r=data.wallets[address].fills.data.recent[0],e=profileFillEvidence(data,address,r.coin,r.time)
 const live=e.map((x,i)=>({...x,key:'real:'+i}))
 assert.deepEqual(withProfileFillEvidence(live,e),live)
 assert.deepEqual(withProfileFillEvidence([],e),e)
 assert.equal(withProfileFillEvidence([live[0]],e).length,e.length)
})
