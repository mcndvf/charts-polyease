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
