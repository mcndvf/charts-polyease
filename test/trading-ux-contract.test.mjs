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
 assert.doesNotMatch(hub,/dialog\.showModal\(\)/)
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
