import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readdirSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildMessages,publish} from './wallet_public_telegram.mjs';
const now=Date.UTC(2026,11,8,15,40),address='0x'+'a'.repeat(40),content='20261208_abcdef123456',campaign='wallet_activity';
const item={address,content,campaign,text:'Public wallet fill; not a signal.',telegram_url:'https://chats.polyease.app/wallet-research/'+address+'/?utm_source=telegram&utm_medium=social&utm_campaign='+campaign+'&utm_content='+content};
const batch={schema:'charts.wallet-daily-content.v1',generated_ms:now-600000,universe:129,available_weekly_samples:29,status:'DRAFT_ONLY',items:[item]};
test('only current-day public research and a coverage-labelled summary',()=>{
 const rows=buildMessages(batch,now);
 assert.equal(rows.length,2);assert.match(rows[0].body,/utm_source=telegram/);assert.match(rows[1].body,/29 have usable/);
 assert.throws(()=>buildMessages(batch,now+86400000),/STALE/);
 assert.throws(()=>buildMessages({...batch,items:[{...item,telegram_url:'https://example.org/'}]},now),/INVALID_PUBLIC_ITEM/);
 assert.deepEqual(buildMessages({...batch,status:'NO_ELIGIBLE_CONTENT',items:[]},now),[]);
});
test('fixed public destination, confirmed receipts, duplicate prevention and fail closed',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'tg-public-'));const rows=buildMessages(batch,now);let calls=0;
 try{
  const sender={botUsername:'polyease_bot',send:async(chat,m)=>{assert.equal(chat,'@chats_wallet_research');assert.ok(m.body.includes('chats.polyease.app'));calls++;return {ok:true}}};
  await assert.rejects(publish(rows,{...sender,botUsername:'wrong'},dir),/EXPECTED_BOT/);
  assert.equal((await publish(rows,sender,dir)).length,2);assert.equal(calls,2);
  assert.equal((await publish(rows,sender,dir))[0].status,'ALREADY_SENT');assert.equal(calls,2);
  const extra={...rows[0],id:'20261208_000000000000'};
  await assert.rejects(publish([extra],{...sender,send:async()=>({ok:false})},dir),/DELIVERY_UNCONFIRMED/);
  await assert.rejects(publish([extra],sender,dir),/PREVIOUS_DELIVERY_UNCERTAIN/);assert.equal(calls,2);
  assert.equal(JSON.parse(readFileSync(join(dir,extra.id+'.json'),'utf8')).status,'DELIVERY_UNCONFIRMED');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
