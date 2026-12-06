import test from 'node:test'
import assert from 'node:assert/strict'
import {leaderAccountSnapshot,leaderFillAction} from '../public/leader-account-panel.mjs'
const now=Date.now()
const pos=(coin,size,value,pnl)=>({coin,size,side:size>0?'long':'short',positionValue:value,unrealizedPnl:pnl,marginUsed:10})
const account={address:'a',positionAt:now,portfolio:{value:100,at:now},spotAt:now,usdc:{total:70,available:40},positions:[pos('BTC',1,120,4),pos('xyz:XYZ100',-1,30,-1)]}
const status={accounts:1,positionReady:1,discoveryPending:false,catalogError:false,positionErrors:0}
const feed=(s=status,accounts=[account])=>({accounts:()=>accounts,status:()=>s,positions:()=>accounts.flatMap(a=>a.positions)})
test('all venues and accounts: gross, net, leverage and share denominators',()=>{
 const s=leaderAccountSnapshot(feed())
 assert.equal(s.gross,150);assert.equal(s.long,120);assert.equal(s.short,30);assert.equal(s.net,90);assert.equal(s.leverage,1.5);assert.equal(s.netRatio,90);assert.equal(s.pnl,3);assert.equal(s.balances.available,40)
})
test('partial state never presents unconfirmed aggregate as zero',()=>{
 const s=leaderAccountSnapshot(feed({...status,positionReady:0}))
 assert.equal(s.complete,false);assert.equal(s.gross,null);assert.equal(s.pnl,null);assert.equal(s.leverage,null);assert.equal(s.positions.length,2)
})
test('confirmed empty and positions outside sixteen chart slots',()=>{
 const empty=leaderAccountSnapshot(feed(status,[{...account,positions:[]}]))
 assert.equal(empty.gross,0);assert.equal(empty.pnl,0)
 const many=leaderAccountSnapshot(feed(status,[{...account,positions:Array.from({length:20},(_,i)=>pos('asset'+i,1,10,0))}]))
 assert.equal(many.positions.length,20);assert.equal(many.gross,200)
})
test('trade action uses actual starting position, never infers intent from PnL',()=>{
 for(const [dir,startPosition,size,want] of [['Open Long',0,2,'openLong'],['Open Short',0,2,'openShort'],['Open Short',-2,2,'add'],['Close Short',-2,1,'reduce'],['Close Long',2,2,'close'],['Close Long',null,2,'Close Long'],['Long > Short',2,3,'Long > Short']])assert.equal(leaderFillAction({dir,startPosition,size}),want)
})
