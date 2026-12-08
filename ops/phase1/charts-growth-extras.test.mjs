import test from 'node:test'
import assert from 'node:assert/strict'
import {growthExtras} from './charts-growth-extras.mjs'
test('first question attribution and browser-day leakage exclude known tests; missing and attached may overlap',()=>{
 const now=Date.UTC(2026,11,3)
 const first=new Map([['a',{entry:'Q10'}],['b',{}]])
 const eligible=new Map([[1,{id:1,created_at:now}],[2,{id:2,created_at:now}]])
 const attrs=new Map([[1,{entry:'Q10',visitor:'a'}]])
 const growth=[
  {visitor:'a',event:'builder_fill_attached',first_at:now,account_id:1},
  {visitor:'a',event:'builder_fill_missing',first_at:now,account_id:1},
  {visitor:'a',event:'builder_fill_missing',first_at:now+50,account_id:1},
  {visitor:'b',event:'builder_fill_attached',first_at:now,account_id:2},
  {visitor:'test',event:'builder_fill_missing',first_at:now,account_id:3},
 ]
 const r=growthExtras({visitors:new Set(['a','b']),cohort:new Set(['a','b']),first,eligible,attrs,growth,inWindow:t=>t>=now&&t<now+86400000,testBrowsers:new Set(['test']),excluded:new Set([3])})
 assert.deepEqual(r.questionEntries,[{key:'Q10',visitors:1,firstVisitors:1,registrations:1,registrationPct:100},{key:'unknown',visitors:1,firstVisitors:1,registrations:1,registrationPct:0}])
 assert.equal(r.builderLeakage.observedFillBrowserDays,2)
 assert.equal(r.builderLeakage.attachedBrowserDays,2)
 assert.equal(r.builderLeakage.missingBrowserDays,1)
 assert.equal(r.builderLeakage.missingSharePct,50)
})
test('zero observed filled browser days means unknown leakage rate',()=>{
 const r=growthExtras({visitors:new Set(),cohort:new Set(),first:new Map(),eligible:new Map(),attrs:new Map(),growth:[],inWindow:()=>true,testBrowsers:new Set(),excluded:new Set()})
 assert.equal(r.builderLeakage.missingSharePct,null)
})
test('follow funnel counts browser-days per stage and excludes tests',()=>{
 const now=Date.UTC(2026,11,4)
 const growth=[
  {visitor:'a',event:'follow_open',first_at:now,account_id:1},{visitor:'a',event:'follow_choice_watch',first_at:now,account_id:1},{visitor:'a',event:'follow_watch',first_at:now,account_id:1},
  {visitor:'b',event:'follow_open',first_at:now,account_id:2},{visitor:'b',event:'follow_preview',first_at:now,account_id:2},{visitor:'b',event:'follow_submit',first_at:now,account_id:2},
  {visitor:'test',event:'follow_submit',first_at:now,account_id:3},
 ]
 const r=growthExtras({visitors:new Set(),cohort:new Set(),first:new Map(),eligible:new Map(),attrs:new Map(),growth,inWindow:t=>t>=now&&t<now+86400000,testBrowsers:new Set(['test']),excluded:new Set([3])})
 assert.equal(r.followFunnel.openBrowserDays,2);assert.equal(r.followFunnel.submitBrowserDays,1);assert.equal(r.followFunnel.openToSubmitPct,50)
 assert.equal(r.followFunnel.lateWatchChoice,1);assert.equal(r.followFunnel.watchBrowserDays,1)
})

test('content cohort preserves first touch, separates channels and excludes old registrations',async()=>{
 const {contentAttribution}=await import('./charts-growth-extras.mjs')
 const content='20261208_abcdef123456',campaign='wallet_study'
 const x={source:'x',content,campaign,visitor:'a'}
 const tg={source:'telegram',content,campaign,visitor:'b'}
 const cohort=new Set(['a','b','c'])
 const first=new Map([['a',x],['b',tg],['c',{source:'direct'}]])
 const eligible=new Map([[1,{id:1,created_at:10}],[2,{id:2,created_at:1}],[3,{id:3,created_at:10}]])
 const attrs=new Map([[1,x],[2,tg],[3,{source:'x',visitor:'c'}]])
 const rows=contentAttribution({cohort,first,eligible,attrs,inWindow:t=>t>=5})
 assert.equal(rows.length,2)
 assert.deepEqual(rows.find(r=>r.source==='x'),{source:'x',content,campaign,firstVisitors:1,registrations:1,registrationPct:100})
 assert.equal(rows.find(r=>r.source==='telegram').registrations,0)
})
