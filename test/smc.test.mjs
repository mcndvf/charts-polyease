import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateIndicator} from '../public/indicators.mjs';
import {guideFor,searchGuide} from '../public/indicator-guide.mjs';

const candle=(i,high,low,close,open=close)=>({timestamp:i*60000,open,high,low,close,volume:100});
test('SMC search, overlay and causal prefix stability',()=>{
 assert.equal(guideFor('SMC','zh-CN').main,true);
 assert.equal(searchGuide('聪明钱', 'all',{lang:'zh-CN'})[0].name,'SMC');
 const rows=Array.from({length:35},(_,i)=>candle(i,100+Math.sin(i)*4,90+Math.sin(i)*4,95+Math.sin(i)*4));
 const full=calculateIndicator(rows,'SMC',[2,20,10],60000);
 for(let i=1;i<=rows.length;i++)assert.deepEqual(calculateIndicator(rows.slice(0,i),'SMC',[2,20,10],60000),full.slice(0,i));
});
test('FVG starts on third candle and closes only on later invalidation',()=>{
 const rows=[candle(0,10,8,9),candle(1,12,9,11),candle(2,15,11,14),candle(3,14,9,9)];
 const out=calculateIndicator(rows,'SMC',[2,20,10],60000);
 assert.equal(out[1].zones.length,0);
 assert.equal(out[2].zones.find(z=>z.kind==='FVG'&&z.direction===1)?.active,true);
 assert.equal(out[3].zones.find(z=>z.kind==='FVG'&&z.direction===1)?.active,false);
 assert.equal(out[3].zones.find(z=>z.kind==='FVG'&&z.direction===1)?.end,3);
});
test('BOS and CHoCH are stamped on the confirming break, never on pivot bars',()=>{
 const prices=[10,12,15,12,10,8,11,14,17,13,9,6];
 const rows=prices.map((x,i)=>candle(i,x+.5,x-.5,x,x-.2));
 const out=calculateIndicator(rows,'SMC',[2,20,10],60000);
 assert.ok(out.slice(0,8).every(e=>!e.structure));
 assert.equal(out[8].structure,'BOS');assert.equal(out[8].direction,1);
 assert.equal(out[11].structure,'CHoCH');assert.equal(out[11].direction,-1);
});

import {validIndicatorTemplate} from '../public/workspace.mjs';
test('SMC can be added to and saved with the workspace',()=>assert.ok(validIndicatorTemplate([{name:'SMC',calcParams:[3,80,10]}])));

test('forming candle does not publish an unconfirmed structure event',async()=>{
 const {instanceIndicatorRows}=await import('../public/indicators.mjs')
 const rows=[candle(0,10,8,9),candle(1,12,9,11),candle(2,15,11,14)]
 const now=Math.floor(Date.now()/60000)*60000
 rows.forEach((r,i)=>r.timestamp=now-(2-i)*60000)
 assert.equal(instanceIndicatorRows(rows,'SMC',[2,20,10],60000).at(-1).zones.length,0)
})
