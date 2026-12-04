import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPositionPriceAlertDraft,parsePositionPriceAlertDraft} from '../public/position-price-alert.mjs'
import {validateExpression} from '../public/v3/rules.mjs'
test('position alert is a confirmed price draft with user-chosen threshold and direction only',()=>{
 for(const coin of ['BTC','xyz:XYZ100'])for(const direction of ['above','below']){
  const link=buildPositionPriceAlertDraft({coin,direction,price:123.45,amount:1000,autoTrade:true})
  const result=parsePositionPriceAlertDraft(link.split('#')[1])
  assert.equal(result.coin,coin)
  assert.deepEqual(result.expression,{op:direction==='above'?'gte':'lte',left:{kind:'close',period:'1m'},right:{kind:'constant',value:123.45}})
  validateExpression(result.expression)
  assert.ok(!link.includes('amount')&&!link.includes('autoTrade'))
 }
 for(const coin of ['@123','BINANCE:BTCUSDT','CBOE:VIX','<script>'])assert.equal(buildPositionPriceAlertDraft({coin,direction:'below',price:1}),null)
 for(const price of [0,-1,NaN,Infinity,undefined])assert.equal(buildPositionPriceAlertDraft({coin:'BTC',direction:'below',price}),null)
 assert.equal(parsePositionPriceAlertDraft('template=position-price&market=BTC&period=1m&direction=above&price=1&price=2'),null)
})
