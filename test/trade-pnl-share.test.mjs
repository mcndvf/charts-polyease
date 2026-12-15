import test from 'node:test'
import assert from 'node:assert/strict'
import {positionPnlSnapshot,fillPnlSnapshot,researchPnlSnapshot,spotPnlSnapshot,tradePnlCard,renderTradePnlCard,TRADE_PNL_DEFAULT_VARIANT} from '../public/trade-pnl-share.mjs'
import {displayFills,fillNet} from '../public/fill-display.mjs'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
const address='0x'+'a'.repeat(40),at=1796850000000
const pos={coin:'xyz:XYZ100',side:'short',size:-2,entryPx:100,positionValue:180,unrealizedPnl:20,roe:0.4,leverage:{value:2},account:address}
const closed={coin:'BTC',dir:'Close Long',side:'A',time:at,price:110,size:2,pnl:20,fee:.1,feeToken:'USDC',account:address,oid:1,key:'1'}
const card=(s,o={})=>tradePnlCard(s,o,k=>translate(k,'en'),'en')
test('perpetual share uses existing exchange fields, mark and percent, including signed loss and zero',()=>{
 const s=positionPnlSnapshot(pos,{capturedAt:at})
 assert.equal(s.mark,90);assert.equal(s.roe,40);assert.equal(s.pnl,20);assert.equal(s.side,'short');assert.ok(Object.isFrozen(s))
 assert.match(card(s).text,/ROE \+40\.0%/);assert.match(card(s).text,/Mark price 90/)
 assert.equal(positionPnlSnapshot({...pos,unrealizedPnl:NaN}),null)
 assert.equal(positionPnlSnapshot({...pos,positionValue:null}),null)
 assert.equal(card(positionPnlSnapshot({...pos,unrealizedPnl:0,roe:0})).headline.value,'0.0%')
 assert.equal(card(positionPnlSnapshot({...pos,unrealizedPnl:-20,roe:-.4})).headline.sign,-1)
})
test('closing fills retain exact net, no invented ROE or entry, grouping and reversals explicit',()=>{
 const f=displayFills([closed,{...closed,key:'2',price:120,pnl:30}])[0],s=fillPnlSnapshot(f)
 assert.equal(s.pnl,fillNet(f));assert.equal(s.price,115);assert.equal(s.fillCount,2);assert.equal(s.roe,null)
 assert.equal(card(s).shareable,false);assert.equal(card(s,{amount:true}).shareable,true)
 assert.match(card(s,{amount:true}).text,/\+49\.8 USDC/);assert.match(card(s,{amount:true}).text,/Fills 2/)
 assert.doesNotMatch(card(s,{amount:true}).text,/ROE|Average entry price|Mark price/)
 for(const dir of ['Open Long','Open Short','Buy',''])assert.equal(fillPnlSnapshot({...closed,dir}),null)
 assert.equal(fillPnlSnapshot({...closed,feeToken:'HYPE'}),null)
 assert.equal(fillPnlSnapshot({...closed,pnl:null}),null)
 assert.equal(fillPnlSnapshot({...closed,pnl:.1}).pnl,0)
 assert.equal(fillPnlSnapshot({...closed,pnl:0}).pnl,-.1)
 assert.equal(fillPnlSnapshot({...closed,dir:'Long > Short'}).direction,'多转空')
})
test('wallet and size are opt-in in image and caption and never appear in share URL',()=>{
 const s=positionPnlSnapshot(pos,{capturedAt:at})
 const hidden=card(s),visible=card(s,{amount:true,address:true,size:true})
 assert.ok(!hidden.text.includes(address));assert.ok(!hidden.text.includes('Position size'));assert.ok(!hidden.text.includes('USDC'))
 assert.ok(visible.text.includes(address));assert.ok(visible.text.includes('Position size'));assert.ok(visible.text.includes('+20 USDC'))
 assert.ok(!visible.url.includes(address));assert.equal(new URL(visible.url).searchParams.get('coin'),'xyz:XYZ100')
})
test('public research and spot share use existing data, not an invented ROE or non-USDC quote',()=>{
 const s=researchPnlSnapshot({coin:'BTC',size:-1,entry:100,notional:90,pnl:10,leverage:3},{address,capturedAt:at})
 assert.equal(s.roe,null);assert.equal(s.mark,90);assert.equal(s.research,true);assert.match(card(s,{amount:true}).context,/Wallet research/)
 const spot=spotPnlSnapshot({coin:'@1',marketLabel:'HYPE/USDC',size:2,entryNtl:100,price:55,address,capturedAt:at})
 assert.equal(spot.pnl,10);assert.equal(spot.roe,10);assert.equal(spot.entry,50);assert.equal(spot.mark,55);assert.match(card(spot).title,/HYPE\/USDC/)
 for(const entryNtl of [0,null,NaN])assert.equal(spotPnlSnapshot({coin:'@1',size:2,entryNtl,price:55}),null)
})
test('all supported locales have authored labels',async()=>{
 const keys=['钱包研究','成交记录','现货','当前持仓','平多','平空','多转空','空转多','卖','多','空','成交净盈亏','未实现盈亏','收益率','开仓均价','标记价格','中间价','成交价','成交笔数','持仓数量','数量','成交时间','数据快照','历史数据，不构成交易信号。','显示金额','钱包','分享']
 for(const locale of LOCALES){await loadLocale(locale);for(const k of keys){const result=translate(k,locale);assert.ok(result,locale+':'+k);if(locale!=='en'&&!locale.startsWith('zh')&&!['ROI','Long','Spot','Wallet'].includes(result))assert.notEqual(result,translate(k,'en'),locale+':'+k)}}
})
test('both visual designs paint only projected data, preserve privacy and use the same canvas dimensions',()=>{
 const s=positionPnlSnapshot(pos,{capturedAt:at}),gradient={addColorStop(){}}
 assert.equal(TRADE_PNL_DEFAULT_VARIANT,'B')
 for(const variant of ['A','B']){
  const labels=[],c=new Proxy({fillText(s){labels.push(s)},measureText(s){return {width:s.length*12}},createLinearGradient(){return gradient},createRadialGradient(){return gradient}},{get(o,k){return k in o?o[k]:()=>{}}})
  const canvas={getContext:()=>c},doc={createElement:()=>canvas}
  assert.equal(renderTradePnlCard(card(s),{},doc,variant),canvas)
  assert.ok(labels.includes('+40.0%'));assert.ok(!labels.includes(address));assert.ok(!labels.some(s=>s.includes('USDC')));assert.equal(canvas.width,1200);assert.equal(canvas.height,630)
  const visible=card(s,{amount:true,address:true,size:true});labels.length=0
  renderTradePnlCard(visible,{},doc,variant)
  for(const value of [visible.headline.value,...visible.fields.map(f=>f.value),visible.address,visible.captured,visible.disclaimer])assert.ok(labels.includes(value),value)
  const hiddenFill=card(fillPnlSnapshot(closed));labels.length=0
  renderTradePnlCard(hiddenFill,{},doc,variant)
  assert.ok(labels.includes('—'));assert.ok(!labels.some(v=>v.includes('USDC')))
 }
})
