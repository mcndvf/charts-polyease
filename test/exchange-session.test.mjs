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
  assert.equal(log[0][0],'approve');assert.deepEqual(await log[0][2].getAddresses(),[master])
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
test('extended agent duration is explicit and verified before storing the key',async()=>{
 const st=store(),log=[],now=()=>1760000000000
 const s=createExchangeSession({provider:{},address:master,loadSdk:async()=>sdk(log),storage:st,now})
 await assert.rejects(()=>s.approveAgent({ttlMs:EXTENDED_AGENT_TTL}),/agent_expiry_unverified/)
 assert.equal(log.length,0)
 await s.approveAgent()
 assert.equal(log[0][1].agentName,CHATS_AGENT_NAME)
 assert.equal(s.expiresAt,now()+DEFAULT_AGENT_TTL)
 await assert.rejects(()=>s.approveAgent({ttlMs:EXTENDED_AGENT_TTL,verify:async()=>false}),/agent_expiry_unverified/)
 assert.equal(s.ready,false)
 assert.equal(st.m.size,0)
 const result=await s.approveAgent({ttlMs:EXTENDED_AGENT_TTL,verify:async expected=>{
  assert.equal(st.m.size,0);assert.equal(expected.expiresAt,now()+EXTENDED_AGENT_TTL)
  assert.equal(log.at(-1)[1].agentName,CHATS_AGENT_NAME+' valid_until '+expected.expiresAt)
  return true
 }})
 assert.equal(s.expiresAt,result.expiresAt)
 assert.equal(s.ready,true)
 assert.equal(s.agentAddress,result.agent)
 createExchangeSession({provider:{},address:'0x'+'d'.repeat(40),storage:st,now}).forget()
 assert.equal(s.ready,true)
 s.forget();assert.equal(s.ready,false)
})
