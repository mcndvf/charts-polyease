import {LOCALES} from '../public/i18n/locales.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import test from 'node:test'
import {privateKeyToAccount} from 'viem/accounts'
import {generatePrivateKey} from 'viem/accounts'
import { createAccountsHandler, startAccounts, limiter } from '../services/accounts/server.mjs'
import { workspaceJSON, workspaceLimit } from '../public/workspace.mjs'

const password = 'local test password'
const workspace = {
  layout: 1, theme: 'dark', watch: ['BTC'], syncPeriod: false, syncSymbol: true,
  syncCursor: true, syncRange: false,
  panes: [{
    coin: 'BTC', period: '1h', indicators: [{ name: 'MA', calcParams: [20, 50] }],
    drawingsByMarket: {
      'HYPERLIQUID:PERP:BTC:USD:TRADE': [{
        id: 'drawing-1', name: 'horizontalStraightLine', points: [{ timestamp: 123, value: 456 }],
      }],
    },
  }],
}

function fixture(t, { secure = false, ...options } = {}) {
  const host = '127.0.0.1:8789'
  const origin = (secure ? 'https://' : 'http://') + host
  const { listener, close, v3Alerts } = createAccountsHandler({ origin, database: ':memory:', ...options })
  t.after(close)

  async function request(path, { method = 'GET', body, chunks, auth, headers = {} } = {}) {
    const json = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
    const req = Readable.from(chunks ?? json)
    req.url = path.startsWith('/') ? path : '/account/api/' + path
    req.method = method
    req.socket = { remoteAddress: '127.0.0.1' }
    req.headers = {
      host,
      ...(method === 'GET' ? {} : { origin }),
      ...(body === undefined && !chunks ? {} : { 'content-type': 'application/json' }),
      ...(auth ? { cookie: auth.cookie, 'x-charts-session': auth.binding } : {}),
      ...headers,
    }
    req.headersDistinct = { host: [req.headers.host] }
    let status
    let content
    const responseHeaders = {}
    await listener(req, {
      setHeader(name, value) { responseHeaders[name] = value },
      writeHead(code, extra) {
        status = code
        Object.assign(responseHeaders, extra)
      },
      end(value) { content = String(value) },
    })
    const data = responseHeaders['Content-Type']?.includes('application/json') ? JSON.parse(content) : content
    return { status, headers: responseHeaders, data }
  }

  async function signIn(username, route = 'register', auth) {
    const result = await request(route, { method: 'POST', auth, body: { username, password } })
    assert.equal(result.status, route === 'register' ? 201 : 200)
    const cookie = result.headers['Set-Cookie']
    assert.match(cookie, /^(__Secure-)?charts_session=[A-Za-z0-9_-]{43};/)
    assert.match(cookie, /; HttpOnly; SameSite=Strict;/)
    assert.equal(/; Secure(?:;|$)/.test(cookie), secure)
    return { cookie: cookie.split(';')[0], binding: result.data.binding, username: result.data.username }
  }

  return { request, signIn, origin, v3Alerts }
}

test('local registration, password auth, session rotation, logout and expiry', async t => {
  let time = 1000
  const { request, signIn } = fixture(t, { secure: true, now: () => time, sessionTTL: 2000 })
  assert.equal((await request('session')).status, 401)
  assert.equal((await request('register', { method: 'POST', body: { username: 'alice', password: 'short' } })).status, 400)
  const first = await signIn('Alice')
  assert.equal(first.username, 'alice')
  assert.equal((await request('session', { auth: first })).data.username, 'alice')
  assert.equal((await request('register', { method: 'POST', body: { username: 'ALICE', password } })).status, 409)
  for (const username of ['alice', 'unknown']) {
    const response = await request('login', { method: 'POST', body: { username, password: 'wrong test password' } })
    assert.equal(response.status, 401)
    assert.deepEqual(response.data, { error: 'invalid_credentials' })
    assert.equal(response.headers['Set-Cookie'], undefined)
  }
  const second = await signIn('ALICE', 'login', first)
  assert.notEqual(second.cookie, first.cookie)
  assert.equal((await request('session', { auth: first })).status, 401)
  const logout = await request('logout', { method: 'POST', auth: second })
  assert.equal(logout.status, 200)
  assert.match(logout.headers['Set-Cookie'], /Max-Age=0; Secure$/)
  assert.equal((await request('session', { auth: second })).status, 401)

  const third = await signIn('alice', 'login')
  time += 1999
  assert.equal((await request('session', { auth: third })).status, 200)
  time += 1
  assert.equal((await request('workspace', { auth: third })).status, 401)
  await assert.rejects(startAccounts({ production: true }), /requires HTTPS/)
})

test('exact origin protects registration, login, workspace writes and logout', async t => {
  const { request, signIn, origin } = fixture(t)
  for (const route of ['register', 'login', 'workspace', 'logout']) {
    for (const candidate of [undefined, 'null', origin + '.example.com', origin + '/', 'https://127.0.0.1:8789']) {
      const response = await request(route, {
        method: route === 'workspace' ? 'PUT' : 'POST',
        headers: { origin: candidate, 'x-forwarded-host': '127.0.0.1:8789', 'x-forwarded-proto': 'http' },
      })
      assert.equal(response.status, 403)
      assert.equal(response.data.error, 'invalid_origin')
      assert.equal(response.headers['Access-Control-Allow-Origin'], undefined)
    }
  }
  assert.equal((await request('session', { headers: { host: 'attacker.example' } })).data.error, 'invalid_host')
  const auth = await signIn('alice')
  assert.equal((await request('workspace', { auth, headers: { origin: 'https://other.example' } })).status, 403)
  assert.equal((await request('workspace', { auth, headers: { 'x-charts-session': undefined } })).data.error, 'session_changed')
})

test('sessions own independent workspaces and compare-and-swap rejects concurrent writers', async t => {
  const { request, signIn } = fixture(t)
  const alice = await signIn('alice')
  const bob = await signIn('bob')
  const data = { revision: 0, workspace }
  const put = (auth, body, headers) => request('workspace', { method: 'PUT', auth, body, headers })
  assert.equal((await put(undefined, data, { 'x-user-id': '1' })).status, 401)
  assert.deepEqual((await put(alice, data)).data, { revision: 1 })
  assert.deepEqual((await request('workspace', { auth: bob, headers: { 'x-user-id': '1' } })).data, { revision: 0, workspace: null })
  assert.equal((await put(bob, data, { 'x-charts-session': alice.binding })).data.error, 'session_changed')
  assert.equal((await put(bob, { ...data, accountId: 1 })).status, 400)
  const other = { ...workspace, watch: ['ETH'] }
  assert.deepEqual((await put(bob, { revision: 0, workspace: other }, { 'x-user-id': '1' })).data, { revision: 1 })
  const writers = await Promise.all([
    put(alice, { revision: 1, workspace: { ...workspace, theme: 'light' } }),
    put(alice, { revision: 1, workspace: { ...workspace, watch: ['SOL'] } }),
  ])
  assert.deepEqual(writers.map(result => result.status).sort(), [200, 409])
  assert.deepEqual(writers.find(result => result.status === 409).data, { error: 'revision_conflict', currentRevision: 2 })
  const loaded = (await request('workspace', { auth: alice })).data
  assert.equal(loaded.revision, 2)
  assert.deepEqual(loaded.workspace, writers[0].status === 200 ? { ...workspace, theme: 'light' } : { ...workspace, watch: ['SOL'] })
  assert.deepEqual((await request('workspace', { auth: bob })).data, { revision: 1, workspace: other })
})

test('workspace schema and payload bounds exclude unrelated content', async t => {
  const { request, signIn } = fixture(t)
  const auth = await signIn('alice')
  const put = value => request('workspace', { method: 'PUT', auth, body: { revision: 0, workspace: value } })
  for (const invalid of [
    { ...workspace, research: { privateFile: '/tmp/snapshot.json' } },
    { ...workspace, panes: [] },
    { ...workspace, panes: [{ ...workspace.panes[0], period: '__proto__' }] },
    { ...workspace, panes: [{ ...workspace.panes[0], indicators: [{ name: 'constructor' }] }] },
  ]) assert.equal((await put(invalid)).data.error, 'invalid_workspace')
  assert.equal((await request('workspace', {
    method: 'PUT', auth, chunks: [Buffer.alloc(workspaceLimit), Buffer.alloc(1025)],
  })).status, 413)
  assert.equal((await request('workspace', {
    method: 'PUT', auth, headers: { 'content-length': String(workspaceLimit + 1025), 'content-type': 'application/json' },
  })).status, 413)
  const legacy = { ...workspace, panes: [{
    coin: 'BTC', period: '1h', indicators: [{ name: 'SMA' }], drawings: [],
  }] }
  delete legacy.syncCursor
  delete legacy.syncRange
  assert.equal(workspaceJSON(legacy), JSON.stringify(legacy))
  assert.equal((await put(legacy)).status, 200)
})

test('account and IP limits ignore forwarded identity', async t => {
  const { request, signIn } = fixture(t)
  const alice = await signIn('alice')
  const bob = await signIn('bob')
  for (let i = 0; i < 60; i++) {
    assert.equal((await request('session', { auth: alice })).status, 200)
  }
  assert.equal((await request('session', { auth: alice, headers: { 'x-forwarded-for': '192.0.2.1' } })).status, 429)
  assert.equal((await request('session', { auth: bob })).status, 200)
  for (let i = 0; i < 29; i++) {
    assert.equal((await request('login', {
      method: 'POST', body: {}, headers: { 'x-forwarded-for': '192.0.2.' + i },
    })).status, i === 28 ? 429 : 400)
  }
})

test('sync page is available only through the account service allowlist', async t => {
  const { request } = fixture(t)
  for(const home of [(await request('/')).data,await readFile(new URL('../public/index.html',import.meta.url),'utf-8')]){
    assert.match(home,/id="connect"/)
    assert.match(home,/id="connection-dialog"/)
    assert.doesNotMatch(home,/id="account-link"/)
  }
  assert.equal((await request('/workspace-connection.mjs')).status,200)
  assert.equal((await request('/account/')).status, 200)
  assert.equal((await request('/account/app.mjs')).status, 200)
  assert.equal((await request('/workspace.mjs')).status, 200)
  assert.equal((await request('/private-snapshot.json')).status, 404)
  assert.equal((await request('/charts-accounts.sqlite')).status, 404)
})

test('trusted proxy mode rejects absent or ambiguous client address and uses secure cookie', async t => {
  const {request}=fixture(t,{secure:true,trustedProxy:true})
  assert.equal((await request('session')).status,403)
  assert.equal((await request('session',{headers:{'x-charts-client-ip':'192.0.2.1, 192.0.2.2'}})).status,403)
  assert.equal((await request('session',{headers:{'x-charts-client-ip':'192.0.2.1'}})).status,401)
  const r=await request('register',{method:'POST',body:{username:'proxytest',password},headers:{'x-charts-client-ip':'192.0.2.1'}})
  assert.equal(r.status,403)
  const signer=privateKeyToAccount(generatePrivateKey()),headers={'x-charts-client-ip':'192.0.2.1'}
  const ch=await request('wallet-challenge',{method:'POST',body:{address:signer.address,chainId:137},headers})
  assert.equal(ch.status,200)
  const v=await request('wallet-verify',{method:'POST',body:{message:ch.data.message,signature:await signer.signMessage({message:ch.data.message})},headers})
  assert.equal(v.status,200)
  assert.match(v.headers['Set-Cookie'],/; Secure$/)
})

test('local chart entry resolves allowlisted versioned static assets only', async t => {
  const {request}=fixture(t)
  const page=(await request('/')).data
  const asset=/src="(\/app\.js\?v=[^"]+)"/.exec(page)?.[1]
  assert.ok(asset)
  assert.equal((await request(asset)).status,200)
  assert.equal((await request('/charts-accounts.sqlite?v=1')).status,404)
  assert.equal((await request('/account/api/session?v=1')).status,404)
  assert.equal((await request('/app.js?other=1')).status,404)
})


test('wallet SIWE shares workspace by verified signer, rejects replay, wrong signer, expiry and cross-origin',async t=>{
 let clock=Date.now()
 const {request,origin}=fixture(t,{now:()=>clock})
 const a=privateKeyToAccount(generatePrivateKey()),b=privateKeyToAccount(generatePrivateKey())
 const challenge=(address,chainId=137,headers={})=>request('wallet-challenge',{method:'POST',body:{address,chainId},headers})
 const verify=(message,signature,headers={})=>request('wallet-verify',{method:'POST',body:{message,signature},headers})
 const login=async(signer,address=signer.address)=>{
  const c=await challenge(address);assert.equal(c.status,200);assert.ok(c.data.message.includes(origin));assert.ok(c.data.message.includes('does not authorize payments, trading or automation'))
  const signature=await signer.signMessage({message:c.data.message}),v=await verify(c.data.message,signature)
  assert.equal(v.status,200);assert.equal(v.data.address,signer.address.toLowerCase());assert.equal(v.data.authType,'wallet')
  assert.equal((await verify(c.data.message,signature)).status,401)
  return {cookie:v.headers['Set-Cookie'].split(';')[0],binding:v.data.binding}
 }
 const first=await login(a)
 assert.equal((await request('workspace',{method:'PUT',auth:first,body:{revision:0,workspace}})).status,200)
 const second=await login(a,a.address.toLowerCase())
 assert.deepEqual((await request('workspace',{auth:second})).data,{revision:1,workspace})
 const other=await login(b)
 assert.deepEqual((await request('workspace',{auth:other})).data,{revision:0,workspace:null})
 assert.equal((await request('session',{auth:second})).data.address,a.address.toLowerCase())
 assert.equal((await request('workspace',{auth:other,headers:{'x-charts-session':second.binding}})).status,403)
 assert.equal((await challenge(a.address,1)).status,400)
 assert.equal((await challenge(a.address,137,{origin:'https://polyease.app'})).status,403)
 let c=await challenge(a.address),sig=await b.signMessage({message:c.data.message})
 assert.equal((await verify(c.data.message,sig)).status,401)
 assert.equal((await verify(c.data.message,await a.signMessage({message:c.data.message}))).status,401)
 c=await challenge(a.address);const modified=c.data.message.replace('Sign in to PolyEase Charts.','Sign in to another app.')
 assert.equal((await verify(modified,await a.signMessage({message:modified}))).status,401)
 c=await challenge(a.address);sig=await a.signMessage({message:c.data.message})
 assert.equal((await verify(c.data.message,sig,{origin:'https://polyease.app'})).status,403)
 clock+=300001
 assert.equal((await verify(c.data.message,sig)).status,401)
 assert.equal((await request('login',{method:'POST',body:{username:a.address,password}})).status,400)
})

test('Google OAuth is disabled without configured credentials',async t=>{
 const {request}=fixture(t,{secure:true})
 assert.equal((await request('wallet-config')).data.googleEnabled,false)
 assert.equal((await request('google-start')).status,503)
 assert.equal((await request('google-callback?state=invalid&code=x')).status,503)
})

test('Google OAuth verifies state, PKCE, signed identity and isolates account workspaces',async t=>{
 const {generateKeyPairSync,sign,createHash}=await import('node:crypto')
 const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048})
 const key={...publicKey.export({format:'jwk'}),kid:'test-key',alg:'RS256',use:'sig'}
 const clientId='fixture.apps.googleusercontent.com',clientSecret='fixture-only'
 let authorization,subject='google-test-1',email='test@example.invalid',claimOverrides={},exchanges=0
 const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
 const fetcher=async(url,opts)=>{
  if(url==='https://www.googleapis.com/oauth2/v3/certs')return Response.json({keys:[key]})
  assert.equal(url,'https://oauth2.googleapis.com/token');exchanges++
  assert.equal(opts.body.get('client_id'),clientId);assert.equal(opts.body.get('client_secret'),clientSecret)
  assert.equal(createHash('sha256').update(opts.body.get('code_verifier')).digest('base64url'),authorization.searchParams.get('code_challenge'))
  const header=encode({alg:'RS256',kid:key.kid}),sec=Math.floor(Date.now()/1000)
  const claims=encode({iss:'https://accounts.google.com',aud:clientId,iat:sec,exp:sec+300,sub:subject,email,email_verified:true,nonce:authorization.searchParams.get('nonce'),...claimOverrides})
  const input=header+'.'+claims
  return Response.json({id_token:input+'.'+sign('RSA-SHA256',Buffer.from(input),privateKey).toString('base64url')})
 }
 const {request,signIn}=fixture(t,{secure:true,googleConfig:{clientId,clientSecret,fetcher}})
 const legacy=await signIn('legacy')
 async function begin(query=''){
  const r=await request('google-start'+query);assert.equal(r.status,302);authorization=new URL(r.headers.Location)
  assert.equal(authorization.searchParams.get('scope'),'openid email');assert.equal(authorization.searchParams.get('code_challenge_method'),'S256')
  assert.match(r.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Lax/)
  return {state:authorization.searchParams.get('state'),cookie:r.headers['Set-Cookie'].split(';')[0]}
 }
 const callback=(a,cookie=a.cookie)=>request('google-callback?state='+a.state+'&code=fixture',{headers:{cookie}})
 async function login(){
  const a=await begin(),r=await callback(a);assert.equal(r.headers.Location,'/')
  assert.equal(r.status,303);const cookie=r.headers['Set-Cookie'][1].split(';')[0]
  const s=await request('session',{headers:{cookie}});assert.equal(s.data.authType,'google');assert.equal(s.data.username,email);assert.equal(s.data.address,undefined)
  return {cookie,binding:s.data.binding}
 }
 assert.equal((await request('wallet-config')).data.googleEnabled,true)
 const invalid=await begin();assert.equal((await callback(invalid,'')).headers.Location,'/?google_login=failed');assert.equal(exchanges,0)
 const rejected=await begin();claimOverrides={aud:'wrong'};assert.equal((await callback(rejected)).headers.Location,'/?google_login=failed');claimOverrides={}
 assert.equal((await callback(rejected)).headers.Location,'/?google_login=failed');assert.equal(exchanges,1)
 const wrongNonce=await begin();claimOverrides={nonce:'bad'};assert.equal((await callback(wrongNonce)).headers.Location,'/?google_login=failed');claimOverrides={}
 const first=await login();assert.equal((await request('workspace',{method:'PUT',auth:first,body:{revision:0,workspace}})).status,200)
 email='updated@example.invalid';const sameAccount=await login();assert.equal((await request('workspace',{auth:sameAccount})).data.revision,1)
 subject='google-test-2';const second=await login();assert.equal((await request('workspace',{auth:second})).data.revision,0)
 assert.equal((await request('workspace',{auth:legacy})).data.revision,0)
 const wallet=privateKeyToAccount(generatePrivateKey()),otherWallet=privateKeyToAccount(generatePrivateKey());const ctx={visitor:'a'.repeat(32),device:'mobile'}
 const linkChallenge=auth=>request('wallet-link-challenge',{method:'POST',auth,body:{address:wallet.address,chainId:137}})
 const linkVerify=(auth,message,signature)=>request('wallet-link-verify',{method:'POST',auth,body:{message,signature,growth:ctx}})
 const c=await linkChallenge(sameAccount);assert.equal(c.status,200);assert.match(c.data.message,/Link this wallet/)
 const signature=await wallet.signMessage({message:c.data.message});assert.equal((await linkVerify(second,c.data.message,signature)).status,401)
 const next=await linkChallenge(sameAccount);const sig=await wallet.signMessage({message:next.data.message});const linked=await linkVerify(sameAccount,next.data.message,sig);assert.equal(linked.status,200);assert.equal(linked.data.googleLinked,true)
 const linkedAuth={cookie:linked.headers['Set-Cookie'].split(';')[0],binding:linked.data.binding};assert.equal((await request('session',{auth:sameAccount})).status,401)
 assert.equal((await request('workspace',{auth:linkedAuth})).data.revision,1)
 const conflict=await linkChallenge(second);assert.equal((await linkVerify(second,conflict.data.message,await wallet.signMessage({message:conflict.data.message}))).status,409)
 assert.equal((await request('session',{auth:second})).data.address,undefined)
 const change=await request('wallet-link-challenge',{method:'POST',auth:linkedAuth,body:{address:otherWallet.address,chainId:137}});assert.equal((await linkVerify(linkedAuth,change.data.message,await otherWallet.signMessage({message:change.data.message}))).status,409)
 const wc=await request('wallet-challenge',{method:'POST',body:{address:wallet.address,chainId:137}});const signed=await request('wallet-verify',{method:'POST',body:{message:wc.data.message,signature:await wallet.signMessage({message:wc.data.message}),growth:ctx}});assert.equal(signed.data.googleLinked,true);const walletAuth={cookie:signed.headers['Set-Cookie'].split(';')[0],binding:signed.data.binding};assert.equal((await request('workspace',{auth:walletAuth})).data.revision,1)
 subject='google-test-1';const logged=await begin(),callbackResult=await callback(logged),googleCookie=callbackResult.headers['Set-Cookie'][1].split(';')[0],googleSession=await request('session',{headers:{cookie:googleCookie}});assert.equal(googleSession.data.authType,'google');assert.equal(googleSession.data.address,wallet.address.toLowerCase());assert.equal(googleSession.data.googleLinked,true);assert.equal((await request('workspace',{auth:{cookie:googleCookie,binding:googleSession.data.binding}})).data.revision,1)
 assert.equal((await request('growth-event',{method:'POST',body:{...ctx,event:'visit'}})).status,200);assert.equal((await request('growth-event',{method:'POST',body:{...ctx,event:'wallet_login'}})).status,400);assert.equal((await request('growth-event',{method:'POST',body:{...ctx,event:'activated'}})).status,403);assert.equal((await request('growth-event',{method:'POST',auth:walletAuth,body:{...ctx,event:'activated'}})).status,200)
 for(const state of ['eligible','bound','existing','inactive','uncertain','ineligible','unknown']){
  const event='referral_state_'+state
  assert.equal((await request('growth-event',{method:'POST',body:{...ctx,event}})).status,403)
  assert.equal((await request('growth-event',{method:'POST',auth:walletAuth,body:{...ctx,event}})).status,200)
 }
 assert.equal((await request('growth-event',{method:'POST',auth:walletAuth,body:{...ctx,event:'referral_state_private'}})).status,400)
 assert.equal((await request('growth-event',{method:'POST',body:{...ctx,events:['visit','exposure']}})).status,200)
 assert.equal((await request('growth-event',{method:'POST',body:{...ctx,events:['visit','activated']}})).status,403)
 assert.equal((await request('growth-event',{method:'POST',body:{...ctx,events:['visit','wallet_login']}})).status,400)
 assert.equal((await request('growth-event',{method:'POST',body:{...ctx,events:Array(33).fill('visit')}})).status,400)
 assert.equal((await request('logout',{method:'POST',auth:second})).status,200)
 assert.equal((await request('session',{auth:second})).status,401)
 // Sign-in returns only to allowlisted same-site research or account paths.
 {const back=await begin('?return='+encodeURIComponent('/wallet-research/'));assert.equal((await callback(back)).headers.Location,'/wallet-research/')}
 {const detail='/wallet-research/0x'+'ab'.repeat(20)+'/';const back=await begin('?return='+encodeURIComponent(detail));assert.equal((await callback(back)).headers.Location,detail)}
 {const offsite=await begin('?return='+encodeURIComponent('//evil.example/'));assert.equal((await callback(offsite)).headers.Location,'/')}
 {const other=await begin('?return='+encodeURIComponent('/v3/'));assert.equal((await callback(other)).headers.Location,'/')}
})

test('account hub tab telemetry accepts all six visible tabs without rejecting a batch', async t => {
 const {request}=fixture(t)
 const ctx={visitor:'a'.repeat(32),device:'desktop'}
 for(const event of ['hub_tab_order','hub_tab_overview','hub_tab_orders','hub_tab_trades','hub_tab_review','hub_tab_assets']){
  assert.equal((await request('growth-event',{method:'POST',body:{...ctx,events:['hub_open',event]}})).status,200,event)
 }
 assert.equal((await request('growth-event',{method:'POST',body:{...ctx,event:'hub_tab_unknown'}})).status,400)
})

test('authenticated same-origin trade navigation produces an opaque stable daily handoff', async t => {
  const {request,signIn}=fixture(t,{growthSecret:'fixture-secret'})
  const auth=await signIn('growth-user')
  const headers={'sec-fetch-mode':'navigate','sec-fetch-site':'same-origin'}
  const first=await request('trade-handoff',{auth,headers})
  assert.equal(first.status,303)
  assert.match(first.headers.Location,/^https:\/\/polyease\.app\/\?utm_source=charts#charts_handoff=[A-Za-z0-9_-]{43}\.[0-9]+\.[A-Za-z0-9_-]{43}$/)
  assert.equal((await request('trade-handoff',{auth,headers})).headers.Location,first.headers.Location)
  for(const options of [{headers},{auth,headers:{...headers,'sec-fetch-site':'cross-site'}},{auth,headers:{...headers,'sec-purpose':'prefetch'}}]) assert.equal((await request('trade-handoff',options)).headers.Location,'https://polyease.app/?utm_source=charts')
})

test('public MIT worker is served with restrictive CSP and does not expose legacy PineTS runner',async t=>{
 const {request}=fixture(t,{secure:true,trustedProxy:true})
 const response=await request('/account/pine-mit-runner.js')
 assert.equal(response.status,200)
 assert.match(response.headers['Content-Type'],/application\/javascript/)
 assert.equal(response.headers['Content-Security-Policy'],"default-src 'none'; script-src 'none'; connect-src 'none'; worker-src 'none'")
 assert.match(response.data,/MIT License/)
 assert.doesNotMatch(response.data,/PineTSLib|GNU AFFERO GENERAL PUBLIC LICENSE|sourceMappingURL=/)
 assert.equal((await request('/pine/runner.js')).status,404)
 assert.equal((await request('/pine/PineTS-LICENSE')).status,404)
})

test('public MIT worker revalidates cached bytes without changing account API cache policy',async t=>{
 const {request}=fixture(t,{secure:true,trustedProxy:true})
 const path='/account/pine-mit-runner.js'
 const first=await request(path)
 assert.equal(first.status,200)
 assert.equal(first.headers['Cache-Control'],'private, no-cache')
 assert.match(first.headers.ETag,/^"[A-Za-z0-9_-]{43}"$/)
 for(const validator of [first.headers.ETag,'W/'+first.headers.ETag,'"other", '+first.headers.ETag,'*']){
  const cached=await request(path,{headers:{'if-none-match':validator}})
  assert.equal(cached.status,304)
  assert.equal(cached.headers.ETag,first.headers.ETag)
  assert.equal(cached.headers['Content-Security-Policy'],first.headers['Content-Security-Policy'])
  assert.equal(cached.data,'undefined')
 }
 const changed=await request(path,{headers:{'if-none-match':'"previous-release"'}})
 assert.equal(changed.status,200)
 assert.equal(changed.data,first.data)
 assert.equal((await request('session')).headers['Cache-Control'],'no-store')
})

test('private market archive cannot be enabled behind a public proxy or with a market fetcher',()=>{
 assert.throws(()=>createAccountsHandler({origin:'https://charts.test',trustedProxy:true,database:':memory:',localCacheDatabase:'/private/history.sqlite'}),/loopback-only/)
 assert.throws(()=>createAccountsHandler({origin:'http://127.0.0.1:8789',database:':memory:',localCacheDatabase:'/private/history.sqlite',marketFetcher:()=>{}}),/loopback-only/)
})

test('Resin historical worker uses only WASM initialization and leaves the MIT policy unchanged',async t=>{
 const {request}=fixture(t,{secure:true,trustedProxy:true})
 const result=await request('/account/pine-resin-runner.js')
 assert.equal(result.status,200)
 assert.equal(result.headers['Content-Security-Policy'],"default-src 'none'; script-src 'wasm-unsafe-eval'; connect-src 'none'; worker-src 'none'")
 assert.match(result.data,/Apache License/)
 assert.doesNotMatch(result.data,/GNU AFFERO GENERAL PUBLIC LICENSE|sourceMappingURL=/)
})

test('wallet-free account binds Telegram by one-time bot credential and can revoke only its own channel',async t=>{
 const {request,signIn,v3Alerts}=fixture(t,{v3BridgeAvailable:true}),tg=v3Alerts.telegram
 tg.heartbeat('fixture_bot')
 const a=await signIn('telegram-alice'),b=await signIn('telegram-bob')
 const status=await request('telegram',{auth:a});assert.equal(status.data.configured,true);assert.equal(status.data.canReuse,false)
 const link=await request('telegram',{method:'POST',auth:a,body:{action:'link',locale:'zh-Hant'}})
 assert.equal(link.status,200);const token=new URL(link.data.url).searchParams.get('start')
 assert.deepEqual(tg.completeWithLocale(token,'123456789','alice_test'),{linked:true,locale:'zh-Hant'})
 assert.equal(tg.complete(token,'123456789','alice_test'),false)
 assert.equal((await request('telegram',{auth:a})).data.username,'alice_test')
 assert.equal((await request('telegram',{auth:b})).data.linked,false)
 assert.equal((await request('telegram',{auth:b})).data.locale,'zh-Hans')
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale:'unknown'}})).status,400)
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale:'en'}})).data.locale,'en')
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'test',chat:'999'}})).status,400)
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'test'}})).status,200)
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'test'}})).status,409)
 const [job]=tg.claim();assert.equal(job.chat,'123456789');assert.equal(job.test,true);assert.equal(job.locale,'en');assert.deepEqual(tg.claim(),[])
 assert.equal(tg.ack(job.id,'SENT'),true);assert.equal(tg.ack(job.id,'SENT'),false)
 assert.equal((await request('telegram',{auth:a})).data.test.status,'SENT')
 assert.equal((await request('telegram',{method:'POST',auth:b,body:{action:'unlink'}})).status,200)
 assert.equal((await request('telegram',{auth:a})).data.linked,true)
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'unlink'}})).data.linked,false)
})

test('Telegram account API accepts every supported locale without changing other accounts',async t=>{
 const {request,signIn}=fixture(t,{v3BridgeAvailable:true});const a=await signIn('locale-alice'),b=await signIn('locale-bob');
 for(const locale of LOCALES){const res=await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale}});assert.equal(res.status,200);assert.equal(res.data.locale,locale);assert.equal((await request('telegram',{auth:b})).data.locale,'zh-Hans')}
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale:'invalid'}})).status,400);
})

test('indicator usage accepts bounded metadata only, never raw Pine or parameters',async t=>{
 const {request}=fixture(t)
 const event={kind:'pine_custom',id:'b'.repeat(32),event:'success',trigger:'manual',error:'none',mode:'indicator',version:'6',count:1}
 const body={visitor:'a'.repeat(32),device:'desktop',locale:'en',test:false,events:[event]}
 const post=b=>request('indicator-usage',{method:'POST',body:b})
 assert.equal((await post(body)).status,200)
 const catalogFailure={...event,kind:'migration',id:'catalog_load',event:'failure',error:'catalog_unavailable',mode:'none',version:'none'}
 assert.equal((await post({...body,events:[catalogFailure]})).status,200)
 assert.equal((await post({...body,events:[{...catalogFailure,id:'catalog_load_private_name'}]})).status,400)
 assert.equal((await post({...body,test:true,events:[{...event,event:'failure',error:'syntax'},{...event,kind:'builtin',id:'RSI',mode:'none',version:'none'}]})).status,200)
 for(const b of [{...body,locale:'unknown-language'},{...body,source:'private'},{...body,events:[{...event,source:'private'}]},{...body,events:[{...event,id:'private Pine title'}]},{...body,events:[{...event,error:'private error text'}]},{...body,events:[{...event,count:101}]},{...body,events:[{...event,kind:'builtin',mode:'none',version:'none',id:'UNKNOWN'}]},{...body,events:Array(33).fill(event)}])assert.equal((await post(b)).status,400)
 assert.equal((await request('indicator-usage')).status,405)
 assert.equal((await request('indicator-usage',{method:'POST',body,headers:{origin:'https://other.invalid'}})).status,403)
})

test('chart market handoff keeps attribution and related market lookup is validated and cached', async t => {
  let calls=0
  const relatedMarkets=(await import('../services/accounts/related-market.mjs')).createRelatedMarkets({fetcher:async url=>{calls++;assert.match(url,/q=bitcoin$/);return {ok:true,json:async()=>({markets:[
    {slug:'btc-closed',question:'x',tradingState:'CLOSED',volume24h:9e9},
    {slug:'will-bitcoin-reach-90k',question:'Will Bitcoin reach $90k?',tradingState:'OPEN',volume24h:500,probability:0.2},
    {slug:'bitcoin-above-60k',question:'Bitcoin above $60k?',tradingState:'OPEN',volume24h:2000,probability:0.6}]})}}})
  const {request,signIn}=fixture(t,{growthSecret:'fixture-secret',relatedMarkets})
  const r=await request('related-market?coin=BTC');assert.equal(r.status,200)
  assert.equal(r.data.market.slug,'bitcoin-above-60k')
  await request('related-market?coin=BTC');assert.equal(calls,1)
  assert.equal((await request('related-market?coin=PEPE')).data.market,null)
  assert.equal((await request('related-market?coin=btc')).status,404)
  const headers={'sec-fetch-mode':'navigate','sec-fetch-site':'same-origin'}
  const auth=await signIn('growth-market')
  const h=await request('trade-handoff?market=bitcoin-above-60k',{auth,headers})
  assert.match(h.headers.Location,/^https:\/\/polyease\.app\/markets\/bitcoin-above-60k\?utm_source=charts&utm_content=chart_market#charts_handoff=/)
  assert.equal((await request('trade-handoff?market=bitcoin-above-60k')).headers.Location,'https://polyease.app/markets/bitcoin-above-60k?utm_source=charts&utm_content=chart_market')
  assert.equal((await request('trade-handoff?market=../evil')).status,404)
})

test('rate limiter admits 10,000 independent keys while preserving individual limits and expiration',()=>{
 const limit=limiter(60000,65536);for(let i=0;i<10000;i++)assert.equal(limit('user:'+i,1,1000),true);assert.equal(limit('user:0',1,1001),false);assert.equal(limit('user:0',1,61000),true)
})

test('migrated named layout and Pine history depth survive account workspace round trip', async t=>{
 const {migrationCore,appendMigrationLayout}=await import('../public/migrate/core.mjs')
 const {request,signIn}=fixture(t),auth=await signIn('migration-test')
 const core=migrationCore({watch:['ETH'],panes:[{coin:'ETH',period:'1h',pine:[{name:'Imported SMA',source:'//@version=6\nindicator("SMA")\nplot(ta.sma(close,20))',mode:'indicator',placement:'main',input:'raw',auto:true,historyDepth:2000}]}]})
 const next=appendMigrationLayout(workspace,'TradingView',core)
 assert.equal((await request('workspace',{method:'PUT',auth,body:{revision:0,workspace:next}})).status,200)
 assert.deepEqual((await request('workspace',{auth})).data,{revision:1,workspace:next})
 assert.deepEqual(next.panes,workspace.panes)
})

test('authenticated workspace migration atomically replaces old analysis settings, preserves journal/history, rejects stale and invalid attempts, and is idempotent',async t=>{
 const {request,signIn,v3Alerts}=fixture(t)
 const alice=await signIn('migrationalice'),bob=await signIn('migrationbob')
 const put=(auth,body)=>request('migration',{method:'POST',auth,body})
 const {migrationAlert}=await import('../public/migrate/alerts.mjs')
 const oldRule=migrationAlert({coin:'BTC',period:'1h',kind:'price',op:'gt',value:123456})
 const old=await request('v3-rules',{method:'POST',auth:alice,body:{rule:{evaluationMode:'confirmed',expression:oldRule.expression},coins:[oldRule.coin],policy:oldRule.policy}})
 assert.equal(old.status,201)
 await request('workspace',{method:'PUT',auth:alice,body:{revision:0,workspace:{...workspace,savedLayouts:[{name:'old',value:workspace}],chartTemplates:[],indicatorTemplates:[],indicatorFavorites:['MA']}}})
 const list=await request('v3-lists',{method:'POST',auth:alice,body:{revision:0,name:'old scanner',expression:oldRule.expression,universe:{mode:'explicit',coins:['BTC']}}});assert.equal(list.status,200)
 const next={layout:2,theme:'light',watch:['ETH','SOL'],syncSymbol:false,syncPeriod:false,syncCursor:true,syncRange:false,panes:[{coin:'ETH',period:'5m',indicators:[{name:'EMA',calcParams:[12],color:'#336699'}],drawingsByMarket:{}},{coin:'SOL',period:'4h',indicators:[],drawingsByMarket:{},pine:[{name:'History',source:'//@version=6\nindicator("History")\nplot(close)',mode:'resin-history',placement:'main',input:'raw',historyDepth:500,runOnOpen:true}]}],savedLayouts:[],indicatorFavorites:[],chartTemplates:[],indicatorTemplates:[]}
 const alert=migrationAlert({coin:'ETH',period:'5m',kind:'price',op:'gt',value:99999})
 const body={id:'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',revision:1,workspace:next,alerts:[alert],enableAlerts:false}
 assert.equal((await put(undefined,body)).status,401)
 assert.equal((await put(bob,body)).status,409)
 assert.equal((await put(alice,{...body,revision:0})).status,409)
 const bad=await put(alice,{...body,alerts:[alert,{...alert,expression:{op:'unsupported'}}]})
 assert.equal(bad.status,409)
 assert.equal((await request('workspace',{auth:alice})).data.revision,1)
 assert.equal((await request('v3-rules',{auth:alice})).data.rules[0].id,old.data.id)
 assert.equal((await request('v3-lists',{auth:alice})).data.lists.length,1)
 const blocked=await put(alice,{...body,enableAlerts:true});assert.equal(blocked.status,409)
 assert.equal((await request('v3-rules',{auth:alice})).data.rules[0].id,old.data.id)
 const result=await put(alice,body);assert.equal(result.status,200,JSON.stringify(result.data));assert.equal(result.data.revision,2);assert.deepEqual(result.data.workspace,next)
 const read=await request('migration',{auth:alice});assert.deepEqual(read.data.workspace,next);assert.equal(read.data.migration.id,body.id);assert.equal(read.data.migration.report.checkOutcome,'unknown');assert.equal(read.data.migration.report.restoreStatus,'unknown')
 const rules=(await request('v3-rules',{auth:alice})).data.rules;assert.equal(rules.length,1);assert.deepEqual(rules[0].coins,['ETH']);assert.equal(rules[0].enabled,0);assert.deepEqual(rules[0].spec.expression,alert.expression)
 assert.deepEqual((await request('v3-lists',{auth:alice})).data.lists,[])
 assert.deepEqual((await put(alice,body)).data,result.data)
 assert.equal((await put(alice,{...body,alerts:[]})).data.error,'migration_id_conflict')
 assert.equal((await request('migration',{auth:bob})).data.workspace,null)
})

test('M8 report is committed with the workspace, isolated by account, and records restoration separately',async t=>{
 const {request,signIn}=fixture(t)
 const alice=await signIn('m8alice'),bob=await signIn('m8bob'),auth=alice
 const next={...workspace,watch:['BTC'],panes:[{...workspace.panes[0],coin:'BTC'}]}
 const plan={name:'TV M8',unsupported:1,duplicates:0,scripts:[{name:'Unfinished Pine',pane:0,status:'pending',category:'missing_library',error:'Missing library',limited:false,actual:null,requested:1000}],omissions:[{kind:'market',label:'TV:unavailable',error:'Unsupported market'},{kind:'pine',label:'Unfinished Pine',error:'Missing library'}]}
 const body={id:'bbbbbbbb-aaaa-4ccc-8ddd-eeeeeeeeeeee',revision:0,workspace:next,alerts:[],enableAlerts:false,report:plan}
 const put=b=>request('migration',{method:'POST',auth,body:b})
 assert.equal((await put({...body,report:{...plan,source:'private code'}})).status,400)
 assert.equal((await put({...body,report:{...plan,omissions:Array.from({length:1000},()=>({kind:'market',label:'X'.repeat(160),error:'Y'.repeat(320)}))}})).status,413)
 assert.equal((await request('migration',{auth})).data.revision,0)
 assert.equal((await put(body)).status,200)
 let d=(await request('migration',{auth})).data.migration.report
 assert.equal(d.checkOutcome,'partial');assert.equal(d.restoreStatus,'pending');assert.equal(d.outcome,'pending');assert.equal(d.watch,1);assert.deepEqual(d.omissions,plan.omissions)
 assert.equal((await request('migration',{auth:bob})).data.migration,null)
 const result={id:body.id,revision:1,failures:[{kind:'pine',label:'Example',error:'No display'}]}
 assert.equal((await request('migration-report',{method:'POST',auth:bob,body:result})).status,409)
 assert.equal((await request('migration-report',{method:'POST',auth,body:{...result,revision:2}})).status,409)
 const finish=await request('migration-report',{method:'POST',auth,body:result})
 assert.equal(finish.status,200);assert.equal(finish.data.restoreStatus,'partial');assert.equal(finish.data.outcome,'partial')
 assert.deepEqual((await request('migration-report',{method:'POST',auth,body:result})).data,finish.data)
 assert.equal((await request('migration-report',{method:'POST',auth,body:{...result,failures:[]}})).status,409)
 d=(await request('migration',{auth})).data.migration.report;assert.deepEqual(d,finish.data)
 assert.equal((await put({...body,id:'cccccccc-aaaa-4ccc-8ddd-eeeeeeeeeeee'})).status,409)
 assert.deepEqual((await request('migration',{auth})).data.migration.report,d)
 const nextBody={...body,id:'dddddddd-aaaa-4ccc-8ddd-eeeeeeeeeeee',revision:1,report:{...plan,unsupported:0,scripts:[],omissions:[]}}
 assert.equal((await put(nextBody)).status,200)
 assert.equal((await request('migration-report',{method:'POST',auth,body:result})).status,409)
 const failed=await request('migration-report',{method:'POST',auth,body:{id:nextBody.id,revision:2,failures:[{kind:'workspace',label:'Apply',error:'Storage failed'}]}})
 assert.equal(failed.status,200);assert.equal(failed.data.checkOutcome,'full');assert.equal(failed.data.restoreStatus,'failed');assert.equal(failed.data.outcome,'failed')
 assert.equal((await request('workspace',{auth})).data.revision,2)
})

test('M7 migration commits multi-market alerts and scanner lists atomically, disabled without explicit consent',async t=>{
 const {request,signIn}=fixture(t),auth=await signIn('m7migration')
 const expression={op:'and',children:[{op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:100}},{op:'crossUp',left:{kind:'indicator',period:'1h',name:'MACD',params:[6,13,5],field:'macd'},right:{kind:'indicator',period:'1h',name:'MACD',params:[6,13,5],field:'signal'}}]}
 const next={...workspace,watch:['BTC','ETH']}
 const alert={coins:['BTC','ETH'],expression,policy:{mode:'once-per-bar',period:'1h',intervalMs:0,cooldownMs:0,expiresAt:null}}
 const body={id:'eeeeeeee-aaaa-4ccc-8ddd-eeeeeeeeeeee',revision:0,workspace:next,alerts:[alert],scanners:[{name:'Migrated scanner',coins:['BTC','ETH'],expression}],enableAlerts:false}
 const put=b=>request('migration',{method:'POST',auth,body:b})
 const bad=await put({...body,scanners:[{...body.scanners[0],name:''}]})
 assert.equal(bad.status,409);assert.equal((await request('migration',{auth})).data.revision,0)
 assert.equal((await request('v3-rules',{auth})).data.rules.length,0)
 const result=await put(body);assert.equal(result.status,200,JSON.stringify(result.data))
 assert.equal(result.data.lists.length,1);assert.deepEqual(result.data.rules[0].coins,['BTC','ETH'])
 const rules=(await request('v3-rules',{auth})).data.rules
 assert.equal(rules.length,1);assert.equal(rules[0].enabled,0);assert.deepEqual(rules[0].spec.expression,expression)
 const lists=(await request('v3-lists',{auth})).data.lists
 assert.equal(lists.length,1);assert.deepEqual(lists[0].universe,{mode:'explicit',coins:['BTC','ETH']})
 assert.deepEqual(lists[0].expression,expression)
 assert.equal((await request('migration',{auth})).data.migration.report.scanners,1)
 assert.deepEqual((await put(body)).data,result.data)
})

test('acquisition endpoint is same-origin, bounded, coarse and rejects private landing paths',async t=>{
 const {request}=fixture(t);const b={visitor:'a'.repeat(32),source:'chatgpt',landing:'/features/'};
 assert.equal((await request('acquisition',{method:'POST',body:b})).status,200);
 assert.equal((await request('acquisition',{method:'POST',body:b,headers:{origin:'https://unrelated.example'}})).status,403);
 for(const bad of [{...b,referrer:'https://example.com/private?q=secret'},{...b,landing:'/account/'},{...b,source:'unknown_platform'},{...b,visitor:'wallet-address'}])assert.equal((await request('acquisition',{method:'POST',body:bad})).status,400);
});

test('session includes current notification locale and acquisition rejects a mismatched bound session',async t=>{
 const {request,signIn}=fixture(t),a=await signIn('rate-locale-test')
 assert.equal((await request('session',{auth:a})).data.notificationLocale,'zh-Hans')
 assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale:'en'}})).status,200)
 assert.equal((await request('session',{auth:a})).data.notificationLocale,'en')
 const body={visitor:'a'.repeat(32),source:'google',landing:'/'}
 assert.equal((await request('acquisition',{method:'POST',auth:a,body,headers:{'x-charts-session':'wrong'}})).status,403)
 assert.equal((await request('acquisition',{method:'POST',auth:a,body})).status,200)
})
test('acquisition and telegram preserve existing rate limits with actual Retry-After',async t=>{
 let clock=Date.UTC(2026,11,1);const {request,signIn}=fixture(t,{now:()=>clock})
 const body={visitor:'a'.repeat(32),source:'google',landing:'/'}
 for(let i=0;i<30;i++)assert.equal((await request('acquisition',{method:'POST',body})).status,200)
 clock+=10000
 const denial=await request('acquisition',{method:'POST',body});assert.equal(denial.status,429);assert.equal(denial.headers['Retry-After'],'50')
 const a=await signIn('rate-limit-test')
 for(let i=0;i<20;i++)assert.equal((await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale:'en'}})).status,200)
 const limited=await request('telegram',{method:'POST',auth:a,body:{action:'locale',locale:'en'}});assert.equal(limited.status,429);assert.ok(Number(limited.headers['Retry-After'])>0)
})

test('wallet follows are account scoped and weekly Telegram requires explicit linked consent',async t=>{
 let now=Date.now()
 const {request,signIn,v3Alerts}=fixture(t,{now:()=>now,sessionTTL:30*86400000,v3BridgeAvailable:true})
 const a=await signIn('followalice'),b=await signIn('followbob')
 const address='0x888e000c78b8f1aada5b3c99f880794907b76d77'
 const put=(auth,follow,weekly)=>request('wallet-follows',{method:'POST',auth,body:{address,follow,weekly}})
 assert.equal((await request('wallet-follows')).status,401)
 assert.equal((await put(a,true,true)).status,409)
 assert.equal((await put(a,true,false)).data.wallets.length,1)
 assert.equal((await request('wallet-follows',{auth:b})).data.wallets.length,0)
 const tg=v3Alerts.telegram;tg.heartbeat('fixture_bot',now)
 const token=new URL(tg.start(1,now).url).searchParams.get('start');assert.equal(tg.complete(token,'123456789','alice',now),true)
 assert.equal((await put(a,true,true)).data.wallets[0].weekly,1)
 now+=7*86400000
 const snapshot={schema:'charts.public-wallet-research.v1',captured_at:new Date(now).toISOString(),wallets:[{address,equity:1000,periods:{week:{pnl:10,roi:.02}}}]}
 assert.equal(tg.enqueueWalletDigests(snapshot,now),1);assert.equal(tg.enqueueWalletDigests(snapshot,now),0)
 const [job]=tg.claim(now);assert.equal(job.test,false);assert.equal(job.chat,'123456789');assert.match(job.message.body,/7d PnL/);assert.ok(job.message.url.endsWith(address+'/'))
 assert.equal(tg.ack(job.id,'SENT',now),true)
 assert.deepEqual(tg.claim(now),[])
 tg.unlink(1);assert.equal(tg.walletFollows(1)[0].weekly,0)
 assert.equal(tg.enqueueWalletDigests({...snapshot,captured_at:new Date(now+7*86400000).toISOString()},now+7*86400000),0)
 assert.equal((await put(a,false,false)).status,200)
})

test('leader exit alerts reuse opening consent, dedupe closes per fill and reductions per bucket, and expire',async t=>{
 let now=Date.now()
 const {request,signIn,v3Alerts}=fixture(t,{now:()=>now,sessionTTL:30*86400000,v3BridgeAvailable:true})
 const a=await signIn('exitalice'),b=await signIn('exitbob'),address='0x888e000c78b8f1aada5b3c99f880794907b76d77'
 const tg=v3Alerts.telegram
 tg.heartbeat('fixture_bot',now)
 const token=new URL(tg.start(1,now).url).searchParams.get('start');assert.equal(tg.complete(token,'123456789','alice',now),true)
 assert.equal((await request('wallet-follows',{method:'POST',auth:a,body:{address,follow:true,weekly:false,openings:true}})).status,200)
 assert.equal((await request('wallet-follows',{method:'POST',auth:b,body:{address,follow:true,weekly:false}})).status,200)
 now+=1000
 const close={kind:'close',coin:'BTC',side:'long',tid:'900',time:now,price:91000,size:2}
 const reduce={kind:'reduce',coin:'ETH',side:'short',tid:'901',time:now,price:3000,reducedPct:60,bucket:Math.floor(now/21600000)}
 assert.equal(tg.enqueueWalletExits(address,[close,close,reduce],now),2)
 assert.equal(tg.enqueueWalletExits(address,[close,{...reduce,tid:'902'}],now),0,'same fill and same reduce bucket deduplicated')
 assert.equal(tg.enqueueWalletExits(address,[{...close,time:now-2000}],now),0,'before consent')
 const jobs=[...tg.claim(now),...tg.claim(now)]
 assert.equal(jobs.length,2);assert.ok(jobs.every(j=>j.chat==='123456789'&&j.id.startsWith('wallet-exit:')&&!j.test))
 const c=jobs.find(j=>j.coin==='BTC'),u=new URL(c.message.url)
 assert.equal(u.origin,'https://chats.polyease.app');assert.equal(u.searchParams.get('research_wallet'),address);assert.equal(u.searchParams.get('research_positions'),'BTC');assert.equal(u.searchParams.get('leader_closed'),'BTC')
 assert.match(c.message.body,/不会自动下单|No order is sent automatically/)
 const r=jobs.find(j=>j.coin==='ETH');assert.equal(new URL(r.message.url).searchParams.has('leader_closed'),false);assert.match(r.message.body,/60%/)
 assert.equal(tg.enqueueWalletExits(address,[{...close,tid:'903'}],now),1)
 now+=300001
 assert.deepEqual(tg.claim(now),[],'stale exit alerts expire')
})
test('wallet opening alerts require separate consent, dedupe, cancel independently and expire',async t=>{
 let now=Date.now()
 const {request,signIn,v3Alerts}=fixture(t,{now:()=>now,sessionTTL:30*86400000,v3BridgeAvailable:true})
 const a=await signIn('openalice'),b=await signIn('openbob'),address='0x888e000c78b8f1aada5b3c99f880794907b76d77'
 const put=(auth,follow,weekly,openings)=>request('wallet-follows',{method:'POST',auth,body:{address,follow,weekly,...(openings===undefined?{}:{openings})}})
 const tg=v3Alerts.telegram
 assert.equal((await put(a,true,false,true)).status,409)
 assert.equal((await put(a,true,false)).status,200)
 assert.deepEqual(tg.openingWallets(),[])
 tg.heartbeat('fixture_bot',now)
 const token=new URL(tg.start(1,now).url).searchParams.get('start');assert.equal(tg.complete(token,'123456789','alice',now),true)
 assert.equal((await put(a,true,true,true)).data.wallets[0].open_since,now)
 assert.equal((await put(b,true,false)).status,200)
 assert.deepEqual(tg.openingWallets(),[address])
 const event={coin:'BTC',side:'long',tid:'123',price:90000,size:.01,time:now-1}
 assert.equal(tg.enqueueWalletOpenings(address,[event],now),0)
 now+=1000;event.time=now
 assert.equal(tg.enqueueWalletOpenings(address,[event,event],now),1)
 assert.equal(tg.enqueueWalletOpenings(address,[event],now),0)
 assert.equal((await put(a,true,false)).data.wallets[0].open_since,now-1000)
 const [job]=tg.claim(now);assert.equal(job.chat,'123456789');assert.equal(job.test,false);assert.match(job.message.body,/BTC/);const url=new URL(job.message.url);assert.equal(url.origin,'https://chats.polyease.app');assert.equal(url.searchParams.get('wallet_open'),address);assert.equal(url.searchParams.get('side'),'long');assert.equal(url.searchParams.get('coin'),'BTC');assert.equal(url.searchParams.get('t'),String(event.time));assert.equal(tg.ack(job.id,'SENT',now),true)
 assert.deepEqual(tg.claim(now),[])
 assert.equal(tg.enqueueWalletOpenings(address,[{...event,tid:'124'}],now),1)
 assert.equal((await put(a,true,true,false)).data.wallets[0].weekly,1)
 assert.deepEqual(tg.claim(now),[])
 assert.deepEqual(tg.openingWallets(),[])
 assert.equal((await put(a,true,true,true)).status,200)
 assert.equal(tg.enqueueWalletOpenings(address,[{...event,tid:'125'}],now),1)
 now+=300001
 assert.deepEqual(tg.claim(now),[])
 tg.unlink(1)
 assert.equal(tg.walletFollows(1)[0].open_since,null)
 assert.equal(tg.walletFollows(1)[0].weekly,0)
})

test('in-app wallet alerts opt in independently of Telegram; owner isolation and read state',async t=>{
 let now=Date.now()
 const {request,signIn,v3Alerts}=fixture(t,{now:()=>now})
 const a=await signIn('sitealice'),b=await signIn('sitebob'),address='0x888e000c78b8f1aada5b3c99f880794907b76d77'
 const put=(auth,site)=>request('wallet-follows',{method:'POST',auth,body:{address,follow:true,weekly:false,site}})
 assert.equal((await put(a,true)).data.wallets[0].site_since,now)
 assert.deepEqual(v3Alerts.telegram.openingWallets(),[address])
 assert.equal((await request('wallet-follows',{auth:b})).data.wallets.length,0)
 assert.equal((await request('wallet-notifications',{auth:a})).data.unread,0)
 assert.equal((await request('wallet-notifications')).status,401)
 assert.equal((await request('wallet-notifications',{auth:b,method:'POST',body:{action:'read'}})).status,200)
 assert.equal((await put(a,false)).data.wallets[0].site_since,null)
 assert.deepEqual(v3Alerts.telegram.openingWallets(),[])
 assert.equal((await request('follow-orders',{auth:a})).data.leaders.length,0)
 assert.equal((await request('follow-orders',{auth:a,method:'POST',body:{leader:address,wallet:address,coin:'BTC',side:'B',kind:'open',protect:false}})).status,400,'no verified wallet, no registration')
})
