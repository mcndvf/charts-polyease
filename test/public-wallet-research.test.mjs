import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {publicLanding} from '../public/seo/acquisition.mjs'
import {validAcquisition} from '../services/accounts/acquisition.mjs'
const data=JSON.parse(readFileSync(new URL('../public/wallet-research/snapshot.json',import.meta.url),'utf8'))
test('public wallet research is official-only and exposes no internal candidate criteria or personal configuration',()=>{
 assert.equal(data.schema,'charts.public-wallet-research.v1')
 assert.equal(data.source,'https://stats-data.hyperliquid.xyz/Mainnet/leaderboard')
 assert.ok(data.wallets.length>=20)
 assert.equal(new Set(data.wallets.map(x=>x.address)).size,data.wallets.length)
 let prev=Infinity
 for(const row of data.wallets){
  assert.match(row.address,/^0x[0-9a-f]{40}$/)
  assert.deepEqual(Object.keys(row).sort(),['address','equity','periods'])
  const pnl=row.periods.month?.pnl??-Infinity
  assert.ok(pnl<=prev);prev=pnl
  assert.ok(existsSync(new URL('../public/wallet-research/'+row.address+'/index.html',import.meta.url)))
  const page=readFileSync(new URL('../public/wallet-research/'+row.address+'/index.html',import.meta.url),'utf8')
  assert.ok(page.includes('?research_wallet='+row.address))
  assert.ok(page.includes('非跟单推荐'))
 }
})
test('wallet research acquisition uses coarse landing without collecting wallet address',()=>{
 const visitor='a'.repeat(32)
 assert.equal(publicLanding('/wallet-research/'),'/wallet-research/')
 const path='/wallet-research/'+data.wallets[0].address+'/'
 assert.equal(publicLanding(path),'/wallet-research/detail/')
 assert.ok(validAcquisition({visitor,source:'chatgpt',landing:publicLanding(path)}))
 assert.equal(validAcquisition({visitor,source:'chatgpt',landing:path}),false)
 assert.equal(publicLanding('/en'+path),'/wallet-research/detail/')
 assert.equal(validAcquisition({visitor,source:'chatgpt',landing:'/en'+path}),false)
})
test('every public wallet has an explicit delay data status; missing is not fabricated profit',()=>{
 const replay=JSON.parse(readFileSync(new URL('../public/wallet-research/delay.json',import.meta.url),'utf8'))
 assert.equal(replay.schema,'charts.wallet-delay.v1')
 assert.equal(replay.end_ms-replay.start_ms,86400000)
 for(const wallet of data.wallets){
  const r=replay.results[wallet.address]
  assert.ok(['available','no_new_positions','unavailable'].includes(r.status))
  if(r.status==='available')for(const key of ['30s','5m'])assert.ok(Number.isFinite(r[key].return_pct))
  else assert.equal(r['30s'],undefined)
 }
})
test('wallet rankings have first-level desktop and mobile entries and the shared CHATS theme',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8')
 const page=readFileSync(new URL('../public/wallet-research/index.html',import.meta.url),'utf8')
 const script=readFileSync(new URL('../public/wallet-research/page.mjs',import.meta.url),'utf8')
 assert.match(html,/id="wallet-research-nav" href="\/wallet-research\/"/)
 assert.match(html,/id="mobile-wallet-research"/)
 // The shared stylesheet may carry a release cache-busting version.
 assert.match(page,/href="\/style\.css(?:\?v=[A-Za-z0-9._-]+)?"/)
 assert.match(page,/class="wr-mobile-nav"/)
 assert.match(script,/chartPalette/)
 assert.match(script,/loadWalletData/)
 const reader=readFileSync(new URL('../public/wallet-research/data-reader.mjs',import.meta.url),'utf8')
 assert.match(reader,/\/wallet-research\//)
 assert.match(reader,/root\+'live\/'\+name/)
 assert.match(reader,/root\+name/)
})
test('VPS services use the published universe and run without a local-machine database',()=>{
 const service=readFileSync(new URL('../ops/wallet-research/charts-wallet-research.service',import.meta.url),'utf8')
 const delay=readFileSync(new URL('../ops/wallet-research/charts-wallet-delay.service',import.meta.url),'utf8')
 assert.match(service,/--universe public\/wallet-research\/snapshot.json --data-only/)
 assert.match(service,/StateDirectory=charts-wallet-research/)
 assert.match(delay,/--snapshot public\/wallet-research\/snapshot.json/)
 for(const s of [service,delay])assert.doesNotMatch(s,/candidate_pool|10\.0\.0\.|hyperliquid_bot/)
})
