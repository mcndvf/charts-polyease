import test from 'node:test'
import assert from 'node:assert/strict'
import {privateKeyToAccount,generatePrivateKey} from 'viem/accounts'
import {signL1Action} from '@nktkas/hyperliquid/signing'
import {referralState,bindReferral,REFERRAL_CODE,REFERRAL_URL} from '../public/hl-referral.mjs'
const signer=privateKeyToAccount(generatePrivateKey()),address=signer.address,referrer=privateKeyToAccount(generatePrivateKey()).address
const reply=data=>({ok:true,json:async()=>data})
const unbound={referredBy:null,cumVlm:'0.0'},bound={...unbound,referredBy:{code:'CHATS',referrer}}
function fixture({initial=unbound,role='user',after=bound,response={status:'ok'},cancel=false,switchAfter=false,wrongSigner=false}={}){
 const calls=[],methods=[];let submitted=false,current=address
 const provider={request:async({method,params})=>{methods.push(method);if(method==='eth_accounts')return [current];assert.equal(method,'eth_signTypedData_v4');assert.equal(params[0],address);if(cancel)throw Object.assign(Error('cancel'),{code:4001});const data=JSON.parse(params[1]);const signature=await (wrongSigner?privateKeyToAccount(generatePrivateKey()):signer).signTypedData(data);if(switchAfter)current=referrer;return signature}}
 const fetcher=async(url,options)=>{const payload=JSON.parse(options.body);calls.push({url,payload});if(url.endsWith('/exchange')){submitted=true;return reply(response)}if(payload.type==='referral')return reply(submitted?after:initial);if(payload.type==='userRole')return reply({role});throw Error('unexpected request')}
 return {provider,fetcher,calls,methods}
}
test('fixed official referral code and URL; eligibility branches fail closed',async()=>{
 assert.equal(REFERRAL_CODE,'CHATS');assert.equal(REFERRAL_URL,'https://app.hyperliquid.xyz/join/CHATS')
 for(const [settings,expected] of [[{},'eligible'],[{initial:bound},'bound'],[{initial:{...unbound,referredBy:{code:'OTHER',referrer}}},'existing'],[{initial:{...unbound,cumVlm:'10000'}},'uncertain'],[{role:'missing'},'inactive'],[{role:'agent'},'ineligible'],[{initial:[]},'unknown']]){
  const f=fixture(settings);assert.equal(await referralState(address,f.fetcher),expected);assert.deepEqual(f.methods,[])
 }
})
test('explicit binding signs the exact official SDK L1 action and verifies attribution',async()=>{
 const f=fixture(),nonce=1795700000123
 assert.equal(await bindReferral({...f,address,now:()=>nonce}),'bound')
 const submitted=f.calls.find(x=>x.url.endsWith('/exchange')).payload
 assert.deepEqual(submitted,{action:{type:'setReferrer',code:'CHATS'},nonce,signature:await signL1Action({wallet:signer,action:{type:'setReferrer',code:'CHATS'},nonce})})
 assert.equal(f.calls.at(-1).payload.type,'referral')
})
test('existing, ineligible, rejected signature or wallet switch never submits',async()=>{
 for(const [settings,expected] of [[{initial:bound},'bound'],[{initial:{...unbound,referredBy:{code:'OTHER',referrer}}},'existing'],[{initial:{...unbound,cumVlm:'10000'}},'uncertain']]){const f=fixture(settings);assert.equal(await bindReferral({...f,address}),expected);assert.ok(!f.calls.some(x=>x.url.endsWith('/exchange')));assert.ok(!f.methods.includes('eth_signTypedData_v4'))}
 for(const settings of [{cancel:true},{switchAfter:true},{wrongSigner:true}]){const f=fixture(settings);await assert.rejects(bindReferral({...f,address}));assert.ok(!f.calls.some(x=>x.url.endsWith('/exchange')))}
})
test('ok response without actual attribution is not success; API error is not success',async()=>{
 let f=fixture({after:unbound});assert.equal(await bindReferral({...f,address}),'unconfirmed')
 f=fixture({response:{status:'err'}});await assert.rejects(bindReferral({...f,address}),/referral_rejected/)
})

test('referral read preserves actual retry metadata without making a second request',async()=>{
 let calls=0;await assert.rejects(referralState(address,async()=>{calls++;return new Response('',{status:429,headers:{'Retry-After':'65','X-Charts-Rate-Limit':'local'}})}),e=>e.status===429&&e.retryAfter==='65'&&e.rateLimitSource==='local');assert.equal(calls,1)
})
