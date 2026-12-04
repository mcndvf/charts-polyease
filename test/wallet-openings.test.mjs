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
