import test from 'node:test';import assert from 'node:assert/strict';import {createSnapshot} from '../public/research.mjs';import {jointScreen} from '../public/chain/joint.mjs';
test('joint as-of screen preserves distinct inputs, rejects future and stale evidence',async()=>{
 const t=600000,s=await createSnapshot({coin:'BTC',period:'1m'},[{timestamp:t-60000,open:10,high:10,low:10,close:10,volume:1}],{capturedAt:t,source:'file'});
 const chain={hash:'a',payload:{asset:'BTC',available_from_ms:t,captured_at_ms:t,rows:[{component:'flow',field:'net',status:'observed',source_as_of_ms:t-5,value:2,provider:'fixture'}]}};
 const a={hash:'b',payload:{coin:'BTC',source:s.metadata.market.id,end_ms:t,records:[{kind:'context',received:t-1,data:{funding:.01}}]}};
 const config={asOfMs:t,maxAgeMs:60000,technical:{indicator:'close',params:[],field:'close',op:'gte',threshold:9},chain:{component:'flow',field:'net',op:'gte',threshold:1},derivative:{field:'funding',op:'lte',threshold:.02}};
 const input={snapshots:[s],chains:[chain],archives:[a]};
 assert.equal(jointScreen(input,config).matched,1);
 assert.equal(jointScreen(input,{...config,asOfMs:t-1}).results.length,0);
 assert.equal(jointScreen(input,{...config,asOfMs:t+60001}).matched,0);
 assert.equal(jointScreen({...input,archives:[]},config).matched,0);
 assert.equal(jointScreen({...input,archives:[]},{...config,mode:'any'}).matched,1);
 assert.equal(jointScreen({...input,archives:[{...a,payload:{...a.payload,end_ms:t+1}}]},config).results[0].fields[2].value,null);
});
