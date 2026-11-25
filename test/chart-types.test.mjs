import test from 'node:test';import assert from 'node:assert/strict';
import{chartSpec,CHART_TYPES,rendererStyles,displayRows,validChartSpec}from'../public/chart-types.mjs';
import{isObserved}from'../public/observed-view.mjs';
import{validWorkspace,workspaceJSON}from'../public/workspace.mjs';
test('chart spec migration, strict validation and per-pane round trip',()=>{
 const a={layout:2,theme:'dark',watch:['BTC'],syncSymbol:false,syncPeriod:false,panes:[{coin:'BTC',period:'1h',indicators:[],drawingsByMarket:{}},{coin:'ETH',period:'1h',indicators:[],drawingsByMarket:{}}]};
 assert.ok(validWorkspace(a));assert.equal(chartSpec(a.panes[0].chart).type,'candles');
 a.panes[0].chart={...chartSpec(),type:'heikin',scale:'log',up:'#012345'};
 a.panes[1].chart={...chartSpec(),type:'markers',side:'left',reverse:true};
 assert.deepEqual(JSON.parse(workspaceJSON(a)),a);
 for(const k of Object.keys(CHART_TYPES)){assert.ok(validChartSpec({...chartSpec(),type:k}));if(!isObserved({type:k}))assert.ok(rendererStyles({...chartSpec(),type:k}).candle.type);}
 assert.equal(rendererStyles(a.panes[0].chart).yAxis.type,'log');assert.equal(rendererStyles(a.panes[1].chart).candle.bar.upColor,'transparent');
 assert.equal(validChartSpec({...chartSpec(),type:'renko'}),true);assert.equal(validChartSpec({...chartSpec(),type:'renko',event:{count:0}}),false);
 assert.equal(validChartSpec({...chartSpec(),up:'red'}),false);
 a.panes[1].chart.type='unsupported';assert.equal(validWorkspace(a),false);
});
test('HA causal batch transformation preserves original inputs, gap reset and source timestamps',()=>{
 const rows=[{timestamp:0,closeTime:59999,open:10,high:14,low:9,close:13,volume:2},{timestamp:60000,closeTime:119999,open:13,high:15,low:12,close:14,volume:3},{timestamp:180000,closeTime:239999,open:20,high:23,low:18,close:22,volume:4}];
 const before=structuredClone(rows),s={...chartSpec(),type:'heikin'},out=displayRows(rows,s,60000);
 assert.equal(out[0].open,11.5);assert.equal(out[0].close,11.5);assert.equal(out[1].open,11.5);assert.equal(out[1].low,11.5);assert.equal(out[2].open,21);assert.equal(out[2].timestamp,180000);assert.deepEqual(rows,before);
 for(let n=1;n<=rows.length;n++)assert.deepEqual(displayRows(rows.slice(0,n),s,60000),out.slice(0,n));
 assert.deepEqual(displayRows(rows,chartSpec(),60000),rows);
});
