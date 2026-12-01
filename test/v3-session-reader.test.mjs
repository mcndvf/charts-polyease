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

test('full snapshot shares idle and monitor reads without retaining successful identity',async()=>{
 const {createSessionSnapshotReader}=await import('../public/v3/session-reader.mjs');
 let calls=0,release;
 const read=createSessionSnapshotReader(async()=>{calls++;await new Promise(r=>release=r);return Response.json({binding:'session-'+calls,address:'0x'+'a'.repeat(40)})});
 const monitor=read(),idle=read();assert.equal(calls,1);release();
 const [a,b]=await Promise.all([monitor,idle]);assert.equal(a.binding,'session-1');assert.equal(b.address,'0x'+'a'.repeat(40));
 const next=read();assert.equal(calls,2);release();assert.equal((await next).binding,'session-2');
});

test('session 429 honors actual retry deadline, including subsequent readers, but 401 is never cached',async()=>{
 const {createSessionSnapshotReader}=await import('../public/v3/session-reader.mjs');
 let clock=1000,calls=0,status=429;
 const read=createSessionSnapshotReader(async()=>{calls++;return Response.json(status===200?{binding:'fresh'}:{error:'denied'},{status,headers:{'Retry-After':'30'}})},'Sign in',{now:()=>clock});
 await assert.rejects(read(),{status:429,retryAfter:'30'});
 clock+=10000;await assert.rejects(read(),{status:429,retryAfter:'20'});assert.equal(calls,1);
 clock+=20000;status=401;await assert.rejects(read(),{status:401});assert.equal(calls,2);
 status=200;assert.equal((await read()).binding,'fresh');assert.equal(calls,3);
});
