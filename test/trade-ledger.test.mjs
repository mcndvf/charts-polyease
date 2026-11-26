import test from 'node:test'
import assert from 'node:assert/strict'
import {buildTrades,summarizeTrades,reviewPeriod,isSpotCoin,tradeNotes} from '../public/trade-ledger.mjs'
const main='0x'+'1'.repeat(40),sub='0x'+'2'.repeat(40),T=Date.UTC(2026,10,20)
let n=0
const f=(side,price,size,time,o={})=>({key:(o.account??main)+':'+(++n),account:o.account??main,name:o.account?'Swing':null,coin:o.coin??'ETH',time,price,size,side,
 dir:o.dir??'',pnl:o.pnl??0,fee:o.fee??0,startPosition:o.start})
test('a long built in three buys and closed in two sells is one trade with five fills',()=>{
 const fills=[f('B',2000,1,T,{start:0,fee:.5}),f('B',2010,1,T+60e3,{start:1,fee:.5}),f('B',2020,1,T+120e3,{start:2,fee:.5}),
  f('A',2100,1.5,T+3600e3,{start:3,pnl:150,fee:.6}),f('A',2120,1.5,T+7200e3,{start:1.5,pnl:195,fee:.6})]
 const {trades}=buildTrades(fills,{funding:[{account:main,coin:'ETH',time:T+3600e3,usdc:-0.4},{account:main,coin:'ETH',time:T+7200e3,usdc:-0.3}],fundingFrom:{[main]:T-1},now:T+9e6})
 assert.equal(trades.length,1);const t=trades[0]
 assert.equal(t.status,'closed');assert.equal(t.side,'long');assert.equal(t.fillCount,5);assert.equal(t.entrySize,3);assert.equal(t.exitSize,3)
 assert.ok(Math.abs(t.avgEntry-2010)<1e-9);assert.ok(Math.abs(t.avgExit-2110)<1e-9)
 assert.equal(t.pricePnl,345);assert.ok(Math.abs(t.fees-2.7)<1e-9);assert.ok(Math.abs(t.funding+0.7)<1e-9);assert.ok(Math.abs(t.net-(345-2.7-0.7))<1e-9)
 assert.equal(t.maxSize,3);assert.equal(t.openingMissing,false);assert.equal(t.fundingKnown,true);assert.deepEqual(tradeNotes(t),[])
})
test('a fill that crosses zero closes one trade and opens the opposite one, splitting the fee',()=>{
 const {trades}=buildTrades([f('B',100,2,T,{start:0}),f('A',110,5,T+1000,{start:2,pnl:20,fee:1}),f('B',105,3,T+2000,{start:-3,pnl:15,fee:.3})],{now:T+9e6})
 assert.equal(trades.length,2)
 const [longTrade,shortTrade]=trades.slice().sort((a,b)=>a.openedAt-b.openedAt)
 assert.equal(longTrade.side,'long');assert.equal(longTrade.status,'closed');assert.equal(longTrade.exitSize,2);assert.ok(Math.abs(longTrade.fees-0.4)<1e-9)
 assert.equal(shortTrade.side,'short');assert.equal(shortTrade.entrySize,3);assert.ok(Math.abs(shortTrade.fees-(0.6+0.3))<1e-9);assert.equal(shortTrade.pricePnl,15)
 assert.equal(shortTrade.status,'closed')
})
test('open positions stay open; history that starts mid-position is flagged, not invented',()=>{
 const {trades}=buildTrades([f('A',50,1,T,{start:4,pnl:3,fee:.1}),f('B',49,1,T+1000,{start:3,fee:.1})],{now:T+5000})
 assert.equal(trades.length,1);assert.equal(trades[0].openingMissing,true);assert.equal(trades[0].status,'open');assert.equal(trades[0].side,'long')
 assert.equal(trades[0].fundingKnown,false);assert.ok(tradeNotes(trades[0]).includes('opening-missing'))
 const open=buildTrades([f('B',10,1,T,{start:0})],{now:T+5000}).trades[0];assert.equal(open.status,'open');assert.equal(open.closedAt,null);assert.equal(open.holdMs,5000)
})
test('main and sub accounts and different markets never mix; spot fills are excluded and counted',()=>{
 const fills=[f('B',1,1,T,{start:0}),f('A',2,1,T+1,{start:1,pnl:1}),f('B',1,1,T,{account:sub,start:0}),f('A',3,1,T+1,{account:sub,start:1,pnl:2}),
  f('B',9,1,T,{coin:'BTC',start:0}),f('B',1,5,T,{coin:'@107'}),f('B',1,5,T,{coin:'PURR/USDC'})]
 const {trades,spotFills}=buildTrades(fills,{now:T+9})
 assert.equal(spotFills,2);assert.equal(trades.length,3);assert.equal(new Set(trades.map(t=>t.account+t.coin)).size,3)
 assert.ok(isSpotCoin('@1')&&isSpotCoin('PURR/USDC')&&!isSpotCoin('xyz:NVDA')&&!isSpotCoin('BTC'))
})
test('funding is attributed only to the trade holding the position at that moment and only when coverage exists',()=>{
 const fills=[f('B',1,1,T,{start:0}),f('A',2,1,T+3600e3,{start:1,pnl:1}),f('B',1,1,T+7200e3,{start:0}),f('A',2,1,T+10800e3,{start:1,pnl:1})]
 const funding=[{account:main,coin:'ETH',time:T+1800e3,usdc:-1},{account:main,coin:'ETH',time:T+5400e3,usdc:-50},{account:main,coin:'ETH',time:T+9000e3,usdc:2}]
 const {trades}=buildTrades(fills,{funding,fundingFrom:{[main]:T-10},now:T+99e6}),by=trades.slice().sort((a,b)=>a.openedAt-b.openedAt)
 assert.equal(by[0].funding,-1);assert.equal(by[1].funding,2);assert.ok(by.every(t=>t.fundingKnown))
 const late=buildTrades(fills,{funding,fundingFrom:{[main]:T+7000e3},now:T+99e6}).trades.slice().sort((a,b)=>a.openedAt-b.openedAt)
 assert.equal(late[0].fundingKnown,false);assert.equal(late[1].fundingKnown,true)
 assert.equal(buildTrades(fills,{now:T+99e6}).trades.every(t=>!t.fundingKnown),true)
})
test('start position that disagrees with the running position marks a history gap',()=>{
 const {trades}=buildTrades([f('B',1,1,T,{start:0}),f('A',2,1,T+10,{start:5,pnl:1})],{now:T+99})
 assert.equal(trades.length,1);assert.equal(trades[0].gap,true)
})
test('summary counts wins, losses and incomplete trades; review period fits hold time',()=>{
 const fills=[f('B',1,1,T,{start:0}),f('A',2,1,T+60e3,{start:1,pnl:5,fee:1}),f('B',1,1,T+1e6,{start:0}),f('A',.5,1,T+1.1e6,{start:1,pnl:-5,fee:1})]
 const {trades}=buildTrades(fills,{now:T+9e6}),s=summarizeTrades(trades)
 assert.equal(s.closed,2);assert.equal(s.wins,1);assert.equal(s.losses,1);assert.equal(s.net,-2);assert.equal(s.incomplete,2)
 assert.equal(reviewPeriod({holdMs:60e3}),'1m');assert.equal(reviewPeriod({holdMs:3*3600e3}),'5m');assert.equal(reviewPeriod({holdMs:86400e3}),'15m')
 assert.equal(reviewPeriod({holdMs:5*86400e3}),'1h');assert.equal(reviewPeriod({holdMs:30*86400e3}),'4h');assert.equal(reviewPeriod({holdMs:90*86400e3}),'1d')
})
