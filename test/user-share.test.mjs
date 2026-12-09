import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {userShareUrl,readShareType} from '../public/share-link.mjs'
import {chartShareLink,parseHistoricalFillLink,buildHistoricalFillLink,sharedChartPeriod,parseDeepLink,parseLeaderFollowLink} from '../public/deeplink.mjs'
import {selectedHistoricalFill} from '../public/wallet-research/fill-evidence.mjs'
import {interactiveSharePath,walletShareView} from '../public/wallet-research/share-view.mjs'
import {recentFillSharePath} from '../public/wallet-research/fill-share.mjs'
import {fillShareDetail} from '../public/chart-share.mjs'
import {firstTouch} from '../public/seo/acquisition.mjs'

const wallet='0x'+'b'.repeat(40),origin='https://chats.polyease.app'
const params=href=>new URL(href).searchParams

test('user share links are first-party, typed by subject and carry the sender locale only when valid',()=>{
 const url=new URL(userShareUrl('/?coin=BTC','chart','ja'))
 assert.equal(url.origin,origin);assert.equal(url.searchParams.get('share'),'chart');assert.equal(url.searchParams.get('app-lang'),'ja')
 assert.equal(params(userShareUrl('/','chart','xx')).has('app-lang'),false)
 for(const [href,type] of [['https://example.org/','chart'],['https://u:p@chats.polyease.app/','chart'],['/','private']])assert.throws(()=>userShareUrl(href,type,'en'),/invalid_share_link/)
 assert.equal(readShareType(new URLSearchParams('share=fill')),'fill')
 for(const q of ['share=fill&share=chart','share=','share=owner'])assert.equal(readShareType(new URLSearchParams(q)),null)
})

test('chart, leader and fill shares reopen the same market, period and custom interval without private context',()=>{
 const chart=new URL(chartShareLink({coin:'ETH',period:'4h',locale:'de'}))
 assert.equal(chart.searchParams.get('share'),'chart');assert.equal(chart.searchParams.get('app-lang'),'de')
 assert.deepEqual({coin:parseDeepLink(chart.search).coin,period:parseDeepLink(chart.search).period},{coin:'ETH',period:'4h'})
 assert.deepEqual(sharedChartPeriod(chart.search),{period:'4h'})
 const custom=new URL(chartShareLink({coin:'ETH',period:'1m',customMinutes:7,locale:'en'}))
 assert.deepEqual(sharedChartPeriod(custom.search),{period:'1m',customMinutes:7})
 assert.equal(sharedChartPeriod('?coin=ETH&period=4h'),null,'only explicit shares override a remembered layout')
 assert.deepEqual(sharedChartPeriod('?share=chart&period=4h&minutes=7'),{period:'4h'})
 const leader=new URL(chartShareLink({coin:'BTC',period:'15m',wallet,locale:'ko'}))
 assert.equal(leader.searchParams.get('share'),'leader');assert.equal(leader.searchParams.get('research_wallet'),wallet);assert.equal(leader.searchParams.get('research_positions'),'BTC')
 for(const url of [chart,custom,leader])for(const key of ['owner','account','address','follow_kind','t','ref'])assert.equal(url.searchParams.has(key),false)
 const ref={wallet,coin:'BTC',time:1796772000000,tid:'42'}
 const fill=new URL(chartShareLink({coin:'BTC',period:'15m',wallet,fill:ref,locale:'fr'}))
 assert.equal(fill.searchParams.get('share'),'fill')
 assert.deepEqual(parseHistoricalFillLink(fill.search),{wallet,coin:'BTC',period:'15m',time:ref.time,tid:'42'})
 assert.equal(params(chartShareLink({coin:'BTC',period:'1m',customMinutes:7,wallet,fill:ref,locale:'fr'})).get('share'),'leader','a custom interval cannot be expressed as a fill link')
 assert.equal(params(chartShareLink({coin:'ETH',period:'15m',wallet,fill:ref,locale:'fr'})).get('share'),'leader','a fill on another market is never attached')
})

test('historical fill links accept user shares and official Telegram attribution, never both',()=>{
 const path=buildHistoricalFillLink({wallet,coin:'BTC',time:1796772000000,tid:'42',period:'5m',locale:'es',compose:true})
 assert.ok(path.endsWith('#share-fill'))
 const official='?research_wallet='+wallet+'&coin=BTC&period=5m&fill_time=1796772000000&fill_tid=42&utm_source=telegram&utm_medium=social&utm_campaign=wallet_activity&utm_content=20261209_abcdef123456'
 assert.equal(parseHistoricalFillLink(official).tid,'42')
 assert.equal(parseHistoricalFillLink(official+'&share=fill'),null)
 assert.equal(parseHistoricalFillLink(official.replace('wallet_activity','wallet_study')),null)
 assert.equal(parseHistoricalFillLink(official.replace('utm_source=telegram','utm_source=x')),null)
 const user='?research_wallet='+wallet+'&coin=BTC&period=5m&fill_time=1796772000000&share=fill'
 assert.equal(parseHistoricalFillLink(user).tid,null)
 for(const bad of [user.replace('share=fill','share=chart'),user+'&fill_time=1',user+'&follow_kind=fill',user.replace('1796772000000','17967720'),user+'&app-lang=xx'])assert.equal(parseHistoricalFillLink(bad),null)
 // Official first touch stays content attribution; a user share is never content.
 assert.deepEqual(firstTouch(origin+'/'+official,'https://t.me/x'),{source:'telegram',landing:'/',entry:null,campaign:'wallet_activity',content:'20261209_abcdef123456'})
 assert.deepEqual(firstTouch(origin+'/'+user,'https://t.me/x'),{source:'telegram',landing:'/',entry:null,shareType:'fill'})
 // Follow-order links accept only the share transport fields, nothing else.
 const follow='?research_wallet='+wallet+'&research_positions=BTC&follow_kind=fill&follow_coin=BTC&follow_source='+wallet+'&follow_time=1796772000000&follow_tid=42'
 assert.ok(parseLeaderFollowLink(follow+'&share=fill&app-lang=en'))
 assert.equal(parseLeaderFollowLink(follow+'&share=owner'),null)
})

test('a fill is selected only when the loaded evidence identifies exactly one execution',()=>{
 const f=(tid,extra={})=>({key:wallet+':'+tid,account:wallet,coin:'BTC',time:1,price:10,size:1,side:'B',...extra})
 const rows=[f('1'),f('2'),f('3',{time:2})]
 assert.equal(selectedHistoricalFill(rows,{wallet,coin:'BTC',time:1,tid:'2'}),rows[1])
 assert.equal(selectedHistoricalFill(rows,{wallet,coin:'BTC',time:1,tid:null}),null,'ambiguous same-time fills')
 assert.equal(selectedHistoricalFill(rows,{wallet,coin:'BTC',time:2,tid:null}),rows[2])
 assert.equal(selectedHistoricalFill(rows,{wallet,coin:'ETH',time:2,tid:null}),null)
 assert.equal(selectedHistoricalFill(rows,null),null)
 const row={coin:'BTC',time:1796772000000,side:'A',price:10,size:1}
 assert.equal(recentFillSharePath(wallet,row,[row],'en'),'/?research_wallet='+wallet+'&coin=BTC&period=1h&fill_time=1796772000000&app-lang=en#share-fill')
 assert.equal(recentFillSharePath(wallet,row,[row,{...row}],'en'),null)
 assert.equal(recentFillSharePath(wallet,{...row,side:'X'},[row],'en'),null)
 assert.match(recentFillSharePath(wallet,{...row,tid:'9'},[row,{...row}],'en'),/fill_tid=9/)
})

test('fill share card names direction, exact UTC time and execution price, not only B/S',()=>{
 const fill={time:Date.UTC(2026,11,8,14,5,9),price:96123.5,side:'B',dir:'Open Long'}
 assert.equal(fillShareDetail(fill),'开多 · 2026-12-08 14:05:09 UTC · 成交价 96,123.5 USD')
 assert.equal(fillShareDetail({...fill,dir:'',side:'A'},{t:s=>({'卖出':'Sell','成交价':'Price'})[s]??s,quote:'USDC'}),'Sell · 2026-12-08 14:05:09 UTC · Price 96,123.5 USDC')
 assert.throws(()=>fillShareDetail({...fill,price:0}))
 const app=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
 assert.match(app,/captureChart\(m,\{title,detail,disclaimer:uiText\('历史数据，不构成交易信号。'\)/)
 assert.match(app,/fill:selected\?fill:null/)
})

test('localized wallet documents hand off to the interactive view with the shared period and curve',()=>{
 assert.equal(interactiveSharePath('/de/wallet-research/'+wallet+'/','?share=wallet&app-lang=de&period=week&curve=equity'),'/wallet-research/'+wallet+'/?app-lang=de&share=wallet&period=week&curve=equity')
 assert.equal(interactiveSharePath('/de/wallet-research/'+wallet+'/','?share=wallet&period=bogus'),'/wallet-research/'+wallet+'/?app-lang=de&share=wallet')
 for(const [path,search] of [['/de/wallet-research/'+wallet+'/',''],['/de/wallet-research/'+wallet+'/','?share=chart'],['/xx/wallet-research/'+wallet+'/','?share=wallet'],['/de/wallet-research/','?share=wallet']])assert.equal(interactiveSharePath(path,search),null)
 assert.deepEqual(walletShareView('?period=week&period=month&curve=pnl'),{period:null,curve:'pnl'})
})
