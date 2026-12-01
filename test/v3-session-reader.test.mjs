import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionReader} from '../public/v3/session-reader.mjs';

test('concurrent reads share one session request and later reads check again',async()=>{
 let calls=0,release;
 const fetcher=async(url,options)=>{
  calls++;assert.equal(url,'/account/api/session');assert.equal(options.cache,'no-store');
  await new Promise(resolve=>{release=resolve});
  return {ok:true,json:async()=>({binding:'session-'+calls})};
 };
 const read=createSessionReader(fetcher);
 const first=read(),second=read();
 assert.equal(calls,1);release();
 assert.deepEqual(await Promise.all([first,second]),['session-1','session-1']);
 const third=read();assert.equal(calls,2);release();assert.equal(await third,'session-2');
});

test('errors reach every caller and do not persist',async()=>{
 let calls=0;
 const read=createSessionReader(async()=>{calls++;return calls===1?{ok:false}:{ok:true,json:async()=>({binding:'new'})}},'Sign in');
 const results=await Promise.allSettled([read(),read()]);
 assert.equal(calls,1);
 assert.deepEqual(results.map(x=>x.reason?.message),['Sign in','Sign in']);
 assert.equal(await read(),'new');assert.equal(calls,2);
});
