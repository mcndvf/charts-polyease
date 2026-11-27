import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeWalletFill} from '../public/wallet-fills.mjs'
import {displayFills,fillNet,fillMarket,fillDirection,fillsCsv} from '../public/fill-display.mjs'
import {buildTrades,summarizeTrades} from '../public/trade-ledger.mjs'
const account={address:'0x'+'1'.repeat(40),name:null}
const T=1795723094716
const fill=(tid,px,sz,time,side,dir,startPosition,fee,closedPnl,oid,coin='BTC')=>normalizeWalletFill(account,{tid,px,sz,time,side,dir,startPosition,fee,closedPnl,oid,coin,feeToken:'USDC'})
test('actual screenshot split BTC order: raw fills remain intact; display is 0.00019 with weighted price, exact fee and net',()=>{
 const a=fill(1,'60707.0','0.00018',T,'B','Open Long','0','0.00472','0',100)
 const b=fill(2,'60708.0','0.00001',T,'B','Open Long','0.00018','0.000262','0',100)
 const c=fill(3,'60697.0','0.00019',T+74010,'A','Close Long','0.00019','0.004982','-0.0019',101)
 const raw=[a,b,c],rows=displayFills(raw)
 assert.equal(rows.length,2);assert.equal(rows[1].size,0.00019);assert.equal(rows[1].fillCount,2)
 assert.ok(Math.abs(rows[1].price-60707.0526315789)<1e-8)
 assert.equal(rows[1].fee,.004982);assert.equal(fillNet(rows[1]),-.004982);assert.equal(fillNet(rows[0]),-.006882)
 assert.equal(raw[0].size,.00018);assert.equal(raw[1].size,.00001)
 const s=summarizeTrades(buildTrades(raw,{funding:[],fundingFrom:{[account.address]:T-1},fundingTo:{[account.address]:T+74011}}).trades)
 assert.equal(s.closed,1);assert.equal(s.incomplete,0);assert.ok(Math.abs(s.net+.011864)<1e-12)
 assert.match(fillsCsv(rows),/"0.00019"/);assert.match(fillsCsv(rows),/"-0.004982"/)
})
test('separate accounts, orders, markets, timestamps and directions never merge; legacy raw fills remain visible',()=>{
 const a=fill(1,'100','1',T,'B','Open Long','0','0.01','0',100)
 const variants=[a,{...a,key:'b',oid:'101'},{...a,key:'c',account:'sub'},{...a,key:'d',time:T+1},{...a,key:'e',coin:'xyz:SKHX'},{...a,key:'f',side:'A',dir:'Close Long'},{...a,key:'g',oid:null}]
 assert.equal(displayFills(variants).length,7)
 assert.equal(fillMarket('xyz:SKHX'),'SKHYNIX · xyz');assert.equal(fillDirection(a),'开多')
 assert.equal(fillNet({...a,feeToken:'HYPE'}),null);assert.equal(fillNet({...a,fee:null}),null)
})
test('funding coverage must include the complete trade interval',()=>{
 const raw=[fill(1,'100','1',T,'B','Open Long','0','.01','0',100),fill(2,'101','1',T+1000,'A','Close Long','1','.01','1',101)]
 const funding=[{account:account.address,coin:'BTC',time:T+500,usdc:.003}]
 const opts={funding,fundingFrom:{[account.address]:T-1},fundingTo:{[account.address]:T+999}}
 assert.equal(summarizeTrades(buildTrades(raw,opts).trades).incomplete,1)
 opts.fundingTo[account.address]=T+1000
 const s=summarizeTrades(buildTrades(raw,opts).trades);assert.equal(s.incomplete,0);assert.equal(s.funding,.003);assert.ok(Math.abs(s.net-.983)<1e-12)
})
