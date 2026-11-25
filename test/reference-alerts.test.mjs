import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'
import {attachReferenceAlerts,startReferencePoll} from '../services/accounts/reference-alerts.mjs'
const header='KEY,FREQ,CURRENCY,CURRENCY_DENOM,TIME_PERIOD,OBS_VALUE,OBS_STATUS,OBS_CONF\n'
const now=Date.UTC(2026,10,25,15)
const raw=header+['2026-11-23','2026-11-24','2026-11-25'].map(d=>'EXR.D.USD.EUR.SP00.A,D,USD,EUR,'+d+',1.2,A,F').join('\n')
const evidence={raw,digest:createHash('sha256').update(raw).digest('hex'),retrieved:now}
function setup(){const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY); INSERT INTO accounts VALUES(1),(2)');return{db,a:attachReferenceAlerts(db)}}
test('account scoped one-shot reference alerts ignore dates at or before creation',()=>{const{db,a}=setup();try{const one=a.add(1,{currency:'USD',op:'gte',threshold:1.1},Date.UTC(2026,10,24));a.add(2,{currency:'USD',op:'gte',threshold:1.1},now);assert.equal(a.cancel(2,one.id),false);assert.equal(a.process('USD',evidence,now),1);assert.equal(a.process('USD',evidence,now),0);assert.equal(a.list(1).events[0].observed_date,'2026-11-25');assert.equal(a.list(2).events.length,0);assert.equal(a.list(1).rules[0].enabled,0)}finally{db.close()}})
test('tampering or canceled rule does not deliver',()=>{const{db,a}=setup();try{const r=a.add(1,{currency:'USD',op:'lte',threshold:2},Date.UTC(2026,10,24));assert.throws(()=>a.process('USD',{...evidence,digest:'bad'},now));assert.equal(a.cancel(1,r.id),true);assert.equal(a.process('USD',evidence,now),0)}finally{db.close()}})
test('background poll shares one request for many account rules, no browser needed',async()=>{const{db,a}=setup();let n=0;const created=Date.UTC(2026,10,24);for(const id of [1,2])a.add(id,{currency:'USD',op:'gte',threshold:1},created);const p=startReferencePoll(a,{now:()=>now,fetcher:async()=>{n++;return new Response(raw,{headers:{'x-source':'ECB statistics','x-data-sha256':evidence.digest,'x-retrieved-at':new Date(now).toISOString()}})}});try{for(let i=0;i<20&&!a.list(1).events.length;i++)await new Promise(r=>setTimeout(r,5));assert.equal(n,1);assert.equal(a.list(1).events.length,1);assert.equal(a.list(2).events.length,1)}finally{p.close();db.close()}})

