import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hyperliquidCandleRequest,hyperliquidWeeksFromDays,mondayWeekStart,normalizeHistory} from '../public/market.mjs'
import {validateArchiveRows} from '../public/history-archive.mjs'
import {parseMitDataset} from '../public/pine/mit-dataset.mjs'
import {pineDataset} from '../public/workspace-pine.mjs'
import {failureDiagnostic} from '../public/pine/failure-diagnostics.mjs'

const DAY=86400000,WEEK=604800000,MONDAY=Date.UTC(2025,0,6)
const day=(t,i)=>({t,T:t+DAY-1,s:'BTC',i:'1d',o:String(100+i),c:String(101+i),h:String(103+i),l:String(99+i),v:'2.5',n:3})
const days=(start,n)=>Array.from({length:n},(_,i)=>day(start+i*DAY,i))

test('Hyperliquid weekly requests read daily candles from the Monday week start',()=>{
 assert.deepEqual(hyperliquidCandleRequest({coin:'BTC',interval:'1w',startTime:MONDAY+3*DAY,endTime:9}),{coin:'BTC',interval:'1d',startTime:MONDAY,endTime:9})
 assert.deepEqual(hyperliquidCandleRequest({coin:'BTC',interval:'1d',startTime:5,endTime:9}),{coin:'BTC',interval:'1d',startTime:5,endTime:9})
 assert.equal(mondayWeekStart(MONDAY+6*DAY+1),MONDAY)
})

test('daily candles aggregate to Monday weeks accepted by the archive and Pine',()=>{
 const weeks=hyperliquidWeeksFromDays([...days(MONDAY,14),...days(MONDAY+14*DAY,2)],MONDAY+15*DAY)
 assert.deepEqual(weeks[0],{t:MONDAY,T:MONDAY+WEEK-1,s:'BTC',i:'1w',o:'100',c:'107',h:'109',l:'99',v:'17.5',n:21})
 assert.equal(weeks.length,3);assert.equal(weeks[2].c,'102')
 const now=MONDAY+15*DAY
 assert.equal(validateArchiveRows(weeks.slice(0,2),{coin:'BTC',period:'1w'},MONDAY,MONDAY+2*WEEK-1,now).length,2)
 const {rows}=normalizeHistory(weeks,{coin:'BTC',period:'1w'})
 const {dataset}=pineDataset(rows,{symbol:'HYPERLIQUID:PERP:BTC:USD:TRADE',interval:WEEK,now})
 assert.equal(parseMitDataset(dataset,{allowWeekly:true}).candles.length,2)
})

test('workspace data-stage failures have fixed reasons',()=>{
 for(const [message,reason] of [['Invalid history data','history_invalid'],['无有效历史行情','history_missing'],['Pine chart context changed','chart_context_changed'],['Shared historical data temporarily unavailable','history_shared_unavailable']])
  assert.equal(failureDiagnostic(Error(message),{stage:'data',surface:'workspace'}).reason,reason)
})

test('incomplete historical weeks are excluded; a forming week must start on Monday',()=>{
 const now=MONDAY+2*WEEK+DAY
 assert.deepEqual(hyperliquidWeeksFromDays([...days(MONDAY+DAY,6),...days(MONDAY+WEEK,7),...days(MONDAY+2*WEEK,2)],now).map(r=>r.t),[MONDAY+WEEK,MONDAY+2*WEEK])
 assert.deepEqual(hyperliquidWeeksFromDays(days(MONDAY+2*WEEK+DAY,1),now),[])
})
