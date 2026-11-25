import test from 'node:test';import assert from 'node:assert/strict';import {createPaperBroker} from '../public/portfolio/broker.mjs';import {PAPER_KEY} from '../public/portfolio/paper.mjs';
test('paper adapter uses existing ledger and locks, and rejects every live order action',async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},calls=[];
 const broker=createPaperBroker({storage,locks:{request:async(k,fn)=>{calls.push(k);return fn()}},now:()=>123});
 const fill={coin:'BTC',side:'buy',quantity:2,price:100,fee:1,time:0};
 const result=await broker.recordManualFill(fill);assert.equal(result.cash,9799);assert.equal(result.fills[0].time,123);assert.deepEqual(broker.getAccount(),result);assert.deepEqual(calls,[PAPER_KEY]);assert.equal(broker.capabilities.liveOrders,false);
 const before=map.get(PAPER_KEY);await assert.rejects(broker.placeOrder(fill),/disabled/);await assert.rejects(broker.cancelOrder('x'),/disabled/);assert.equal(map.get(PAPER_KEY),before);
 await assert.rejects(createPaperBroker({storage}).recordManualFill(fill),/Web Locks/);
});
