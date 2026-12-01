import test from 'node:test'
import assert from 'node:assert/strict'
import {mountConnection} from '../public/workspace-connection.mjs'

const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40)
const identity={address:A,binding:'valid',authType:'wallet'}
function node(){return {dataset:{},classList:{toggle(){}},open:false,querySelector(){return null},setAttribute(){},replaceChildren(){},append(){},showModal(){this.open=true},close(){this.open=false}}}
async function fixture(t){
 const original=new Map(),elements=new Map(),events=new Map(),listeners=new Map(),sessions=[],requests=[]
 let sleeping=false,server=identity,accounts=[A],switched=[],readCount=0,clock=100000,sessionDenied=false
 const provider={request:async({method})=>{assert.equal(method,'eth_accounts');readCount++;return accounts},on:(event,fn)=>listeners.set(event,fn),removeListener:(event,fn)=>{if(listeners.get(event)===fn)listeners.delete(event)}}
 const globals={
  document:{getElementById:id=>id.startsWith('personal-trades-')?null:(elements.has(id)?elements.get(id):(elements.set(id,node()),elements.get(id))),querySelector:()=>null,createElement:node,createElementNS:node},
  window:{dispatchEvent(){}},location:{href:'https://chats.polyease.app/'},sessionStorage:{getItem:()=> 'test-wallet'},
  addEventListener:(event,fn)=>events.set(event,fn),matchMedia:()=>({matches:false}),
  fetch:async(url)=>{requests.push(url);if(url==='/account/api/session'){if(sessionDenied)return new Response(JSON.stringify({error:'rate_limited'}),{status:429,headers:{'Retry-After':'30'}});return new Response(JSON.stringify(server??{error:'sign_in_required'}),{status:server?200:401})};return new Response('{}')}
 }
 for(const [k,v] of Object.entries(globals)){original.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value:v,writable:true,configurable:true})}
 t.after(()=>{for(const [k,d] of original){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]}})
 const wallets={subscribeWallets(){},configureWalletConnect(){},walletChoices:()=>[{id:'test-wallet'}],resolveWallet:async()=>provider,switchWalletSession:async(_p,a,_c,request,previous,options)=>{switched.push({a,options});await request('logout','POST',undefined,previous);return options.disconnected?null:{...identity,address:a[0],binding:'new'}},referralProvider:async address=>accounts[0]===address?provider:null}
 const c=mountConnection({isConnected:()=>true,connectMarket(){},disconnectMarket(){},flush(){},notice(){},onSession:a=>sessions.push(a),isSleeping:()=>sleeping,now:()=>clock,loadWalletModule:async()=>wallets})
 await c.restore()
 return {c,sessions,requests,switched,listeners,provider,get reads(){return readCount},sleep(){sleeping=true;c.pause()},async wake(){sleeping=false;await c.restore()},setAccounts:a=>{accounts=a},expire(){server=null},deny(){sessionDenied=true},allow(){sessionDenied=false},advance(ms){clock+=ms},emit:event=>listeners.get(event)?.(accounts),focus:()=>events.get('focus')(),get button(){return elements.get('connect')}}
}

test('idle disconnect and delayed provider events do not log out; wake restores same identity',async t=>{
 const f=await fixture(t);assert.equal(f.c.identity.address,A);const delayed=f.listeners.get('disconnect')
 f.sleep();f.emit('disconnect');delayed();assert.equal(f.c.identity.address,A)
 const reads=f.reads;await f.wake();delayed()
 assert.equal(f.reads,reads+1);assert.equal(f.c.identity.address,A);assert.equal(f.sessions.at(-1),A);assert.equal(f.button.dataset.wallet,'true');assert.equal(f.switched.length,0);assert.ok(!f.requests.includes('/account/api/logout'));assert.ok(f.listeners.has('disconnect'))
})
test('temporarily empty provider on wake keeps valid read-only identity; later restoration reattaches',async t=>{
 const f=await fixture(t);f.sleep();f.setAccounts([]);await f.wake()
 assert.equal(f.c.identity.address,A);assert.equal(f.sessions.at(-1),A);assert.equal(await f.c.signer(),null);assert.equal(f.switched.length,0)
 f.emit('disconnect');f.emit('accountsChanged');assert.equal(f.c.identity.address,A)
 f.setAccounts([A]);f.emit('accountsChanged');assert.ok(f.listeners.has('disconnect'));assert.equal((await f.c.signer()).address,A)
 f.emit('disconnect');await new Promise(r=>setImmediate(r));assert.equal(f.c.identity,null)
})
test('different selected wallet during sleep uses existing identity switch',async t=>{
 const f=await fixture(t);f.sleep();f.setAccounts([B]);await f.wake()
 assert.equal(f.switched.length,1);assert.equal(f.c.identity.address,B);assert.equal(f.sessions.at(-1),B)
})
test('expired server authentication still clears the identity on wake',async t=>{
 const f=await fixture(t);f.sleep();f.expire();await f.wake()
 assert.equal(f.c.identity,null);assert.equal(f.sessions.at(-1),null);assert.equal(f.button.dataset.wallet,'false')
})
test('normal awake disconnect still ends the session',async t=>{
 const f=await fixture(t);f.emit('disconnect');await new Promise(r=>setImmediate(r))
 assert.equal(f.switched.length,1);assert.equal(f.c.identity,null);assert.ok(f.requests.includes('/account/api/logout'))
})

test('session rate limit suppresses repeated focus and forced restore until Retry-After without logging out',async t=>{
 const f=await fixture(t);const count=()=>f.requests.filter(x=>x==='/account/api/session').length;
 const before=count();f.deny();await f.c.restore();assert.equal(count(),before+1);assert.equal(f.c.identity.address,A);
 for(let i=0;i<10;i++){f.focus();await f.c.restore()}
 assert.equal(count(),before+1);f.advance(29999);await f.c.restore();assert.equal(count(),before+1);
 f.allow();f.advance(1);await f.c.restore();assert.equal(count(),before+2);assert.equal(f.c.identity.address,A);
 f.expire();await f.c.restore();assert.equal(f.c.identity,null);
});
