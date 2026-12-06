import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createLeaderChartFeeds,trackingPosition,trackingRelation} from '../public/leader-chart.mjs'
const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40)
const makeFeed=(opts={})=>{let master=null;return {opts,get master(){return master},get active(){return !!master},setWallet(a){master=a},pause(){this.paused=true},resume(){this.paused=false}}}
test('leader feeds own a dedicated discovery scope; changing leader does not touch personal feed',async()=>{
 const own=makeFeed();own.setWallet(A)
 const leader=createLeaderChartFeeds({accountFactory:makeFeed,fillFactory:makeFeed})
 leader.setWallet(B);assert.equal(own.master,A);assert.equal(leader.accounts.master,B);assert.equal(leader.fills.master,B)
 let calls=0;const first=await leader.accounts.opts.discoverAccounts(B,async()=>++calls);const next=await leader.fills.opts.discoverAccounts(B,async()=>++calls)
 assert.equal(first,next);assert.equal(calls,1)
 leader.pause();assert.ok(leader.accounts.paused&&leader.fills.paused);assert.equal(own.paused,undefined)
 leader.resume();assert.equal(leader.accounts.paused,false)
 leader.setWallet(A);assert.equal(own.master,A);assert.equal(leader.accounts.master,A)
})
function mock(rows=[],status={},equity=2000){
 const at=Date.now()
 return {active:true,positions:()=>rows,status:()=>({accounts:1,positionReady:1,...status}),accounts:()=>[{address:A,positions:rows,portfolio:equity===null?null:{value:equity,at}}]}
}
test('ratio is gross notional over verified portfolio equity, not margin or leverage',()=>{
 const p=trackingPosition(mock([{size:-3,positionValue:420,marginUsed:42}]),'SOL')
 assert.equal(p.state,'short');assert.equal(p.ratio,21)
 assert.equal(trackingPosition(mock([{size:1,positionValue:420}],{},null),'SOL').ratio,null)
})
test('incomplete or failed discovery cannot be interpreted as flat or as a trading target',()=>{
 const p=trackingPosition(mock([],{positionReady:0}),'SOL')
 assert.equal(p.state,'pending');assert.equal(p.ratio,null)
 assert.equal(trackingRelation(p,trackingPosition(mock([]),'SOL')),'pending')
 assert.equal(trackingPosition(mock([],{catalogError:true}),'SOL').state,'pending')
 assert.equal(trackingPosition(null,'SOL').state,'disconnected')
})
test('same/opposite/unfollowed/mixed/own-only are distinct, no fabricated closed event',()=>{
 const p=(size)=>trackingPosition(mock(size?[{size,positionValue:420}]:[]),'SOL')
 for(const [x,y,want] of [[1,2,'same'],[-1,2,'opposite'],[-1,0,'unfollowed'],[0,1,'ownOnly'],[0,0,'flat']])assert.equal(trackingRelation(p(x),p(y)),want)
 const mixed=trackingPosition(mock([{size:1,positionValue:100},{size:-1,positionValue:100}]),'SOL')
 assert.equal(trackingRelation(mixed,p(1)),'mixed')
})
test('tracking routes separate read-only feed while trade modules keep personal account identity',()=>{
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
 assert.match(app,/if\(!positionResearch\)previewResearchWallet\(addr\)/)
 assert.match(app,/leaderChart\.setWallet\(addr\)/)
 assert.match(app,/if\(!previewAddr\)\{accountFeed\.setWallet\(address\);walletFillFeed\.setWallet\(address\)\}/)
 assert.match(app,/createQuickTrade\(\{t:uiText,accounts:\(\)=>accountFeed\.accounts\(\).*master:\(\)=>sessionAddress/)
 assert.match(app,/allowPreview:\(\)=>!positionResearch/)
 assert.match(app,/function persist\(\) \{\s*if\(positionResearch\)return true/)
 const overlay=app.slice(app.indexOf('function paintLeaderChart('),app.indexOf('function paintWalletMarkers('))
 assert.doesNotMatch(overlay,/accountHub\.(prepare|editLeverage)|exchangeSession|\.signer\(/)
})

import {followPlan,followSettings,adverseDeviation,classifyLeaderFill,followAccount,FOLLOW_DEFAULTS,storedFollowSettings,followStopPercent,followStopPrice} from '../public/leader-chart.mjs'
import {planClose} from '../public/hl-exchange.mjs'
const leader=(state='long',ratio=21)=>({state,ratio,equity:100000,equityAt:Date.now(),positions:[{entryPx:100,size:state==='short'?-210:210}]})
const mine=(size=0,orders=[])=>({size,equity:2000,orders})
test('follow target is a signed position difference; aligned is a no-op',()=>{
 const p=followPlan({leader:leader(),mine:mine(1.2),mark:100})
 assert.ok(Math.abs(p.delta-3)<1e-9);assert.equal(p.action,'open')
 assert.equal(followPlan({leader:leader(),mine:mine(4.2),mark:100}).action,'aligned')
 const reduce=followPlan({leader:leader(),mine:mine(8.4),mark:100})
 assert.equal(reduce.action,'close');assert.equal(reduce.fraction,.5)
 const reverse=followPlan({leader:leader('short'),mine:mine(1),mark:100})
 assert.equal(reverse.side,'short');assert.equal(reverse.target,-4.2);assert.equal(reverse.action,'open')
})
test('adverse versus favorable deviation differs for both directions',()=>{
 assert.equal(adverseDeviation('long',100,98)<0,true)
 assert.equal(adverseDeviation('short',100,102)<0,true)
 // A late entry is flagged for an explicit choice, never silently turned into a resting order.
 const late=followPlan({leader:leader(),mine:mine(),mark:102})
 assert.equal(late.late,true);assert.equal(late.mode,'market');assert.equal(late.price,null)
 const resting=followPlan({leader:leader(),mine:mine(),mark:102,entry:'leader'})
 assert.equal(resting.mode,'limit');assert.equal(resting.price,100)
 assert.equal(followPlan({leader:leader('short'),mine:mine(),mark:102}).mode,'market')
 assert.equal(followPlan({leader:leader('short'),mine:mine(),mark:102}).late,false)
})
test('pending orders and stale equity prevent duplicate or unknown ratio sizing',()=>{
 assert.throws(()=>followPlan({leader:leader(),mine:mine(0,[{}]),mark:100}),/follow_pending_orders/)
 assert.throws(()=>followPlan({leader:{...leader(),equityAt:1},mine:mine(),mark:100}),/follow_equity_unavailable/)
})
test('copy resting reduce-only order cannot open reverse exposure',()=>{
 const order={orderType:'Limit',side:'A',price:101,size:1000,reduceOnly:true}
 const p=followPlan({kind:'order',order,leader:leader(),mine:mine(3),mark:100})
 assert.equal(p.action,'close');assert.equal(p.target,0);assert.equal(p.mode,'limit');assert.equal(p.price,101)
 assert.throws(()=>followPlan({kind:'order',order,leader:leader(),mine:mine(),mark:100}),/no_position/)
 const intent=planClose({position:{account:A,name:null,coin:'BTC',dex:'',size:3},asset:{index:0,szDecimals:3},mark:100,orderMode:'limit',limitPrice:101})
 assert.equal(intent.action.orders[0].r,true);assert.equal(intent.action.orders[0].t.limit.tif,'Gtc')
})
test('historical close is not an opening; cap can turn reversal into reduction',()=>{
 assert.equal(classifyLeaderFill({dir:'Close Long',side:'A'}),null)
 assert.equal(classifyLeaderFill({dir:'Open Short',side:'A'}),'short')
 const p=followPlan({leader:leader('short'),mine:mine(5),mark:100,settings:{maxNotional:100}})
 assert.equal(p.action,'close');assert.equal(p.fraction,.2);assert.equal(p.target,4)
})
test('follow account uses selected account equity, checks freshness and pending orders',()=>{
 const now=Date.now(),a={address:A,positionAt:now,ordersAt:now,positions:[{coin:'BTC',size:2}],orders:[],portfolio:{at:now,value:1000}}
 const f={status:()=>({accounts:1,positionReady:1}),accounts:()=>[a]}
 assert.equal(followAccount(f,A,'BTC',now).equity,1000)
 assert.throws(()=>followAccount(f,B,'BTC',now),/follow_sync_pending/)
 assert.throws(()=>followAccount(f,A,'BTC',now+100000),/follow_sync_pending/)
})

import {readTrackingTabs,rememberTrackingTab,removeTrackingTab,trackingMarketOrder} from '../public/leader-chart.mjs'
import {buildLeaderFollowLink,parseLeaderFollowLink} from '../public/deeplink.mjs'
import {mobileWalletLinks} from '../services/accounts/wallet.mjs'
test('tracking tabs retain at most three public references and never affect the personal workspace',()=>{
 const m=new Map([['charts-v1','my saved layout']]),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
 for(const c of ['a','b','c','d'])rememberTrackingTab(storage,{address:'0x'+c.repeat(40),coins:['BTC','ETH']})
 assert.deepEqual(readTrackingTabs(storage).map(x=>x.address[2]),['d','c','b'])
 removeTrackingTab(storage,'0x'+'c'.repeat(40));assert.equal(readTrackingTabs(storage).length,2)
 assert.equal(m.get('charts-v1'),'my saved layout')
 assert.deepEqual(trackingMarketOrder(['ETH','BTC','SOL'],['ETH','BTC'],['BTC','SOL']),['BTC','ETH','SOL'])
})
test('external phone wallet carries only the public tracking reference, not trade amounts or tokens',()=>{
 const ref={wallet:A,coins:['ETH','BTC'],coin:'BTC',kind:'order',source:A,oid:123}
 const link=buildLeaderFollowLink(ref),q=new URL(link,'https://chats.polyease.app')
 assert.deepEqual(parseLeaderFollowLink(q.search),{...ref,coins:['BTC','ETH']})
 assert.equal(parseLeaderFollowLink(q.search+'&amount=100'),null)
 const links=mobileWalletLinks('https://chats.polyease.app/?token=secret',q.href)
 assert.equal(new URL(links[1].url).searchParams.get('cb_url'),q.href)
 assert.equal(new URL(mobileWalletLinks('https://chats.polyease.app/',q.href+'&token=secret')[1].url).searchParams.get('cb_url'),'https://chats.polyease.app/')
})

test('follow defaults cap leverage at 5x with a stop bounded by liquidation distance; legacy no-cap setting migrates',()=>{
 assert.equal(FOLLOW_DEFAULTS.maxLeverage,5);assert.equal(FOLLOW_DEFAULTS.stopLoss,10)
 assert.equal(followStopPercent(FOLLOW_DEFAULTS,5),10)
 assert.ok(Math.abs(followStopPercent(FOLLOW_DEFAULTS,18)-50/18)<1e-9)
 assert.equal(followStopPercent({...FOLLOW_DEFAULTS,stopLoss:0},5),null)
 assert.equal(followStopPrice('long',100,10),90);assert.ok(Math.abs(followStopPrice('short',100,10)-110)<1e-9)
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
 mem.set('charts.leader.follow.settings.v1',JSON.stringify({mode:'fixed',multiple:1,fixed:20,maxNotional:0,maxLeverage:0,deviation:1}))
 const migrated=storedFollowSettings(storage)
 assert.equal(migrated.maxLeverage,5);assert.equal(migrated.fixed,20);assert.equal(migrated.stopLoss,10)
 mem.set('charts.leader.follow.settings.v2',JSON.stringify({...migrated,maxLeverage:3,stopLoss:0}))
 assert.equal(storedFollowSettings(storage).maxLeverage,3);assert.equal(storedFollowSettings(storage).stopLoss,0)
 assert.throws(()=>followSettings({stopLoss:95}))
})

test('reselecting the same leader preserves in-flight discovery and does not reload account feeds',async()=>{
 const leader=createLeaderChartFeeds({accountFactory:makeFeed,fillFactory:makeFeed});let calls=0
 leader.setWallet(A);const a=await leader.accounts.opts.discoverAccounts(A,async()=>++calls)
 leader.setWallet(A.toUpperCase().replace('0X','0x'));const b=await leader.fills.opts.discoverAccounts(A,async()=>++calls)
 assert.equal(a,b);assert.equal(calls,1)
})
