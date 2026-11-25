import test from 'node:test';import assert from 'node:assert/strict';
import {aggregateMinutes,heikinAshi} from '../public/markets/aggregation.mjs';
import {parseMarketFile} from '../public/markets/engine.mjs';
const m=60000,t=Date.UTC(2025,0,6),market={symbol:'BTC',venue:'EXAMPLE',source:'fixture',currency:'USD',type:'CRYPTO_PERP',priceType:'TRADE',session:'24x7 UTC',adjustment:'none'};
const rows=Array.from({length:20},(_,i)=>({timestamp:t+i*m,closeTime:t+(i+1)*m-1,open:100+i,high:102+i,low:99+i,close:101+i,volume:2,turnover:200+i}));
const bundle={schema:'charts.market_history.v1',market,period:'1m',retrievedAt:t+21*m,rows};
test('aggregation preserves identity, exact OHLCV/turnover, excludes incomplete buckets and reports whole gaps',async()=>{
 const s=await parseMarketFile(JSON.stringify(bundle),t+22*m),a=aggregateMinutes(s,'5m');
 assert.equal(a.rows.length,4);assert.deepEqual(a.market,market);assert.deepEqual(a.rows[0],{timestamp:t,closeTime:t+5*m-1,open:100,high:106,low:99,close:105,volume:10,turnover:1010});
 assert.equal(a.derivation.inputSha256,s.id);assert.equal(a.derivation.excluded.length,0);
 const g=aggregateMinutes({...s,rows:s.rows.filter((_,i)=>i!==2&&!(i>=5&&i<10)&&i!==19)},'5m');
 assert.equal(g.rows.length,1);assert.equal(g.derivation.excluded.length,2);assert.equal(g.derivation.missingWholeBuckets,1);
 const p=aggregateMinutes({...s,rows:s.rows.map((r,i)=>i===2?Object.fromEntries(Object.entries(r).filter(([k])=>k!=='turnover')):r)},'5m');assert.equal(p.rows[0].turnover,undefined);
 assert.throws(()=>aggregateMinutes({...s,market:{...s.market,session:'NYSE'}},'5m'));assert.throws(()=>aggregateMinutes({...s,rows:[...s.rows,s.rows[0]]},'5m'));
 for(let i=1;i<=rows.length;i++)assert.deepEqual(aggregateMinutes({...s,rows:rows.slice(0,i)},'5m').rows,a.rows.slice(0,Math.floor(i/5)));
});
test('Heikin Ashi is a display-only causal transform and resets across gaps',()=>{
 const h=heikinAshi(rows,m);assert.equal(h[0].open,100.5);assert.equal(h[0].close,100.5);assert.equal(h[1].open,100.5);assert.equal(h[1].close,101.5);
 assert.equal(Object.hasOwn(h[0],'volume'),false);assert.deepEqual(heikinAshi([rows[0],rows[3]],m)[1],heikinAshi([rows[3]],m)[0]);
 for(let i=1;i<=rows.length;i++)assert.deepEqual(heikinAshi(rows.slice(0,i),m),h.slice(0,i));
});
