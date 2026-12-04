import test from 'node:test'
import assert from 'node:assert/strict'
import {perpPositions,followRows} from '../services/accounts/follow-panel.mjs'
test('leader vs my positions: same, opposite, unfollowed and leader-closed only for recently traded markets',()=>{
 const state=s=>({assetPositions:s.map(([coin,szi,upnl])=>({position:{coin,szi:String(szi),entryPx:'1',unrealizedPnl:String(upnl)}}))})
 const leader=perpPositions(state([['BTC',-40,1],['ETH',5,0],['SOL',3,0],['ZERO',0,0]]))
 const mine=perpPositions(state([['BTC',-0.001,-2],['ETH',-1,3],['HYPE',2,1],['DOGE',9,0]]))
 assert.deepEqual(leader.map(p=>p.coin),['BTC','ETH','SOL'])
 const rows=followRows(leader,mine,['HYPE'])
 assert.deepEqual(rows.map(r=>[r.coin,r.relation]),[['BTC','same'],['ETH','opposite'],['SOL','unfollowed'],['HYPE','leaderClosed']])
 assert.equal(rows[0].mine.upnl,-2)
 assert.equal(perpPositions({}),null)
})
