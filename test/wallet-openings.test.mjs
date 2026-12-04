import test from 'node:test'
import assert from 'node:assert/strict'
import {walletOpenings,readWalletOpenings,OPENING_WINDOW} from '../services/v3/wallet-openings.mjs'
const now=1760000000000
const fill={coin:'BTC',dir:'Open Long',side:'B',startPosition:'0.0',tid:123,time:now-1000,px:'90000',sz:'0.01'}
test('only fresh zero-to-perpetual opens; duplicates and additions excluded',()=>{
 const rows=[fill,fill,{...fill,tid:124,startPosition:'0.01'},{...fill,tid:125,dir:'Close Long',side:'A'},{...fill,tid:126,coin:'@123'},{...fill,tid:127,time:now-OPENING_WINDOW-1},{...fill,tid:128,coin:'xyz:XYZ100',dir:'Open Short',side:'A'},{...fill,tid:129,time:now+1},{...fill,tid:130,startPosition:'-1',dir:'Short > Long'}]
 assert.deepEqual(walletOpenings(rows,now),[
 {coin:'BTC',side:'long',tid:'123',time:now-1000,price:90000,size:.01},
 {coin:'xyz:XYZ100',side:'short',tid:'128',time:now-1000,price:90000,size:.01}])
})
test('official read-only fill query, failures propagate',async()=>{
 const address='0x'+'a'.repeat(40)
 assert.equal((await readWalletOpenings(address,now,async(url,opts)=>{
 assert.equal(url,'https://api.hyperliquid.xyz/info')
 assert.deepEqual(JSON.parse(opts.body),{type:'userFillsByTime',user:address,startTime:now-OPENING_WINDOW,endTime:now,aggregateByTime:false})
 return {ok:true,json:async()=>[fill]}
 })).length,1)
 await assert.rejects(()=>readWalletOpenings(address,now,async()=>({ok:false,status:429})),/429/)
})
import {walletExits,readWalletActivity,REDUCE_BUCKET} from '../services/v3/wallet-openings.mjs'
test('leader exits: full closes and flips per fill, large reductions once per coin, opens and adds ignored',()=>{
 const f=(o)=>({coin:'BTC',side:'A',startPosition:'2',tid:1,time:now-1000,px:'90000',sz:'1',dir:'Close Long',...o})
 const rows=[
  f({tid:1,startPosition:'2',sz:'1'}),f({tid:2,startPosition:'1',sz:'1',time:now-900}), // 2 -> 1 -> 0 : close
  f({coin:'ETH',tid:3,startPosition:'10',sz:'3'}),f({coin:'ETH',tid:4,startPosition:'7',sz:'3',time:now-800}), // 10 -> 4 : reduce 60%
  f({coin:'SOL',tid:5,startPosition:'10',sz:'2'}), // 10 -> 8 : small reduce ignored
  f({coin:'HYPE',tid:6,startPosition:'-5',side:'B',sz:'8',dir:'Short > Long'}), // flip closes the short
  f({coin:'DOGE',tid:7,startPosition:'0',side:'B',sz:'5',dir:'Open Long'}),f({coin:'DOGE',tid:8,startPosition:'5',side:'B',sz:'1',dir:'Open Long'}),
  f({coin:'@1',tid:9}),f({tid:10,time:now-OPENING_WINDOW-1})]
 const e=walletExits(rows,now)
 assert.deepEqual(e.map(x=>x.coin).sort(),['BTC','ETH','HYPE'])
 const byCoin=Object.fromEntries(e.map(x=>[x.coin,x]))
 assert.equal(byCoin.BTC.kind,'close');assert.equal(byCoin.BTC.tid,'2');assert.equal(byCoin.BTC.size,1)
 assert.equal(byCoin.ETH.kind,'reduce');assert.equal(byCoin.ETH.reducedPct,60);assert.equal(byCoin.ETH.bucket,Math.floor((now-800)/REDUCE_BUCKET))
 assert.equal(byCoin.HYPE.kind,'close');assert.equal(byCoin.HYPE.side,'short')
 assert.ok(!byCoin.SOL&&!byCoin.DOGE&&!byCoin['@1'])
 assert.equal(e.length,3)
})
test('one official request yields openings and exits',async()=>{
 const address='0x'+'a'.repeat(40);let calls=0
 const r=await readWalletActivity(address,now,async()=>{calls++;return {ok:true,json:async()=>[fill,{...fill,tid:9,dir:'Close Long',side:'A',startPosition:'0.01',sz:'0.01'}]}})
 assert.equal(calls,1);assert.equal(r.openings.length,1);assert.equal(r.exits.length,1);assert.equal(r.exits[0].kind,'close')
})
