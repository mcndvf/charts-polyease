import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rankWallets,geometry} from '../public/wallet-research/experience.mjs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const board=JSON.parse(read('public/wallet-research/snapshot.json'))
const profiles=JSON.parse(read('public/wallet-research/profiles.json'))
test('ranking supports independent periods, returns, equity and profile metrics; missing always last',()=>{
 const r=[{address:'a',equity:4,periods:{week:{pnl:5,roi:.1}}},{address:'b',equity:7,periods:{week:{pnl:3,roi:.2}}},{address:'c',equity:null,periods:{}}]
 const p={a:{portfolio:{data:{week:{volume:20,drawdown_usd:4}}}},b:{portfolio:{data:{week:{volume:10,drawdown_usd:1}}}}}
 for(const [m,order] of [['pnl','abc'],['roi','bac'],['equity','bac'],['volume','abc'],['drawdown','bac']])assert.equal(rankWallets(r,p,'week',m).map(x=>x.address).join(''),order)
})
test('chart geometry uses actual irregular time gaps and actual values; missing series is not invented',()=>{
 const g=geometry([[1000,0],[2000,2],[5000,-1]],106,50,3)
 assert.equal(g.points[0][0],3);assert.equal(g.points[2][0],103);assert.equal(g.points[1][0],28)
 assert.equal(g.min,-1);assert.equal(g.max,2);assert.equal(geometry([[1,1]],100,50),null)
})
test('all public profiles and first screen charts are backed by published official observations',()=>{
 assert.equal(profiles.schema,'charts.wallet-profiles.v1');assert.equal(profiles.source,'https://api.hyperliquid.xyz/info')
 assert.equal(Object.keys(profiles.wallets).length,board.wallets.length)
 const html=read('public/wallet-research/index.html')
 assert.equal((html.match(/class="wr-top-card wr-panel"/g)??[]).length,3)
 assert.ok((html.match(/class="wr-spark"/g)??[]).length>=3)
 for(const w of board.wallets){
  const p=profiles.wallets[w.address]
  assert.ok(p?.portfolio?.data?.month?.pnl?.length>=2)
  assert.ok(p.fills.data.recent.length<=50)
  assert.ok(p.fills.data.sample_count<=2000)
  const d=read('public/wallet-research/'+w.address+'/index.html')
  for(const id of ['wr-curve','wr-markets','wr-positions','wr-fills'])assert.ok(d.includes('id="'+id+'"'))
  assert.ok(d.includes('class="wr-spark"'))
 }
})
test('VPS profile refresh uses only the published wallet list and public state',()=>{
 const service=read('ops/wallet-research/charts-wallet-profiles.service')
 assert.match(service,/--snapshot public\/wallet-research\/snapshot.json/)
 assert.match(service,/--out \/var\/lib\/charts-wallet-research\/profiles.json/)
 assert.doesNotMatch(service,/candidate_pool|10\.0\.0\.|hyperliquid_bot/)
})
test('all numeric columns support ascending and descending, with missing values last',()=>{
 const r=[{address:'a',equity:5,periods:{month:{pnl:20,roi:.1}}},{address:'b',equity:10,periods:{month:{pnl:-4,roi:.2}}},{address:'c',equity:null,periods:{}}]
 const p={a:{portfolio:{data:{month:{volume:20,drawdown_usd:4}}}},b:{portfolio:{data:{month:{volume:10,drawdown_usd:1}}}}}
 const d={windows:{a:{'30':{status:'available','30s':2,'5m':-1}},b:{'30':{status:'available','30s':-3,'5m':5}},c:{'30':{status:'no_new_positions'}}},replication:{a:{evaluated:5,delays:{'30s':{sum_pct:2},'5m':{sum_pct:-1}}},b:{evaluated:6,delays:{'30s':{sum_pct:-3},'5m':{sum_pct:5}}}}}
 for(const [m,desc] of [['pnl','ab'],['roi','ba'],['equity','ba'],['volume','ab'],['drawdown','ab'],['delay30','ab'],['delay5','ba'],['rep30','ab'],['rep5','ba']]){
  assert.equal(rankWallets(r,p,'month',m,'desc',d).map(x=>x.address).join(''),desc+'c')
  assert.equal(rankWallets(r,p,'month',m,'asc',d).map(x=>x.address).join(''),desc.split('').reverse().join('')+'c')
 }
})
