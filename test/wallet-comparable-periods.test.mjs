import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {comparableRows,rankingValue,rankWallets} from '../public/wallet-research/experience.mjs'
const root=new URL('../public/wallet-research/',import.meta.url)
const read=p=>readFileSync(new URL(p,root),'utf8')
const b=JSON.parse(read('snapshot.json'))
test('official fixed-period ranking excludes incomplete pairs and never falls back to raw lifetime values',()=>{
 const rows=comparableRows(b)
 const young=rows.find(r=>!r.periods.month)
 assert.ok(young)
 assert.equal(rankingValue(young,{},'month','pnl'),undefined)
 assert.equal(rankingValue(young,{},'month','roi'),undefined)
 for(const r of rows){
  assert.equal(rankingValue(r,{},'allTime','pnl'),undefined)
  assert.equal(rankingValue(r,{},'allTime','roi'),undefined)
  for(const k of Object.keys(r.periods))assert.deepEqual(r.periods[k],b.wallets.find(w=>w.address===r.address).periods[k])
 }
 assert.ok(comparableRows({...b,comparison:undefined}).every(r=>Object.keys(r.periods).length===0))
 for(const direction of ['asc','desc'])assert.equal(rankWallets(rows,{},'month','pnl',direction).at(-1).address,young.address)
})
test('ranking and detail have different period controls; coverage remains visible',()=>{
 const ranking=read('index.html'),detail=read(b.wallets[0].address+'/index.html')
 assert.doesNotMatch(ranking,/data-period="allTime"/)
 assert.match(ranking,/id="wr-comparison-window"/)
 assert.match(detail,/data-period="allTime"/)
 assert.match(detail,/id="wr-history-coverage"/)
 for(const [k,n] of Object.entries({day:1,week:7,month:30}))assert.equal(b.comparison.windows[k].end_ms-b.comparison.windows[k].start_ms,n*86400000)
})
