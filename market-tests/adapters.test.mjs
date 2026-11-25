import test from 'node:test';import assert from 'node:assert/strict';import {convertExchangeHistory} from '../public/markets/adapters.mjs';import {parseMarketFile} from '../public/markets/engine.mjs';import {createLocalHistory} from '../services/data/local-history.mjs';
const t=Date.UTC(2025,0,1),m=60000,now=t+5*m,settings={adapter:'binance-spot',symbol:'BTCUSDT',currency:'USDT',period:'1m',timeUnit:'us',retrievedAt:now,permittedLocalUse:true};
const bin=(i,scale)=>[String((t+i*m)*scale),10,12,9,11,3,String((t+(i+1)*m)*scale-1),32,5,1,10,0].join(',');
test('Binance microseconds and milliseconds preserve inclusive close and turnover, gaps are not filled',async()=>{
 const x=await convertExchangeHistory([bin(0,1000),bin(2,1000)].join('\n'),settings,now);
 assert.equal(x.rows[0].timestamp,t);assert.equal(x.rows[0].closeTime,t+m-1);assert.equal(x.rows[0].turnover,32);assert.equal(x.derivation.missingBars,1);
 const y=await convertExchangeHistory(bin(0,1),{...settings,timeUnit:'ms'},now);assert.deepEqual(y.rows[0],x.rows[0]);
 await assert.rejects(convertExchangeHistory(bin(0,1000),{...settings,timeUnit:'ms'},now));await assert.rejects(convertExchangeHistory(bin(0,1000),{...settings,permittedLocalUse:false},now));
 await assert.rejects(convertExchangeHistory([bin(0,1000),bin(0,1000)].join('\n'),settings,now));
 await assert.rejects(convertExchangeHistory(bin(5,1000),settings,now));
 const f=await convertExchangeHistory(bin(0,1),{...settings,adapter:'binance-usdm',timeUnit:'ms'},now);assert.equal(f.market.type,'CRYPTO_PERP');
 const c=await convertExchangeHistory(JSON.stringify([[t/1000+120,9,12,10,11,3],[t/1000,9,12,10,11,3]]),{...settings,adapter:'coinbase-exchange',symbol:'BTC-USD',currency:'USD',timeUnit:'s'},now);
 assert.equal(c.rows[0].timestamp,t);assert.equal(c.rows[0].volume,3);assert.equal(c.rows[0].turnover,undefined);assert.equal(c.derivation.missingBars,1);
 const store=createLocalHistory({now:()=>now});try{for(const a of [x,f,c])await store.add(JSON.stringify(a));assert.equal(store.list().series.length,3);assert.equal((await parseMarketFile(JSON.stringify(c),now)).market.venue,'Coinbase Exchange')}finally{store.close()}
});
