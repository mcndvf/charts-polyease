import test from 'node:test'
import assert from 'node:assert/strict'
import * as v from 'valibot'
import {OrderRequest,ModifyRequest} from '@nktkas/hyperliquid/api/exchange'
import {planClose,planTpsl,planProtectionChanges,executeProtectionReplacement,estimatePositionPnl,planCancel,planModify,verifiedLimitOrder,amendableLimitOrder,snapChartLimitPrice,formatPrice,formatSize,builderConfig,assetsFromMeta,describeIntent,executeIntent,parseExchangeResult} from '../public/hl-exchange.mjs'
const sig={r:'0x'+'1'.repeat(64),s:'0x'+'2'.repeat(64),v:27}
const req=a=>({action:a.action,nonce:Date.now(),signature:sig,...(a.vaultAddress?{vaultAddress:a.vaultAddress}:{})})
const btc={index:0,szDecimals:5}
const long={account:'0x'+'a'.repeat(40),name:null,coin:'BTC',size:0.5,dex:''}
const short={...long,size:-2}
test('price and size formatting follow exchange rules',()=>{
  assert.equal(formatPrice(123456.789,5),'123457')
  assert.equal(formatPrice(1234.5678,5),'1234.6')
  assert.equal(formatPrice(0.123456789,2),'0.1235')
  assert.equal(formatSize(0.123456789,5),'0.12345')
  assert.throws(()=>formatSize(0.000001,5))
  assert.throws(()=>formatPrice(-1,2))
})
test('close plans reduce-only IOC on the right side and validates against SDK schema',()=>{
  const c=planClose({position:long,asset:btc,mark:60000})
  const o=c.action.orders[0]
  assert.equal(o.b,false);assert.equal(o.r,true);assert.equal(o.s,'0.5');assert.deepEqual(o.t,{limit:{tif:'Ioc'}})
  assert.ok(Number(o.p)<60000)
  v.parse(OrderRequest,req(c))
  const s=planClose({position:short,asset:btc,mark:60000,fraction:0.5})
  assert.equal(s.action.orders[0].b,true);assert.equal(s.action.orders[0].s,'1');assert.ok(Number(s.action.orders[0].p)>60000)
  v.parse(OrderRequest,req(s))
})
test('tp/sl sides, grouping and schema',()=>{
  const t=planTpsl({position:long,asset:btc,mark:60000,tp:66000,sl:57000})
  assert.equal(t.action.grouping,'positionTpsl');assert.equal(t.action.orders.length,2)
  v.parse(OrderRequest,req(t))
  assert.throws(()=>planTpsl({position:long,asset:btc,mark:60000,tp:59000}),/tp_wrong_side/)
  assert.throws(()=>planTpsl({position:short,asset:btc,mark:60000,sl:59000}),/sl_wrong_side/)
  assert.throws(()=>planTpsl({position:long,asset:btc,mark:60000}),/no_trigger/)
  const s=planTpsl({position:short,asset:btc,mark:60000,tp:55000,sl:63000});v.parse(OrderRequest,req(s))
})
test('sub-accounts use vaultAddress, HIP-3 and missing assets are refused',()=>{
  const sub={...long,name:'bot'}
  assert.equal(planClose({position:sub,asset:btc,mark:1}).vaultAddress,sub.account)
  assert.equal(planClose({position:long,asset:btc,mark:1}).vaultAddress,undefined)
  assert.throws(()=>planClose({position:{...long,dex:'xyz'},asset:btc,mark:1}),/dex_unsupported/)
  assert.throws(()=>planClose({position:long,asset:null,mark:1}),/asset_unavailable/)
  assert.throws(()=>planClose({position:long,asset:btc,mark:60000,slippage:0.5}),/invalid_slippage/)
})
test('builder fee is opt-in, capped and schema-valid',()=>{
  assert.equal(builderConfig({}),null)
  assert.equal(builderConfig({address:'0x'+'B'.repeat(40),fee:101}),null)
  const b=builderConfig({address:'0x'+'B'.repeat(40),fee:10});assert.deepEqual(b,{b:'0x'+'b'.repeat(40),f:10})
  v.parse(OrderRequest,req(planClose({position:long,asset:btc,mark:60000,builder:b})))
})
test('cancel plan and meta mapping',()=>{
  const assets=assetsFromMeta({universe:[{name:'BTC',szDecimals:5},{name:'DEAD',szDecimals:1,isDelisted:true},{name:'ETH',szDecimals:4}]})
  assert.deepEqual(Object.keys(assets),['BTC','ETH']);assert.equal(assets.ETH.index,2)
  const c=planCancel({orders:[{account:long.account,name:null,coin:'ETH',oid:7}],assets})
  assert.deepEqual(c.action,{type:'cancel',cancels:[{a:2,o:7}]})
  assert.throws(()=>planCancel({orders:[{account:'x',coin:'BTC',oid:1},{account:'y',coin:'BTC',oid:2}],assets}),/mixed_accounts/)
})
test('executor needs explicit confirmation and reports exchange errors',async()=>{
  const intent=planClose({position:long,asset:btc,mark:60000})
  let calls=0
  const client={order:async()=>{calls++;return {status:'ok',response:{data:{statuses:[{error:'Order could not immediately match'}]}}}}}
  await assert.rejects(()=>executeIntent(intent,client,{}),/confirmation_required/);assert.equal(calls,0)
  const r=await executeIntent(intent,client,{confirmed:true})
  assert.equal(calls,1);assert.equal(r.ok,false);assert.match(r.errors[0],/could not/)
  assert.equal(parseExchangeResult({status:'err',response:'bad'}).ok,false)
  assert.ok(describeIntent(intent).length>=3)
})
import {planOpen,builderUsable,MIN_NOTIONAL} from '../public/hl-exchange.mjs'
test('open plans IOC entry with optional attached tp/sl and validates schema',()=>{
  const account={address:'0x'+'a'.repeat(40),name:null}
  const o=planOpen({account,asset:btc,coin:'BTC',side:'long',notional:100,mark:60000})
  assert.equal(o.action.grouping,'na');assert.equal(o.action.orders[0].b,true);assert.equal(o.action.orders[0].r,false);assert.equal(o.action.orders[0].s,'0.00166')
  assert.ok(Number(o.action.orders[0].p)>60000);v.parse(OrderRequest,req(o))
  const s=planOpen({account:{...account,name:'sub'},asset:btc,coin:'BTC',side:'short',notional:200,mark:60000,tp:55000,sl:62000,builder:{b:'0x'+'b'.repeat(40),f:10}})
  assert.equal(s.action.grouping,'normalTpsl');assert.equal(s.action.orders.length,3);assert.equal(s.vaultAddress,account.address)
  assert.ok(s.action.orders.slice(1).every(x=>x.r&&x.b===true&&x.s===s.action.orders[0].s));v.parse(OrderRequest,req(s))
  assert.throws(()=>planOpen({account,asset:btc,coin:'BTC',side:'long',notional:MIN_NOTIONAL-1,mark:60000}),/notional_too_small/)
  assert.throws(()=>planOpen({account,asset:btc,coin:'BTC',side:'long',notional:100,mark:60000,tp:59000}),/tp_wrong_side/)
  assert.throws(()=>planOpen({account,asset:btc,coin:'BTC',side:'up',notional:100,mark:60000}),/invalid_side/)
  assert.ok(describeIntent(s).some(([k])=>k==='builder fee'))
})
test('builder is attached only when funded; approval detected from on-chain max',()=>{
  const b={b:'0x'+'b'.repeat(40),f:10}
  assert.deepEqual(builderUsable({builder:null}),{use:false,reason:'disabled'})
  assert.equal(builderUsable({builder:b,builderEquity:99}).reason,'builder_unfunded')
  assert.deepEqual(builderUsable({builder:b,builderEquity:150,approvedMax:0}),{use:true,needsApproval:true})
  assert.deepEqual(builderUsable({builder:b,builderEquity:150,approvedMax:10}),{use:true,needsApproval:false})
})

import {tradeCapacity,checkOpenCapacity} from '../public/hl-exchange.mjs'
test('trade capacity uses side-specific exchange margin and size, rejects invalid and mismatched snapshots',()=>{
 const account=long.account,coin='BTC',raw={user:account,coin,leverage:{type:'cross',value:5},markPx:'100',maxTradeSzs:['2','0.4'],availableToTrade:['30','50']}
 const cap=tradeCapacity(raw,{account,coin,slippage:.01})
 assert.deepEqual(cap.max,[148.22,39.52])
 assert.equal(checkOpenCapacity(cap,'long',100),148.22)
 assert.throws(()=>checkOpenCapacity(cap,'short',50),/insufficient_balance/)
 assert.throws(()=>tradeCapacity({...raw,user:'0x'+'b'.repeat(40)},{account,coin}),/capacity_unavailable/)
 assert.throws(()=>tradeCapacity({...raw,maxTradeSzs:['','2']},{account,coin}),/capacity_unavailable/)
 const zero=tradeCapacity({...raw,availableToTrade:['0','0']},{account,coin})
 assert.deepEqual(zero.max,[0,0]);assert.throws(()=>checkOpenCapacity(zero,'long',10),/insufficient_balance/)
 const intent=planOpen({account:{address:account,name:null},asset:btc,coin,side:'long',notional:100,mark:cap.mark})
 assert.equal(checkOpenCapacity(cap,'long',100,intent),148.22)
 assert.throws(()=>checkOpenCapacity({...cap,sizes:[.5,.5]},'long',100,intent),/insufficient_balance/)
})

import {perpDexIndex,isPerpTradeCoin} from '../public/hl-exchange.mjs'
test('HIP-3 asset IDs preserve dex slots and delisted asset slots; orders, closes, triggers and cancels retain exact IDs',()=>{
 const dexes=[null,{name:'xyz'},null,{name:'flx'}]
 const index=perpDexIndex(dexes,'flx')
 assert.equal(index,3)
 assert.throws(()=>perpDexIndex(dexes,'missing'),/asset_unavailable/)
 assert.throws(()=>perpDexIndex([null,{name:'flx'},{name:'flx'}],'flx'),/asset_unavailable/)
 const assets=assetsFromMeta({universe:[{name:'flx:OLD',szDecimals:2,isDelisted:true},{name:'xyz:WRONG',szDecimals:2},{name:'flx:TEST',szDecimals:3}]},{dex:'flx',dexIndex:index})
 const asset=assets['flx:TEST'],account={address:long.account,name:'desk'},position={...long,account:account.address,name:account.name,coin:'flx:TEST',dex:'flx',size:-2},builder={b:'0x'+'b'.repeat(40),f:10}
 assert.equal(asset.index,130002);assert.equal(Object.keys(assets).length,1)
 const o=planOpen({account,coin:position.coin,asset,side:'short',notional:100,mark:50,tp:40,sl:60,builder})
 assert.equal(o.action.orders.length,3);assert.ok(o.action.orders.every(x=>x.a===130002));assert.equal(o.vaultAddress,account.address);assert.deepEqual(o.action.builder,builder);v.parse(OrderRequest,req(o))
 const close=planClose({position,asset,mark:50,fraction:.25,builder});assert.equal(close.action.orders[0].a,130002);assert.equal(close.action.orders[0].b,true);assert.equal(close.action.orders[0].r,true);assert.equal(close.action.orders[0].s,'0.5');v.parse(OrderRequest,req(close))
 const t=planTpsl({position,asset,mark:50,tp:40,sl:60,builder});assert.ok(t.action.orders.every(x=>x.a===130002&&x.r));v.parse(OrderRequest,req(t))
 assert.deepEqual(planCancel({orders:[{...position,oid:42}],assets}).action.cancels,[{a:130002,o:42}])
 assert.throws(()=>planOpen({account,coin:'flx:TEST',asset:btc,side:'long',notional:50,mark:50}),/dex_unsupported/)
 assert.throws(()=>planClose({position:{...position,dex:'xyz'},asset,mark:50}),/dex_unsupported/)
 assert.throws(()=>planOpen({account,coin:'@123',asset,side:'long',notional:50,mark:50}),/asset_unavailable/)
 assert.equal(isPerpTradeCoin('PURR/USDC'),false)
 const cap=tradeCapacity({user:account.address,coin:position.coin,markPx:'50',leverage:{type:'isolated',value:3},maxTradeSzs:['1','2'],availableToTrade:['100','100']},{account:account.address,coin:position.coin,slippage:.01})
 assert.deepEqual(cap.max,[49.26,98.52]);assert.throws(()=>checkOpenCapacity(cap,'long',50),/insufficient_balance/)
})

import {minimumOpenNotional,defaultOpenNotional} from '../public/hl-exchange.mjs'
test('SKHX actual price/size precision exposes executable minimum without silently increasing requested amount',()=>{
 const account={address:long.account,name:null},coin='xyz:SKHX',asset={index:110022,coin,dex:'xyz',szDecimals:3},mark=777.91
 const args={account,coin,asset,mark,side:'long'}
 assert.throws(()=>planOpen({...args,notional:10}),/notional_too_small/)
 const min=minimumOpenNotional(mark,3)
 assert.equal(min,10.12)
 assert.throws(()=>planOpen({...args,notional:10.11}),/notional_too_small/)
 const intent=planOpen({...args,notional:min})
 assert.equal(intent.summary.size,'0.013')
 assert.ok(intent.summary.notional>=10&&intent.summary.notional<=min)
 assert.equal(minimumOpenNotional(60000,5),10.2)
 assert.equal(minimumOpenNotional(100,2),10)
 assert.throws(()=>minimumOpenNotional(0,3),/invalid_size/)
 assert.equal(defaultOpenNotional({minimum:min,max:[21.55,20],available:[21.55,20]}),21.55)
 assert.equal(defaultOpenNotional({minimum:min,max:[9,8],available:[9,8]}),null)
 assert.equal(defaultOpenNotional({minimum:min,max:[212,210],available:[100,100]}),50)
 assert.equal(defaultOpenNotional(null),null)
})


test('default order amount is capped by unleveraged available collateral for each market, rounded down',()=>{
 const user=long.account
 for(const [coin,leverage,mark,size,precision] of [['INIT',3,0.13837,467,0],['xyz:SKHX',10,777.47,.277,3],['xyz:SOXS',10,59.473,3.6,1],['BTC',20,60548.7,.00711,5]]){
  const cap=tradeCapacity({user,coin,markPx:String(mark),leverage:{type:'cross',value:leverage},maxTradeSzs:[String(size),String(size)],availableToTrade:['21.549623','21.549623']},{account:user,coin})
  cap.minimum=minimumOpenNotional(mark,precision)
  assert.ok(cap.max[0]>50)
  assert.equal(defaultOpenNotional(cap),21.54)
  assert.doesNotThrow(()=>checkOpenCapacity(cap,'long',50))
 }
 assert.equal(defaultOpenNotional({minimum:10.13,max:[100,100],available:[9,9]}),null)
 assert.equal(defaultOpenNotional({minimum:10.13,max:[100,12],available:[20,5]}),20)
 assert.equal(defaultOpenNotional({minimum:10.13,max:[100,100]}),null)
})

import {planLeverage,executeLeverage,estimatedMargin} from '../public/hl-exchange.mjs'
import {UpdateLeverageRequest} from '@nktkas/hyperliquid/api/exchange'
test('leverage action enforces market limits, isolated-only metadata and subaccount identity',async()=>{
 const account={address:long.account,name:null},sub={address:'0x'+'b'.repeat(40),name:'Desk'}
 const asset=assetsFromMeta({universe:[{name:'BTC',szDecimals:5,maxLeverage:40}]}).BTC
 const dex=assetsFromMeta({universe:[{name:'xyz:SKHX',szDecimals:3,maxLeverage:10,marginMode:'noCross'}]},{dex:'xyz',dexIndex:1})['xyz:SKHX']
 const a=planLeverage({account,coin:'BTC',asset,leverage:20,mode:'cross'})
 const b=planLeverage({account:sub,coin:'xyz:SKHX',asset:dex,leverage:5,mode:'isolated'})
 assert.deepEqual(a.action,{type:'updateLeverage',asset:0,isCross:true,leverage:20});assert.equal(a.vaultAddress,undefined)
 assert.deepEqual(b.action,{type:'updateLeverage',asset:110000,isCross:false,leverage:5});assert.equal(b.vaultAddress,sub.address)
 v.parse(UpdateLeverageRequest,req(a));v.parse(UpdateLeverageRequest,req(b))
 assert.throws(()=>planLeverage({account:sub,coin:'xyz:SKHX',asset:dex,leverage:5,mode:'cross'}),/invalid_margin_mode/)
 assert.throws(()=>planLeverage({account,coin:'BTC',asset,leverage:41,mode:'cross'}),/invalid_leverage/)
 assert.throws(()=>planLeverage({account,coin:'BTC',asset,leverage:1.5,mode:'cross'}),/invalid_leverage/)
 const calls=[],client={updateLeverage:async(...args)=>{calls.push(args);return {status:'ok',response:{type:'default'}}}}
 await assert.rejects(()=>executeLeverage(b,client),/confirmation_required/);assert.equal(calls.length,0)
 await executeLeverage(b,client,{confirmed:true});assert.deepEqual(calls,[[{asset:110000,isCross:false,leverage:5},{vaultAddress:sub.address}]])
 await assert.rejects(()=>executeLeverage(a,{updateLeverage:async()=>({status:'err',response:'rejected'})},{confirmed:true}),/rejected/)
 assert.equal(estimatedMargin(21.54,10),2.154);assert.equal(estimatedMargin(null,10),null)
})

test('full position price P&L uses signed size and entry, not mark or leverage',()=>{
 const p={size:-0.00041,entryPx:60629}
 assert.ok(Math.abs(estimatePositionPnl(p,60600)-0.01189)<1e-10)
 assert.ok(Math.abs(estimatePositionPnl(p,60700)+0.02911)<1e-10)
 assert.equal(estimatePositionPnl({size:2,entryPx:100},110),20)
 assert.equal(estimatePositionPnl({size:2,entryPx:100},90),-20)
 assert.equal(estimatePositionPnl(p,60629),0)
 assert.equal(estimatePositionPnl({...p,entryPx:null},60600),null)
 assert.equal(estimatePositionPnl(p,NaN),null)
 assert.equal(estimatePositionPnl(p,0),null)
})

test('TP/SL replacement only cancels exact changed whole-position order and retains size-zero position grouping',async()=>{
 const p={...short,name:'Swing'}
 const tp={account:p.account,name:p.name,coin:p.coin,dex:p.dex,side:'B',oid:7,triggerPx:58000,positionTpsl:true,orderType:'Take Profit Market'}
 const sl={...tp,oid:8,triggerPx:62000,orderType:'Stop Market'}
 const intent=planProtectionChanges({position:p,asset:btc,mark:60000,changes:{tp:57000},existing:{tp:[tp],sl:[sl]}})
 assert.deepEqual(intent.replacements.map(x=>[x.kind,x.oid,x.oldPrice]),[['tp',7,58000]])
 assert.equal(intent.action.orders.length,1);assert.equal(intent.action.orders[0].s,'0');assert.equal(intent.action.grouping,'positionTpsl')
 v.parse(OrderRequest,req(intent))
 const calls=[],client={cancel:async(a,o)=>{calls.push(['cancel',a,o]);return {status:'ok',response:{data:{statuses:['success']}}}},order:async(a,o)=>{calls.push(['order',a,o]);return {status:'ok',response:{data:{statuses:[{resting:{oid:12}}]}}}}}
 const res=await executeProtectionReplacement(intent,client,{confirmed:true,recheck:async r=>calls.push(['recheck',r.oid])})
 assert.equal(res.ok,true);assert.deepEqual(calls.map(x=>x[0]),['recheck','cancel','order'])
 assert.equal(calls[1][1].cancels[0].o,7);assert.equal(calls[2][1].grouping,'positionTpsl');assert.equal(calls[2][2].vaultAddress,p.account)
 assert.throws(()=>planProtectionChanges({position:p,asset:btc,mark:60000,changes:{tp:58000.001},existing:{tp:[tp],sl:[sl]}}),/no_new_trigger/)
 assert.throws(()=>planProtectionChanges({position:p,asset:btc,mark:60000,changes:{tp:57000},existing:{tp:[tp,{...tp,oid:9}]}}),/ambiguous_protection/)
 assert.throws(()=>planProtectionChanges({position:p,asset:btc,mark:60000,changes:{tp:57000},existing:{tp:[{...tp,orderType:'Take Profit Limit'}]}}),/ambiguous_protection/)
 let sent=false
 await assert.rejects(executeProtectionReplacement(intent,{cancel:async()=>({status:'ok',response:{data:{statuses:[{error:'not found'}]}}}),order:async()=>{sent=true}},{confirmed:true}),/protection_replace_incomplete/)
 assert.equal(sent,false)
 await assert.rejects(executeProtectionReplacement(intent,{cancel:async()=>{throw Error('must not cancel')}},{confirmed:false}),/confirmation_required/)
})

test('GTC limit orders preserve exact user price, size at limit and SDK validity',async()=>{
 const account={address:long.account,name:'sub'},args={account,asset:btc,coin:'BTC',side:'long',notional:120,mark:60000,orderMode:'limit',limitPrice:50000}
 const intent=planOpen(args)
 assert.deepEqual(intent.action.orders,[{a:0,b:true,p:'50000',s:'0.0024',r:false,t:{limit:{tif:'Gtc'}}}])
 assert.ok(Math.abs(intent.summary.notional-120)<1e-9)
 assert.equal(intent.vaultAddress,account.address)
 v.parse(OrderRequest,req(intent))
 const sell=planOpen({...args,side:'short',limitPrice:75000})
 assert.equal(sell.action.orders[0].b,false);assert.equal(sell.action.orders[0].p,'75000')
 assert.throws(()=>planOpen({...args,limitPrice:50000.1}),/invalid_price/)
 assert.throws(()=>planOpen({...args,limitPrice:0}),/invalid_price/)
 assert.throws(()=>planOpen({...args,tp:70000}),/limit_attached_triggers/)
 const low=planOpen({...args,coin:'TEST',asset:{index:1,szDecimals:0},limitPrice:0.001234,mark:0.0013})
 assert.equal(low.action.orders[0].p,'0.001234')
 let sent
 const result=await executeIntent(intent,{order:async(action,opts)=>{sent={action,opts};return {status:'ok',response:{data:{statuses:[{resting:{oid:123}}]}}}}},{confirmed:true})
 assert.deepEqual(sent.action,intent.action.type==='order'?{orders:intent.action.orders,grouping:'na'}:null)
 assert.equal(sent.opts.vaultAddress,account.address)
 assert.equal(result.statuses[0].resting.oid,123)
 const market=planOpen({...args,orderMode:'market'})
 assert.equal(market.action.orders[0].t.limit.tif,'Ioc')
})


test('modify a live limit order through the native SDK action without cancel/recreate',async()=>{
 const order={account:long.account,name:'desk',coin:'BTC',dex:'',oid:42,side:'A',price:60000,size:.002,orderType:'Limit',trigger:false,positionTpsl:false,reduceOnly:true}
 const raw={status:'order',order:{status:'open',order:{coin:'BTC',oid:42,side:'A',limitPx:'60000',sz:'0.002',orderType:'Limit',isTrigger:false,isPositionTpsl:false,children:[],reduceOnly:true,tif:'Alo',cloid:null}}}
 assert.ok(amendableLimitOrder(order))
 const verified=verifiedLimitOrder(order,raw)
 const intent=planModify({order:verified,asset:btc,price:61000,size:.0015})
 assert.deepEqual(intent.action,{type:'modify',oid:42,order:{a:0,b:false,p:'61000',s:'0.0015',r:true,t:{limit:{tif:'Alo'}}}})
 assert.equal(intent.vaultAddress,order.account)
 v.parse(ModifyRequest,req(intent))
 assert.equal(planModify({order:verified,asset:btc,price:60000,size:.002}),null)
 assert.throws(()=>planModify({order:verified,asset:btc,price:61000.1,size:.002}),/invalid_price/)
 assert.throws(()=>planModify({order:verified,asset:btc,price:61000,size:.001501}),/invalid_size/)
 assert.throws(()=>verifiedLimitOrder(order,{...raw,order:{...raw.order,status:'filled'}}),/order_changed/)
 assert.throws(()=>verifiedLimitOrder(order,{...raw,order:{...raw.order,order:{...raw.order.order,sz:'0.001'}}}),/order_changed/)
 assert.throws(()=>verifiedLimitOrder(order,{...raw,order:{...raw.order,order:{...raw.order.order,children:[{}]}}}),/order_changed/)
 assert.throws(()=>verifiedLimitOrder(order,{...raw,order:{...raw.order,order:{...raw.order.order,tif:'Ioc'}}}),/order_changed/)
 let calls=0
 const client={modify:async(params,opts)=>{calls++;assert.deepEqual(params,{oid:42,order:intent.action.order});assert.equal(opts.vaultAddress,order.account);return {status:'ok',response:{type:'default'}}},cancel:()=>assert.fail('must not cancel'),order:()=>assert.fail('must not create another order')}
 await assert.rejects(executeIntent(intent,client,{confirmed:false}),/confirmation_required/)
 assert.equal(calls,0)
 assert.equal((await executeIntent(intent,client,{confirmed:true})).ok,true)
 assert.equal(calls,1)
})

test('quick limit mode uses limit price for quantity and capacity without mutating the market snapshot',async()=>{
 const {orderModeCapacity,referenceLimitPrice}=await import('../public/quick-trade.mjs')
 const cap={mark:100,szDecimals:2,max:[98,49],sizes:[1,.5],available:[100,50],buffer:1.012,minimum:10,leverage:5}
 assert.equal(referenceLimitPrice(cap),'100')
 assert.equal(orderModeCapacity(cap,'market','99'),cap)
 const limit=orderModeCapacity(cap,'limit','50')
 assert.equal(limit.quantityPrice,50)
 assert.ok(limit.max[0]<cap.max[0])
 assert.equal(cap.mark,100)
 assert.equal(orderModeCapacity(cap,'limit','99.123456'),null)
})


test('chart drag snaps approximate price to exact exchange precision, including small prices',()=>{
 assert.equal(snapChartLimitPrice(60000.348,5),60000)
 assert.equal(snapChartLimitPrice(99.123456,2),99.123)
 assert.equal(snapChartLimitPrice(.00123456,0),.001235)
 assert.equal(snapChartLimitPrice(.000123456,0),.000123)
 assert.throws(()=>snapChartLimitPrice(0,5),/invalid_price/)
 assert.throws(()=>snapChartLimitPrice(.000001,5),/invalid_price/)
 const order={account:long.account,name:null,coin:'BTC',dex:'',oid:42,side:'B',price:60000,size:.01,orderType:'Limit',trigger:false,positionTpsl:false,reduceOnly:false,tif:'Gtc'}
 const intent=planModify({order,asset:btc,price:snapChartLimitPrice(59500.48,5),size:order.size})
 assert.equal(intent.action.order.s,'0.01')
 assert.equal(intent.action.order.p,'59500')
 v.parse(ModifyRequest,req(intent))
})
