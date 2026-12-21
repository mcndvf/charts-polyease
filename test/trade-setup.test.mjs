import test from 'node:test'
import assert from 'node:assert/strict'
import {verifiedAgentExpiry,tradeAgentVerifier,readTradeFeeState,applyFeeSetup} from '../public/trade-setup.mjs'
const master='0x'+'a'.repeat(40),agent='0x'+'b'.repeat(40),builder={b:'0x'+'c'.repeat(40),f:10}
const now=1760000000000,expiresAt=now+86400000
test('official agent expiration must match the address, name and requested bound',()=>{
 const expected={agent,expiresAt,name:'charts.polyease'},row={name:expected.name,address:agent,validUntil:expiresAt}
 assert.equal(verifiedAgentExpiry([row],expected,now),true)
 for(const other of [{...row,address:master},{...row,name:'other'},{...row,validUntil:expiresAt+1},{...row,validUntil:now},{...row,validUntil:expiresAt-1001}])assert.equal(verifiedAgentExpiry([other],expected,now),false)
 assert.equal(verifiedAgentExpiry(null,expected,now),false)
})
const fixture=({approved=0,funded=true,referral='eligible',rejectFee=false}={})=>{
 let calls=[],current=master,max=approved,state=referral
 const api=async q=>q.type==='clearinghouseState'?{marginSummary:{accountValue:funded?'100':'99'}}:q.type==='maxBuilderFee'?max:assert.fail('unexpected '+q.type)
 const session={approveBuilder:async req=>{calls.push('fee');assert.deepEqual(req,{builder,maxFeeRate:'0.01%'});if(rejectFee)throw Error('user_rejected');max=builder.f;return {status:'ok'}}}
 const signer={address:master,provider:{request:async q=>{assert.equal(q.method,'eth_accounts');return [current]}}}
 const bind=async({address})=>{assert.equal(address,master);if(state==='eligible'){calls.push('referral');state='bound'}return state}
 return {session,signer,builder,maxFeeRate:'0.01%',api,active:()=>current===master,readReferral:async()=>state,bind,calls,switch:()=>{current=agent}}
}
test('fee and referral are separate opt-ins in one setup; check confirmed outcomes',async()=>{
 let f=fixture()
 assert.deepEqual(await readTradeFeeState({...f,address:master}),{fee:'approval',referral:'eligible'})
 assert.deepEqual(await applyFeeSetup({...f,approveFee:false,claimReferral:false}),{fee:'skipped',referral:'skipped'})
 assert.deepEqual(f.calls,[])
 assert.deepEqual(await applyFeeSetup({...f,approveFee:true,claimReferral:true}),{fee:'approved',referral:'bound'})
 assert.deepEqual(f.calls,['fee','referral'])
 f=fixture({approved:10,referral:'existing'})
 assert.deepEqual(await applyFeeSetup({...f,approveFee:true,claimReferral:true}),{fee:'approved',referral:'existing'})
 assert.deepEqual(f.calls,[])
 f=fixture({rejectFee:true})
 assert.deepEqual(await applyFeeSetup({...f,approveFee:true,claimReferral:false}),{fee:'unconfirmed',referral:'skipped'})
 assert.deepEqual(f.calls,['fee'])
 f=fixture({funded:false})
 assert.deepEqual(await applyFeeSetup({...f,approveFee:true,claimReferral:false}),{fee:'unavailable',referral:'skipped'})
 assert.deepEqual(f.calls,[])
 f=fixture();await assert.rejects(applyFeeSetup({...f,maxFeeRate:'0.1%',approveFee:true}),/invalid_builder/)
 f.switch();await assert.rejects(applyFeeSetup({...f,approveFee:true,claimReferral:true}),/wallet_account_changed/);assert.deepEqual(f.calls,[])
})
test('referral opt-in does not require fee approval',async()=>{
 const f=fixture()
 assert.deepEqual(await applyFeeSetup({...f,approveFee:false,claimReferral:true}),{fee:'skipped',referral:'bound'})
 assert.deepEqual(f.calls,['referral'])
})

test('exchange agent verification checks fresh matching expiry and the connected wallet before and after reading',async()=>{
 const expiresAt=Date.now()+8*3600000,expected={agent,expiresAt,name:'charts.polyease'}
 let current=master,active=true,calls=0
 const signer={address:master,provider:{request:async()=>[current]}}
 const api=async (body,bypass,priority)=>{calls++;assert.deepEqual(body,{type:'extraAgents',user:master});assert.equal(bypass,true);assert.equal(priority,true);return [{name:expected.name,address:agent,validUntil:expiresAt}]}
 assert.equal(await tradeAgentVerifier({api,signer,active:()=>active})(expected),true)
 assert.equal(calls,1)
 await assert.rejects(()=>tradeAgentVerifier({api:async()=>{current=agent;return [{name:expected.name,address:agent,validUntil:expiresAt}]},signer,active:()=>active})(expected),/wallet_account_changed/)
 current=master;active=false
 await assert.rejects(()=>tradeAgentVerifier({api,signer,active:()=>active})(expected),/wallet_account_changed/)
 assert.equal(calls,1)
})
