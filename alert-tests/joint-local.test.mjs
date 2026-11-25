import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {createJointAlertStore} from '../services/alerts/joint-local.mjs';
const pack=p=>{const payload_json=JSON.stringify(p);return JSON.stringify({payload_json,sha256:createHash('sha256').update(payload_json).digest('hex')})};
const t=Date.UTC(2025,0,1,1),config={assets:['BTC','ETH'],assetMode:'all',maxAgeMs:120000,technical:{indicator:'close',params:[],field:'close',op:'gte',threshold:9},chain:{component:'flow',field:'net',op:'gte',threshold:1},derivative:{field:'funding',op:'lte',threshold:.02},mode:'all'};
const prices=JSON.stringify({assets:['BTC','ETH'].map(coin=>({coin,period:'1m',rows:[{timestamp:t-60000,open:10,high:10,low:10,close:10,volume:1}]}))});
const chain=asset=>pack({schema:'charts.chain_observation.v1',asset,captured_at_ms:t,source_generated_ms:t,available_from_ms:t,historical_availability_verified:false,rows:[{component:'flow',field:'net',provider:'fixture',source_status:'ok',status:'observed',source_as_of_ms:t,value:2}]});
const archive=coin=>pack({schema:'charts.observed_market_archive.v1',coin,source:'HYPERLIQUID:PERP:'+coin+':USD:TRADE',start_ms:t-100,end_ms:t,completeness:'observed_only_no_exchange_sequence_guarantee',records:[{kind:'context',received:t,data:{funding:.01}}]});
test('background joint rule requires all assets, respects age and persists one trigger only',async()=>{
 let now=t;const db=createJointAlertStore({now:()=>now});
 try{
 const id=db.add(config);assert.equal(db.add(config),id);
 const b={prices,chains:[chain('BTC')],archives:[archive('BTC'),archive('ETH')]};
 assert.equal((await db.poll(JSON.stringify(b))).length,0);
 b.chains.push(chain('ETH'));const raw=JSON.stringify(b);
 assert.equal((await db.poll(raw)).length,1);assert.equal((await db.poll(raw)).length,0);
 const e=db.events()[0];assert.equal(e.ruleId,id);assert.equal(e.evidence.rawInput,raw);assert.equal(e.evidence.result.matched,2);assert.equal(e.evidence.delivery,'local_persisted_only');
 const second=db.add({...config,maxAgeMs:1000});now+=120001;assert.equal((await db.poll(raw)).length,0);assert.equal(db.events().some(x=>x.ruleId===second),false)
 }finally{db.close()}
});
