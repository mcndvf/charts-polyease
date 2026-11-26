import test from 'node:test'
import assert from 'node:assert/strict'
import {createExchangeSession} from '../public/exchange-session.mjs'
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m}}
const master='0x'+'a'.repeat(40)
const sdk=(log)=>({
  generatePrivateKey:()=>'0x'+'3'.repeat(64),privateKeyToAccount:k=>({address:'0x'+'c'.repeat(40),key:k}),
  createWalletClient:o=>({master:o.account}),custom:p=>p,HttpTransport:class{},
  ExchangeClient:class{constructor(c){this.c=c}async approveAgent(a){log.push(['approve',a,this.c.wallet]);return {status:'ok'}}}
})
test('agent approval stores a bound, expiring key and never exposes the master key',async()=>{
  const log=[],st=store();let t=1000
  const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),storage:st,now:()=>t})
  assert.equal(s.ready,false)
  await assert.rejects(()=>s.client(),/agent_not_approved/)
  await s.approveAgent({ttlMs:5000})
  assert.equal(log[0][0],'approve');assert.equal(log[0][2].master,master)
  assert.equal(s.ready,true)
  assert.equal((await s.client()).c.wallet.key,'0x'+'3'.repeat(64))
  t=7000;assert.equal(s.ready,false)
  await s.approveAgent();s.forget();assert.equal(s.ready,false);assert.equal(st.m.size,0)
})
test('stored key is ignored for a different master address',async()=>{
  const st=store(),log=[]
  await createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),storage:st}).approveAgent()
  assert.equal(createExchangeSession({provider:{},address:'0x'+'d'.repeat(40),storage:st}).ready,false)
})
test('builder approval rejects malformed input',async()=>{
  const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk([]),storage:store()})
  await assert.rejects(()=>s.approveBuilder({builder:{b:'bad'},maxFeeRate:'0.1%'}),/invalid_builder/)
})
