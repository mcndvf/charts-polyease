import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readPublications} from './charts-growth-extras.mjs';
test('only verified publication receipts count, windowed and deduplicated',()=>{
 const dir=mkdtempSync(join(tmpdir(),'charts-publications-'));
 try{
 const now=Date.UTC(2026,11,9),r={status:'PUBLISHED',account:'polyease',content:'20261208_abcdef123456',campaign:'wallet_study',published_at:new Date(now-60000).toISOString(),post_url:'https://x.com/polyease/status/123',image_attached:true};
 writeFileSync(join(dir,r.content+'.json'),JSON.stringify(r));
 assert.equal(readPublications(1,now,dir).count,1);
 assert.equal(readPublications(1,now+86400000,dir).count,0);
 const bad={...r,content:'20261208_abcdef123457',post_url:'https://x.com/other/status/123'};
 writeFileSync(join(dir,bad.content+'.json'),JSON.stringify(bad));
 assert.equal(readPublications(1,now,dir).status,'UNAVAILABLE');
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('official Telegram count is current, not fabricated when unavailable',async()=>{
 const {readTelegramSubscribers}=await import('./charts-growth-extras.mjs');
 const dir=mkdtempSync(join(tmpdir(),'charts-tg-subscribers-')),file=join(dir,'subscribers.json'),now=Date.UTC(2026,11,9);
 try{
  assert.equal(readTelegramSubscribers(now,file).count,null);
  writeFileSync(file,JSON.stringify({schema:'charts.public-telegram-subscribers.v1',channel:'@chats_wallet_research',status:'AVAILABLE',count:2,observedAt:new Date(now-1000).toISOString()}));
  assert.equal(readTelegramSubscribers(now,file).count,2);
  assert.equal(readTelegramSubscribers(now+49*3600000,file).status,'STALE');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
