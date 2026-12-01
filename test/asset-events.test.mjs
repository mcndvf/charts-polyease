import test from 'node:test'
import assert from 'node:assert/strict'
import {secIdentity,upcomingMacroEvents,upcomingEarnings,validateFilings,EVENT_LOCALES} from '../public/asset-events.mjs'
import {normalizeSecFilings} from '../services/data/sec-filings.mjs'
import {createSecGateway} from '../services/data/sec-gateway.mjs'
import {createGatewayServer} from '../services/data/gateway.mjs'
const now=Date.parse('2026-11-30T20:00:00Z'),cik='0001045810'
const fixture={cik,name:'NVIDIA CORP',filings:{recent:{form:['8-K','10-Q','4','8-K','6-K'],accessionNumber:['0001045810-26-000002','0001045810-26-000001','0001045810-26-000003','0001045810-26-000002','0001045810-26-000004'],filingDate:['2026-11-29','2026-11-20','2026-11-28','2026-11-29','2026-12-01']}}}
test('explicit reference mapping never matches ticker alone or unrelated venues',()=>{
 assert.equal(secIdentity('xyz:NVDA').cik,cik)
 for(const coin of ['NVDA','flx:NVDA','xyz:SNXX','xyz:SKHX','xyz:UNKNOWN','__proto__'])assert.equal(secIdentity(coin),null)
})
test('official calendar contains only future confirmed scheduled timestamps and expires',()=>{
 const events=upcomingMacroEvents(now)
 assert.equal(events.length,6)
 assert.equal(events.find(e=>e.title==='CPI').time,Date.parse('2026-12-10T13:30:00Z'))
 assert.equal(upcomingMacroEvents(Date.parse('2027-01-01T00:00:00Z')).length,0)
 assert.equal(Object.keys(EVENT_LOCALES).length,17)
})
test('filing metadata excludes future, irrelevant and duplicated entries; rejects identity mismatch and arbitrary links',()=>{
 const normalized=normalizeSecFilings(fixture,cik,now)
 assert.deepEqual(normalized.rows.map(x=>x.form),['8-K','10-Q'])
 assert.equal(validateFilings(normalized,cik,now).rows.length,2)
 assert.throws(()=>normalizeSecFilings({...fixture,cik:'123'},cik,now))
 assert.throws(()=>validateFilings({...normalized,rows:[{...normalized.rows[0],url:'https://example.com'}]},cik,now))
})
test('SEC gateway reuses shared cache and queue, denies unmapped CIK, requests fixed official endpoint',async()=>{
 let calls=0
 const sec=createSecGateway({enabled:true,userAgent:'Test fixture test@example.invalid',now:()=>now,fetcher:async(url,options)=>{calls++;assert.equal(url,'https://data.sec.gov/submissions/CIK'+cik+'.json');assert.equal(options.redirect,'error');return new Response(JSON.stringify(fixture))}})
 try{
 const [a,b]=await Promise.all([sec.filings(cik),sec.filings(cik)])
 assert.deepEqual(a,b);assert.equal(calls,1)
 await sec.filings(cik);assert.equal(calls,1)
 await assert.rejects(sec.filings('0000000123'));assert.equal(calls,1)
 }finally{sec.close()}
})
test('public route delivers official filing metadata with source header',async()=>{
 const server=createGatewayServer({database:':memory:',secEnabled:true,secUserAgent:'Test fixture test@example.invalid',secFetcher:async()=>new Response(JSON.stringify(fixture))})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
 const base='http://127.0.0.1:'+server.address().port
 const response=await fetch(base+'/gateway/sec-filings/'+cik)
 assert.equal(response.status,200);assert.equal(response.headers.get('X-Source'),'SEC EDGAR')
 assert.equal((await response.json()).cik,cik)
 assert.equal((await fetch(base+'/gateway/sec-filings/0000000123')).status,503)
 assert.equal((await fetch(base+'/gateway/sec-filings/'+cik+'?url=https://example.com')).status,404)
 }finally{await new Promise(resolve=>server.close(resolve))}
})
import {parseBlsCalendar,createBlsCalendar,BLS_URL} from '../services/data/bls-calendar.mjs'
import {validateBlsEvents} from '../public/asset-events.mjs'
const ics='BEGIN:VCALENDAR\nPRODID:Bureau of Labor Statistics\nBEGIN:VEVENT\nDTSTART;TZID=US-Eastern:20261210T083000\nSUMMARY:Consumer Price Index\nEND:VEVENT\nBEGIN:VEVENT\nDTSTART;TZID=US-Eastern:20261215T083000\nSUMMARY:Producer Price Index\nEND:VEVENT\nEND:VCALENDAR'
test('official BLS calendar parses Eastern time and refresh supersedes static BLS dates',async()=>{
 const rows=parseBlsCalendar(ics,now)
 assert.deepEqual(rows.map(x=>x.title),['CPI','PPI'])
 assert.equal(rows[0].time,Date.parse('2026-12-10T13:30Z'))
 let calls=0
 const bls=createBlsCalendar({now:()=>now,fetcher:async url=>{assert.equal(url,BLS_URL);calls++;return new Response(ics)}})
 const [a,b]=await Promise.all([bls.load(),bls.load()]);assert.deepEqual(a,b);assert.equal(calls,1)
 assert.equal(validateBlsEvents(a,now).rows.length,2)
 assert.equal(upcomingMacroEvents(now,a).filter(e=>e.source==='BLS').length,2)
 assert.throws(()=>parseBlsCalendar('<html>denied</html>',now))
})

test('earnings dates match the exact issuer and expire in US Eastern time',()=>{assert.equal(upcomingEarnings('xyz:AVGO',now).date,'2026-12-09');assert.equal(upcomingEarnings('xyz:ORCL',now).date,'2026-12-14');assert.equal(upcomingEarnings('xyz:MU',now).date,'2026-12-17');assert.equal(upcomingEarnings('AVGO',now),null);assert.equal(upcomingEarnings('xyz:AVGO',Date.parse('2026-12-10T05:00Z')),null)})
