import test from 'node:test'
import assert from 'node:assert/strict'
import {createAccountFeed,equityBasis,liveEquity,accountDisplaySnapshot} from '../public/hl-account.mjs'

const master='0x'+'a'.repeat(40),t0=1800000000000
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const until=async f=>{const end=Date.now()+3000;while(!f()){if(Date.now()>end)throw Error('timeout');await wait(5)}}
const shared=(total,at,spot=[])=>({mode:'unifiedAccount',spotAt:at,usdc:{total,hold:0},spot})
const anchored=(a,value,at)=>({...a,portfolio:{value,at},portfolioBasis:equityBasis(a)})

test('unified equity follows the live USDC total without counting unrealized PnL twice',()=>{
 const a=anchored(shared(1000,t0),1000,t0)
 assert.deepEqual(liveEquity({...a,spotAt:t0+5000,usdc:{total:1012.5,hold:0},positions:[{unrealizedPnl:12.5}]}),{value:1012.5,at:t0+5000})
})
test('separate accounts follow every venue account value plus spot USDC',()=>{
 const a=anchored({mode:'disabled',spotAt:t0,positionAt:t0,usdc:{total:10,hold:0},spot:[],venueSummaries:{'':{accountValue:100,at:t0},xyz:{accountValue:50,at:t0}}},160,t0)
 assert.deepEqual(liveEquity({...a,spotAt:t0+2000,positionAt:t0+1000,venueSummaries:{'':{accountValue:90,at:t0},xyz:{accountValue:65,at:t0}}}),{value:165,at:t0+1000})
 // A venue missing from the first pairing is not profit.
 assert.equal(liveEquity({...a,positionAt:t0+1000,venueSummaries:{...a.venueSummaries,abc:{accountValue:40,at:t0}}}).value,160)
})
test('other tokens stay in equity; trading them falls back to the exchange snapshot',()=>{
 const hype=n=>[{coin:'HYPE',total:n}],a=anchored(shared(1000,t0,hype(10)),1500,t0)
 assert.equal(liveEquity({...a,spotAt:t0+1000,usdc:{total:1003,hold:0}}).value,1503)
 assert.deepEqual(liveEquity({...a,spotAt:t0+1000,usdc:{total:500,hold:0},spot:hype(20)}),{value:1500,at:t0})
})
test('an unconfirmed account mode or failed balance keeps the snapshot',()=>{
 const a=anchored(shared(1000,t0),1000,t0)
 assert.deepEqual(liveEquity({...a,mode:null,spotAt:t0+1000}),{value:1000,at:t0})
 assert.deepEqual(liveEquity({...a,spotError:true,spotAt:t0+1000}),{value:1000,at:t0})
})
test('feed refreshes equity with each live balance push, without extra portfolio reads',async()=>{
 let clock=Date.now()-60000,push,portfolioReads=0,paints=0
 const spotState=total=>({balances:[{coin:'USDC',token:0,total:String(total),hold:'0'}],tokenToAvailableAfterMaintenance:[[0,String(total)]]})
 const feed=createAccountFeed({now:()=>clock,enableEquity:()=>true,onChange:()=>paints++,
  eventFactory:o=>{push=o.onEvent;return {setAddresses(){},healthy:()=>true,close(){}}},
  fetcher:async(_,o)=>{const q=JSON.parse(o.body)
   if(q.type==='subAccounts')return Response.json(null)
   if(q.type==='perpDexs')return Response.json([null])
   if(q.type==='clearinghouseState')return Response.json({time:clock,marginSummary:{accountValue:'0'},assetPositions:[]})
   if(q.type==='spotClearinghouseState')return Response.json(spotState(1000))
   if(q.type==='userAbstraction')return Response.json('unifiedAccount')
   if(q.type==='portfolio'){portfolioReads++;return Response.json([['day',{accountValueHistory:[[clock-86400000,'900'],[clock,'1000']],pnlHistory:[[clock-86400000,'0'],[clock,'100']]}]])}
   return Response.json([])
  }})
 const equity=()=>accountDisplaySnapshot(feed.accounts(),feed.status()).equity
 try{
  feed.setWallet(master);await until(()=>equity()?.value===1000&&feed.accounts()[0].portfolioBasis)
  for(const total of [1010,995,1020]){
   clock+=5000;const before=paints
   push(master,'spotState',{spotState:spotState(total)})
   assert.deepEqual(equity(),{value:total,at:clock});assert.ok(paints>before)
  }
  assert.equal(portfolioReads,1)
 }finally{feed.close()}
})
