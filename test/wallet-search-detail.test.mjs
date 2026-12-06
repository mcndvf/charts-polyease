import test from 'node:test'
import assert from 'node:assert/strict'
import {walletDetailURL,detailAddress,readPublicWalletDetail} from '../public/wallet-research/lookup-detail-data.mjs'
const A='0x'+'ab'.repeat(20),B='0x'+'cd'.repeat(20),now=1700000000000
test('ranked and unranked wallet lookups route only to wallet details',()=>{
 assert.equal(walletDetailURL(A,new Set([A])),'/wallet-research/'+A+'/')
 assert.equal(walletDetailURL(B,new Set([A])),'/wallet-research/detail/?wallet='+B)
 assert.equal(detailAddress('?wallet='+B.toUpperCase()),B)
 assert.equal(detailAddress('?wallet=bad'),null)
 assert.throws(()=>walletDetailURL('bad'),/invalid_address/)
})
test('arbitrary detail shows actual holdings, history, fills and explicit chart action',async()=>{
 const calls=[]
 const data=await readPublicWalletDetail(A,async b=>{
  calls.push(b)
  if(b.type==='perpDexs')return [null,{name:'xyz'},{name:'down'}]
  if(b.type==='clearinghouseState'&&b.dex==='down')throw Error('429')
  if(b.type==='clearinghouseState')return {assetPositions:[{position:{coin:b.dex?'xyz:TSLA':'BTC',szi:'1',positionValue:b.dex?'500':'1000',entryPx:'200',unrealizedPnl:'10',leverage:{value:2}}}]}
  if(b.type==='portfolio')return [['month',{pnlHistory:[[now-1000,'10'],[now,'5']],accountValueHistory:[[now,'2000']],vlm:'800'}]]
  return [{coin:'ETH',time:now-1,tid:1,px:'10',sz:'1',closedPnl:'0'}]
 },now)
 assert.deepEqual(data.positions.map(p=>p.coin),['BTC','xyz:TSLA'])
 assert.deepEqual(data.failed,['down']);assert.deepEqual(data.checked,['main','xyz'])
 assert.equal(data.equity,2000);assert.equal(data.portfolio.month.drawdown,5)
 assert.equal(data.fills.length,1);assert.equal(data.link,'/?research_wallet='+A+'&research_positions=BTC%2Cxyz%3ATSLA')
 assert.equal(calls.filter(b=>b.type==='portfolio').length,1)
})
test('empty wallet and API failure stay distinct and never fabricate a chart',async()=>{
 const empty=await readPublicWalletDetail(A,async b=>b.type==='clearinghouseState'?{assetPositions:[]}:[],now)
 assert.equal(empty.fillsAvailable,true);assert.equal(empty.link,null);assert.equal(empty.equity,null)
 assert.deepEqual(empty.checked,['main'])
 const bad=await readPublicWalletDetail(A,async()=>{throw Error('429')},now)
 assert.equal(bad.fillsAvailable,false);assert.equal(bad.link,null);assert.equal(bad.equity,null);assert.deepEqual(bad.failed,['main'])
})
