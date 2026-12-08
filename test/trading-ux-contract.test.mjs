import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8')

test('trade entry points and market connection are separate',()=>{
 const html=read('index.html')
 assert.match(html,/id="connect"[^>]*>登录<\/button>/)
 assert.match(html,/id="account-hub-open"[^>]*>[^<]*<span[^>]*>◈<\/span> 交易<\/button>/)
 assert.match(html,/id="mobile-hub"[^>]*><span[^>]*>◈<\/span>交易<\/button>/)
 assert.match(html,/id="market-connection"/)
})

test('account hub retains order form and exposes all trading sections',()=>{
 const hub=read('account-hub.mjs')
 for(const tab of ['overview','orders','trades','review','assets'])assert.match(hub,new RegExp("\\['"+tab+"',t\\('"))
 assert.match(hub,/function orderTab\(\)/)
 assert.match(hub,/class:'hub-order-entry'/)
 assert.match(hub,/class:'hub-trade-market-list'/)
 assert.match(hub,/dialog\.show\(\)/)
 assert.match(hub,/if\(modal\)dialog\.showModal\(\);else dialog\.show\(\)/)
 assert.match(hub,/const modal=next==='position'/)
 assert.match(hub,/show\(opening\|\|tab==='order'\?'dock':'full'\)/)
})

import {portfolioEquity,aggregatePortfolioEquity} from '../public/hl-account.mjs'
test('equity uses newest combined portfolio snapshot and complete account scope',()=>{
 const now=1700000000000, raw=[['allTime',{accountValueHistory:[[now-10000,'40']]}],['day',{accountValueHistory:[[now-1000,'50']]}],['perpDay',{accountValueHistory:[[now,'999']]}]]
 assert.deepEqual(portfolioEquity(raw,now),{at:now-1000,value:50})
 assert.equal(portfolioEquity([['perpDay',{accountValueHistory:[[now,'100']]}]],now),null)
 assert.equal(aggregatePortfolioEquity([{portfolio:{at:now,value:100}},{}],true,now),null)
 assert.deepEqual(aggregatePortfolioEquity([{portfolio:{at:now-1000,value:100}},{portfolio:{at:now,value:20}}],true,now),{value:120,at:now-1000})
 assert.equal(aggregatePortfolioEquity([{portfolio:{at:now,value:100}}],false,now),null)
})

test('shared account display separates unified cash balance from portfolio equity',async()=>{
 const {accountDisplaySnapshot,accountDisplayMoney}=await import('../public/hl-account.mjs')
 const at=Date.now(),list=[{mode:'disabled',spotAt:at,usdc:{total:0,hold:0,available:null,hasAvailableMap:false},portfolio:{value:119.8,at},positions:[]},{mode:'unifiedAccount',spotAt:at,usdc:{total:1821.21382084,hold:424.634228,available:1396.57959284,hasAvailableMap:true},portfolio:{value:1821.21382,at},positions:[{unrealizedPnl:86.01}]}],status={accounts:2,positionReady:2,positionErrors:0}
 const d=accountDisplaySnapshot(list,status)
 assert.equal(d.balances.total,1821.21382084);assert.equal(d.balances.available,1396.57959284);assert.equal(d.balances.at,at);assert.equal(d.pnl,86.01);assert.equal(d.equity.value,1941.01382);assert.equal(d.cashLabel,'USDC 总余额')
 assert.equal(accountDisplayMoney(d.balances.total,{full:true}),'$'+d.balances.total.toLocaleString(undefined,{maximumFractionDigits:8}))
 assert.equal(accountDisplayMoney(d.pnl,{signed:true}),'+$'+d.pnl.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}))
 assert.equal(accountDisplaySnapshot(list,{...status,positionErrors:1}).pnl,null)
 assert.equal(accountDisplaySnapshot(list.slice(0,1),status).balances.total,null)
})
