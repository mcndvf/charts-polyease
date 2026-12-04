import test from 'node:test'
import assert from 'node:assert/strict'
import {rankedPositionMarkets,positionResearchLink,readPositionResearch,applyPositionResearch} from '../public/wallet-research/position-layout.mjs'
import {validGeometry} from '../public/multilayout.mjs'
import {readFileSync} from 'node:fs'
const a='0x888e000c78b8f1aada5b3c99f880794907b76d77'
test('current positions ordered by absolute notional; separate venues; duplicate symbol combined',()=>{
 const p=[{coin:'BTC',size:-1,notional:-20},{coin:'ETH',size:2,notional:10},{coin:'xyz:BTC',size:1,notional:15},{coin:'ETH',size:1,notional:20},{coin:'SOL',size:0,notional:900},{coin:'XYZ',size:1,notional:null}]
 assert.deepEqual(rankedPositionMarkets(p),['ETH','BTC','xyz:BTC'])
})
test('all 1 through 16 chart counts use valid independent candle layouts',()=>{
 for(let n=1;n<=20;n++){
  const coins=Array.from({length:n},(_,i)=>'COIN'+i),s={layout:1,panes:[{coin:'OLD'}]}
  const l=positionResearchLink(a,coins),r=readPositionResearch(new URL(l,'https://test.invalid').search)
  assert.deepEqual(r.coins,coins.slice(0,16))
  assert.ok(applyPositionResearch(s,r,()=>({chart:{type:'candles'},drawingsByMarket:{}})))
  assert.equal(s.layout,Math.min(16,n));assert.equal(s.panes.length,s.layout);assert.ok(validGeometry(s.layout,s.layoutGeometry))
  assert.ok(s.panes.every(p=>p.syncGroup==='none'&&p.period==='1h'&&p.chart.type==='candles'))
 }
 assert.equal(positionResearchLink(a,[]),null)
 assert.equal(readPositionResearch('?research_wallet='+a+'&research_positions=BTC,BTC'),null)
})
test('published wallet 38 holdings launch top sixteen, not recent BTC',()=>{
 const p=JSON.parse(readFileSync(new URL('../public/wallet-research/profiles.json',import.meta.url),'utf8')).wallets[a].positions.data.positions
 const coins=rankedPositionMarkets(p);assert.ok(coins.length>16)
 const html=readFileSync(new URL('../public/wallet-research/'+a+'/index.html',import.meta.url),'utf8')
 const href=html.match(/<a class="primary" href="([^"]+)">/)[1].replaceAll('&amp;','&')
 assert.deepEqual(readPositionResearch(new URL(href,'https://test.invalid').search).coins,coins.slice(0,16))
})
test('exit alert link marks only an opened market as leader-closed',()=>{
 const a='0x'+'c'.repeat(40)
 assert.equal(readPositionResearch('?research_wallet='+a+'&research_positions=BTC,ETH&leader_closed=ETH').closed,'ETH')
 assert.equal(readPositionResearch('?research_wallet='+a+'&research_positions=BTC&leader_closed=ETH').closed,undefined)
 assert.equal(readPositionResearch('?research_wallet='+a+'&research_positions=BTC').closed,undefined)
})
