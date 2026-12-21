import test from 'node:test'
import assert from 'node:assert/strict'
import {createExchangeSession} from '../public/exchange-session.mjs'
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m}}
const master='0x'+'a'.repeat(40)
const sdk=(log)=>({
  generatePrivateKey:()=>'0x'+'3'.repeat(64),privateKeyToAccount:k=>({address:'0x'+'c'.repeat(40),signTypedData:async p=>{log.push(['sign',p]);return 'signed'}}),
  createWalletClient:o=>({master:o.account}),custom:p=>p,HttpTransport:class{},
  ExchangeClient:class{constructor(c){this.c=c}async approveAgent(a){log.push(['approve',a,this.c.wallet]);return {status:'ok'}}}
})
const confirmed=async()=>true
test('agent approval requires exchange expiry confirmation, clears legacy storage and keeps no key there',async()=>{
 const log=[],st=store();let t=1000
 st.setItem('charts.exchange.agent.v1',JSON.stringify({key:'old'}))
 const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),storage:st,now:()=>t,verifyExpiry:confirmed})
 assert.equal(st.m.size,0)
 assert.equal(s.ready,false)
 await assert.rejects(()=>s.client(),/agent_not_approved/)
 await s.approveAgent({ttlMs:5000})
 assert.equal(log[0][0],'approve');assert.deepEqual(await log[0][2].getAddresses(),[master])
 assert.equal(s.ready,true)
 assert.equal(st.m.size,0)
 const client=await s.client()
 assert.equal('key' in client.c.wallet,false)
 assert.equal(await client.c.wallet.signTypedData({}), 'signed')
 t=7000;assert.equal(s.ready,false)
 await assert.rejects(()=>client.c.wallet.signTypedData({}),/agent_not_approved/)
 await s.approveAgent();const next=await s.client()
 s.forget();assert.equal(s.ready,false);assert.equal(st.m.size,0)
 await assert.rejects(()=>next.c.wallet.signTypedData({}),/agent_not_approved/)
})
test('a new page or different master cannot restore an agent from storage',async()=>{
 const st=store(),log=[]
 await createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),storage:st,verifyExpiry:confirmed}).approveAgent()
 assert.equal(st.m.size,0)
 for(const address of [master,'0x'+'d'.repeat(40)])assert.equal(createExchangeSession({provider:{},address,storage:st}).ready,false)
})
test('builder approval rejects malformed input',async()=>{
  const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk([]),storage:store()})
  await assert.rejects(()=>s.approveBuilder({builder:{b:'bad'},maxFeeRate:'0.1%'}),/invalid_builder/)
})
import {providerWallet} from '../public/exchange-session.mjs'
import {ExchangeClient,HttpTransport} from '@nktkas/hyperliquid'
import {privateKeyToAccount} from 'viem/accounts'
test('approveAgent is signed through eth_signTypedData_v4 with the Hyperliquid type name intact',async()=>{
  const key='0x'+'5'.repeat(64),acct=privateKeyToAccount(key),calls=[]
  const provider={request:async({method,params})=>{calls.push(method)
    if(method==='eth_chainId')return '0x89'
    if(method==='eth_signTypedData_v4'){assert.equal(params[0],acct.address.toLowerCase());const td=JSON.parse(params[1]);assert.ok(td.types['HyperliquidTransaction:ApproveAgent']);assert.equal(td.domain.chainId,137)
      assert.equal(td.primaryType,'HyperliquidTransaction:ApproveAgent');return '0x'+'1'.repeat(64)+'2'.repeat(64)+'1b'}
    throw Error('unexpected '+method)}}
  let sent
  const transport=new HttpTransport();transport.request=async(_,body)=>{sent=body;return {status:'ok',response:{type:'default'}}}
  const client=new ExchangeClient({transport,wallet:providerWallet(provider,acct.address.toLowerCase())})
  await client.approveAgent({agentAddress:'0x'+'c'.repeat(40),agentName:'charts'})
  assert.ok(calls.includes('eth_signTypedData_v4'))
  assert.equal(sent.action.type,'approveAgent');assert.equal(sent.action.signatureChainId,'0x89');assert.match(sent.signature.r,/^0x[0-9a-f]{64}$/)
})

import {EXTENDED_AGENT_TTL,DEFAULT_AGENT_TTL,CHATS_AGENT_NAME} from '../public/exchange-session.mjs'
test('both default and extended duration are signed and verified before an agent is usable',async()=>{
 const st=store(),log=[],now=()=>1760000000000
 const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),storage:st,now})
 for(const ttlMs of [DEFAULT_AGENT_TTL,EXTENDED_AGENT_TTL])await assert.rejects(()=>s.approveAgent({ttlMs}),/agent_expiry_unverified/)
 assert.equal(log.length,0)
 for(const ttlMs of [DEFAULT_AGENT_TTL,EXTENDED_AGENT_TTL]){
  await assert.rejects(()=>s.approveAgent({ttlMs,verify:async()=>false}),/agent_expiry_unverified/)
  assert.equal(s.ready,false)
  const result=await s.approveAgent({ttlMs,verify:async expected=>{
   assert.equal(s.ready,false);assert.equal(st.m.size,0);assert.equal(expected.expiresAt,now()+ttlMs)
   assert.equal(log.at(-1)[1].agentName,CHATS_AGENT_NAME+' valid_until '+expected.expiresAt)
   return true
  }})
  assert.equal(s.expiresAt,result.expiresAt);assert.equal(s.ready,true)
  assert.equal(s.agentAddress,result.agent)
  assert.equal(st.m.size,0)
 }
 createExchangeSession({provider:{},address:'0x'+'d'.repeat(40),storage:st,now}).forget()
 assert.equal(s.ready,true)
 s.forget();assert.equal(s.ready,false)
})
test('a replaced client and a pending approval cannot regain permission after forget',async()=>{
 const log=[],s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),verifyExpiry:confirmed})
 await s.approveAgent();const first=await s.client()
 await s.approveAgent();await assert.rejects(()=>first.c.wallet.signTypedData({}),/agent_not_approved/)
 await assert.rejects(()=>s.approveAgent({verify:async()=>{s.forget();return true}}),/agent_expiry_unverified/)
 assert.equal(s.ready,false)
})
test('memory-only signer remains compatible with the real exchange SDK',async()=>{
 const key='0x'+'3'.repeat(64),sent=[]
 const appSdk={ExchangeClient,HttpTransport:class extends HttpTransport{async request(_,body){sent.push(body);return {status:'ok',response:{type:'default'}}}},privateKeyToAccount,generatePrivateKey:()=>key}
 const acct=privateKeyToAccount('0x'+'5'.repeat(64)),provider={request:async({method})=>method==='eth_chainId'?'0x89':'0x'+'1'.repeat(64)+'2'.repeat(64)+'1b'}
 const s=createExchangeSession({provider,address:acct.address,loadSdk:async()=>appSdk,verifyExpiry:confirmed})
 await s.approveAgent();const client=await s.client()
 await client.cancel({cancels:[{a:0,o:1}]})
 assert.equal(sent.at(-1).action.type,'cancel')
 assert.match(sent.at(-1).signature.r,/^0x[0-9a-f]{64}$/)
 s.forget();await assert.rejects(()=>client.cancel({cancels:[{a:0,o:1}]}),e=>e.cause?.message==='agent_not_approved')
 assert.equal(sent.length,2)
})
test('re-authorization succeeds when the previous agent expires while the wallet prompt is open',async()=>{
 const log=[];let t=1000,release
 const base=sdk(log)
 const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>base,storage:store(),now:()=>t,verifyExpiry:confirmed})
 await s.approveAgent({ttlMs:5000});const old=await s.client()
 base.ExchangeClient=class{constructor(c){this.c=c}approveAgent(a){log.push(['approve',a]);return new Promise(r=>{release=()=>r({status:'ok'})})}}
 const pending=s.approveAgent({ttlMs:20000})
 while(!release)await new Promise(r=>setTimeout(r,1))
 t=7000;assert.equal(s.ready,false)
 await assert.rejects(()=>old.c.wallet.signTypedData({}),/agent_not_approved/)
 release();await pending
 assert.equal(s.ready,true)
 await assert.rejects(()=>old.c.wallet.signTypedData({}),/agent_not_approved/)
 assert.equal(await (await s.client()).c.wallet.signTypedData({}),'signed')
 s.forget();await assert.rejects(()=>old.c.wallet.signTypedData({}),/agent_not_approved/)
})
