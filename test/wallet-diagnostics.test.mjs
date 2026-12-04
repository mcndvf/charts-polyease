import test from 'node:test'
import assert from 'node:assert/strict'
import {walletLoginTrace,walletDiagnosticEvents} from '../public/wallet-diagnostics.mjs'
import {browserEvents} from '../services/accounts/growth.mjs'
import {signInWallet} from '../services/accounts/wallet.mjs'
const address='0x'+'1'.repeat(40)
test('each bounded step is recorded; no sensitive details are sent',async()=>{
 const seen=[],trace=walletLoginTrace(e=>seen.push(e))
 trace.stage('provider')
 const provider={request:async({method})=>method==='personal_sign'?'signature-secret':[address]}
 const request=async method=>method==='wallet-challenge'?{message:'private challenge'}:{address}
 await signInWallet(provider,[1],request,{onStage:trace.stage})
 trace.complete()
 assert.deepEqual(seen,['wallet_diag_provider_start','wallet_diag_provider_ok','wallet_diag_accounts_start','wallet_diag_accounts_ok','wallet_diag_challenge_start','wallet_diag_challenge_ok','wallet_diag_signature_start','wallet_diag_signature_ok','wallet_diag_verify_start','wallet_diag_verify_ok'])
 assert.ok(walletDiagnosticEvents.every(e=>browserEvents.has(e)))
})
test('only fixed stage-specific failure reasons are emitted',async()=>{
 const seen=[],trace=walletLoginTrace(e=>seen.push(e))
 trace.stage('provider')
 const provider={request:async({method})=>{if(method==='personal_sign')throw Object.assign(Error('private detail'),{code:4001});return [address]}}
 try{await signInWallet(provider,[1],async()=>({message:'private challenge'}),{onStage:trace.stage})}catch(e){trace.fail(e)}
 assert.equal(seen.at(-1),'wallet_diag_signature_rejected')
 trace.stage('sdk');trace.fail(Object.assign(Error('wallet_unavailable'),{name:'TimeoutError'}))
 assert.equal(seen.at(-1),'wallet_diag_sdk_timeout')
 trace.stage('pairing');trace.fail(Error('wallet_unavailable'))
 assert.equal(seen.at(-1),'wallet_diag_pairing_unavailable')
 trace.stage('verify');trace.fail(Object.assign(Error('private'),{status:429}))
 assert.equal(seen.at(-1),'wallet_diag_verify_rate_limited')
 assert.ok(seen.every(e=>walletDiagnosticEvents.includes(e)))
})
