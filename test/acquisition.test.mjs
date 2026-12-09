import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {attachAcquisition,validAcquisition} from '../services/accounts/acquisition.mjs'
import {classifySource,publicLanding} from '../public/seo/acquisition.mjs'
const origin='https://chats.polyease.app/'
test('coarse source classification and safe paths',()=>{
 assert.equal(classifySource('https://www.google.ca/search?q=private',origin),'google')
 assert.equal(classifySource('https://www.bing.com/search?q=private',origin),'bing')
 assert.equal(classifySource('https://t.co/a',origin),'x')
 assert.equal(classifySource('https://chats.polyease.app/en/',origin),null)
 assert.equal(classifySource('',origin+'?utm_source=telegram'),'telegram')
 assert.equal(classifySource('',origin),'direct')
 assert.equal(publicLanding('/account/private/'),'/other/')
 assert.equal(publicLanding('/en/learn/multi-chart-layout/'),'/en/learn/multi-chart-layout/')
 assert.equal(validAcquisition({visitor:'a'.repeat(32),source:'google',landing:'/en/?q=private'}),false)
 assert.equal(validAcquisition({visitor:'a'.repeat(32),source:'google',landing:'/en/secret-wallet/'}),false)
})
test('first source immutable, daily visits deduped, only new authenticated accounts attributed',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY,created_at INTEGER)')
 const t=Date.UTC(2026,10,27),a=attachAcquisition(db),v='a'.repeat(32)
 const b={visitor:v,source:'google',landing:'/en/learn/multi-chart-layout/'}
 db.prepare('INSERT INTO accounts VALUES (?,?)').run(1,t+500)
 db.prepare('INSERT INTO accounts VALUES (?,?)').run(2,t-500)
 assert.equal(a.record(b,null,t),true)
 a.record({...b,source:'x',landing:'/'},1,t+1000);a.record(b,2,t+2000)
 a.record(b,1,t+86400000)
 assert.equal(db.prepare('SELECT count(*) n FROM growth_acquisition_visits').get().n,2)
 assert.deepEqual({...db.prepare('SELECT source,landing,account_id FROM growth_acquisition_accounts').get()},{source:'google',landing:'/en/learn/multi-chart-layout/',account_id:1})
 assert.equal(db.prepare('SELECT count(*) n FROM growth_acquisition_accounts').get().n,1)
 db.close()
})

test('AI referrers and UTM use precise host matching before ordinary search',()=>{
 for(const [ref,tag,expected] of [['https://chatgpt.com/c/x','','chatgpt'],['','chatgpt.com','chatgpt'],['https://gemini.google.com/app','','gemini'],['https://claude.ai/chat/x','','claude'],['https://www.perplexity.ai/search/x','','perplexity'],['https://grok.com/','','grok'],['https://copilot.microsoft.com/','','copilot'],['https://chat.deepseek.com/','','deepseek'],['https://poe.com/','','other_ai'],['https://chatgpt.com.evil.example/','','referral']]){
  assert.equal(classifySource(ref,origin+(tag?'?utm_source='+tag:'')),expected)
 }
})

test('daily acknowledged acquisition is reused across reloads while new session and next day still submit',async()=>{
 const {createAcquisitionSender}=await import('../public/seo/acquisition.mjs')
 const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}}
 const local=storage(),session=storage(),calls=[];let clock=Date.UTC(2026,11,1),status=200
 const opts={storage:local,sessionStorage:session,now:()=>clock,fetcher:async(url,o)=>{calls.push(o.headers);return new Response('{}',{status,headers:{'Retry-After':'60'}})}}
 const b={visitor:'a'.repeat(32),source:'google',landing:'/'}
 let send=createAcquisitionSender(opts)
 await Promise.all(Array.from({length:10},()=>send(b)));assert.equal(calls.length,1)
 send=createAcquisitionSender(opts);await send(b);assert.equal(calls.length,1)
 const bound={binding:'binding-a',fingerprint:'digest-a'}
 await send(b,bound);await send(b,bound);assert.equal(calls.length,2);assert.equal(calls[1]['X-Charts-Session'],'binding-a')
 send=createAcquisitionSender(opts);await send(b,bound);assert.equal(calls.length,2)
 await send(b,{binding:'binding-b',fingerprint:'digest-b'});assert.equal(calls.length,3)
 clock+=86400000;status=429;assert.equal(await send(b),false);assert.equal(calls.length,4)
 send=createAcquisitionSender(opts);assert.equal(await send(b),false);assert.equal(calls.length,4)
 clock+=60000;status=200;assert.equal(await send(b),true);assert.equal(calls.length,5)
})

test('explicit question ID survives first-touch and registration; raw query text rejected',async()=>{
 const {classifyEntry}=await import('../public/seo/acquisition.mjs')
 assert.equal(classifyEntry(origin+'?entry=q10'),'Q10')
 for(const query of ['Q00','Q17','personal question','0x1234','Q01&entry=Q02']){
  if(query.includes('&')){assert.equal(classifyEntry(origin+'?entry='+query),null);continue}
  assert.equal(classifyEntry(origin+'?entry='+encodeURIComponent(query)),null)
 }
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY,created_at INTEGER);CREATE TABLE growth_acquisition_first(visitor TEXT PRIMARY KEY,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL) STRICT;CREATE TABLE growth_acquisition_accounts(account_id INTEGER PRIMARY KEY,visitor TEXT NOT NULL,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL,linked_at INTEGER NOT NULL) STRICT;')
 const t=Date.UTC(2026,11,3),a=attachAcquisition(db),visitor='b'.repeat(32),body={visitor,source:'chatgpt',landing:'/wallet-research/',entry:'Q10'}
 assert.equal(validAcquisition({...body,entry:'private text'}),false)
 assert.equal(a.record(body,null,t),true)
 db.prepare('INSERT INTO accounts VALUES (?,?)').run(9,t+10)
 assert.equal(a.record({...body,entry:'Q01'},9,t+20),true)
 assert.equal(db.prepare('SELECT entry FROM growth_acquisition_accounts WHERE account_id=9').get().entry,'Q10')
 db.close()
})

test('explicit content tags are allowlisted, immutable and backward compatible',async()=>{
 const {classifyContent}=await import('../public/seo/acquisition.mjs')
 const campaign='wallet_study',content='20261209_abcdef123456',tag='?utm_source=x&utm_campaign='+campaign+'&utm_content='+content
 assert.deepEqual(classifyContent(origin+tag,'x'),{campaign,content})
 assert.deepEqual(classifyContent(origin+tag,'google'),{})
 assert.deepEqual(classifyContent(origin+tag+'&utm_content='+content,'x'),{})
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY,created_at INTEGER)')
 const t=Date.UTC(2026,11,9),a=attachAcquisition(db),visitor='c'.repeat(32),body={visitor,source:'x',landing:'/wallet-research/detail/',campaign,content}
 assert.equal(validAcquisition({...body,content:'private text'}),false)
 assert.equal(validAcquisition({...body,source:'google'}),false)
 assert.equal(validAcquisition({...body,extra:'a'}),false)
 assert.equal(a.record(body,null,t),true)
 db.prepare('INSERT INTO accounts VALUES (?,?)').run(1,t+10)
 assert.equal(a.record({...body,content:'20261209_000000000000'},1,t+20),true)
 assert.deepEqual({...db.prepare('SELECT campaign,content FROM growth_acquisition_accounts').get()},{campaign,content})
 db.close()
})

test('share landing separates explicit share type from transport and official content',async()=>{
 const {firstTouch}=await import('../public/seo/acquisition.mjs')
 const tagged='?utm_source=telegram&utm_campaign=wallet_study&utm_content=20261209_abcdef123456'
 for(const [ref,source] of [['','direct'],['https://x.com/p','x'],['https://t.me/p','telegram'],['https://discord.com/channels/a','referral']]){
  const touch=firstTouch(origin+'?share=wallet',ref)
  assert.equal(touch.source,source)
  assert.equal(touch.shareType,'wallet')
 }
 assert.deepEqual(firstTouch(origin+tagged+'&share=fill',''),{landing:'/',source:'telegram',entry:null,shareType:'fill'})
 assert.deepEqual(firstTouch(origin+tagged,''),{landing:'/',source:'telegram',entry:null,campaign:'wallet_study',content:'20261209_abcdef123456'})
 for(const query of ['share=wallet&share=chart','share=0x123','share=','share=UNKNOWN']){
  assert.equal(firstTouch(origin+'?'+query,'').shareType,undefined)
 }
 const body={visitor:'a'.repeat(32),source:'direct',landing:'/',shareType:'portfolio'}
 for(const invalid of [{shareType:'private_data'},{shareType:null},{owner:'0x123'},{campaign:'wallet_study'},{content:'20261209_abcdef123456'}]){
  assert.equal(validAcquisition({...body,...invalid}),false)
 }
})

test('migrated first touch retains original share status for registration, old accounts stay unlinked',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY,created_at INTEGER);CREATE TABLE growth_acquisition_first(visitor TEXT PRIMARY KEY,source TEXT NOT NULL,landing TEXT NOT NULL,first_at INTEGER NOT NULL) STRICT;')
 const at=Date.UTC(2026,11,9),visitor='a'.repeat(32)
 db.prepare('INSERT INTO growth_acquisition_first VALUES (?,?,?,?)').run(visitor,'x','/',at)
 const tracker=attachAcquisition(db),record={visitor,source:'telegram',landing:'/',shareType:'leader'}
 db.prepare('INSERT INTO accounts VALUES (?,?)').run(1,at+10)
 db.prepare('INSERT INTO accounts VALUES (?,?)').run(2,at-10)
 assert.equal(tracker.record(record,1,at+20),true)
 assert.equal(tracker.record(record,2,at+20),true)
 assert.deepEqual(db.prepare('SELECT account_id,source,share_type FROM growth_acquisition_accounts').all().map(r=>({...r})),[{account_id:1,source:'x',share_type:null}])
 assert.throws(()=>db.prepare('UPDATE growth_acquisition_first SET share_type=?').run('owner-identifier'),/CHECK constraint/)
 db.close()
})

test('ops user shares count accounts and cohort browsers separately and retain test exclusions',async()=>{
 const {aggregateAcquisition}=await import('../ops/phase1/charts-acquisition.mjs')
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY,created_at INTEGER);CREATE TABLE growth_wallet_events(visitor TEXT,event TEXT,account_id INTEGER,first_at INTEGER)')
 const now=Date.UTC(2026,11,9),day=86400000,t=now-day+1000
 const evidence={eligible:[],excluded:new Set([99]),first:new Map(),allLinks:[]}
 const report=()=>aggregateAcquisition(db,evidence,{days:1,now})
 assert.equal(report().userShares,null)
 const tracker=attachAcquisition(db)
 const record=(char,tags,at,id=null)=>tracker.record({visitor:char.repeat(32),source:'direct',landing:'/',...tags},id,at)
 const signup=(id,char,tags={})=>{
  db.prepare('INSERT INTO accounts VALUES (?,?)').run(id,t+10)
  if(!evidence.excluded.has(id))evidence.eligible.push({id,created_at:t+10})
  assert.equal(record(char,tags,t+20,id),true)
 }
 record('a',{shareType:'wallet',source:'x'},t)
 signup(1,'a',{shareType:'fill'});signup(2,'a')
 record('b',{shareType:'wallet',source:'telegram'},t)
 record('c',{shareType:'wallet'},t-day);signup(3,'c')
 record('d',{shareType:'chart'},t);signup(99,'d')
 record('e',{shareType:'portfolio'},t)
 db.prepare('INSERT INTO growth_wallet_events VALUES (?,?,?,?)').run('e'.repeat(32),'connected',99,t)
 const official={source:'telegram',campaign:'wallet_study',content:'20261209_abcdef123456'}
 record('f',official,t);signup(4,'f',{shareType:'chart'})
 record('0',{shareType:'leader'},t)
 const r=report()
 assert.deepEqual(r.userShares.total,{firstVisitors:3,registrations:3,registrationVisitors:1,registrationPct:33.33})
 assert.deepEqual(r.userShares.byType.find(x=>x.type==='wallet'),{type:'wallet',firstVisitors:2,registrations:3,registrationVisitors:1,registrationPct:50})
 assert.equal(r.userShares.byType.find(x=>x.type==='fill').registrationPct,null)
 assert.equal(r.contentEntries.length,1)
 assert.equal(r.contentEntries[0].registrations,1)
 assert.equal(r.excludedKnownTestBrowsers,2)
 db.close()
})
