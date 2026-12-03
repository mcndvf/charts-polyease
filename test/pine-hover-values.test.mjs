import test from 'node:test'
import assert from 'node:assert/strict'
import {pineHoverValues,alignPinePlots} from '../public/workspace-pine.mjs'
test('Pine readout uses exact timestamp and actual numeric plot values, not cursor height',()=>{
 const plots=[{title:'Williams Vix Fix',points:[{timestamp:1000,value:9.067375},{timestamp:2000,value:0},{timestamp:3000,value:null},{timestamp:4000,value:-3.123456789}]},{title:'Threshold',points:[{timestamp:1000,value:20},{timestamp:2000,value:20},{timestamp:3000,value:20}]}]
 const reports=[{name:'WVF',paneId:'sub',result:{plots}},{name:'SMA',paneId:'candle_pane',result:{plots:[{title:'SMA',points:[{timestamp:1000,value:29051.8}]}]}}]
 const values=t=>pineHoverValues(reports,t,'sub').map(v=>v.value)
 assert.deepEqual(values(1000),[9.067375,20]);assert.deepEqual(values(2000),[0,20]);assert.deepEqual(values(3000),[null,20]);assert.deepEqual(values(4000),[-3.123456789,null]);assert.deepEqual(values(1500),[null,null]);assert.deepEqual(values(5000),[null,null]);assert.deepEqual(pineHoverValues(reports,NaN),[])
 assert.deepEqual(pineHoverValues(reports,1000,'candle_pane').map(v=>v.value),[29051.8]);assert.equal(pineHoverValues(reports,1000).length,3)
 assert.deepEqual(alignPinePlots([{timestamp:1000},{timestamp:2000},{timestamp:3000}],plots),[{p0:9.067375,p1:20},{p0:0,p1:20},{p1:20}])
 const updated={...reports[0],result:{plots:[{title:'WVF',points:[{timestamp:1000,value:1e-9}]}]}}
 assert.equal(pineHoverValues([updated],1000,'sub')[0].value,1e-9)
})
