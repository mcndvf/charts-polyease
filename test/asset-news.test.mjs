import test from 'node:test'
import assert from 'node:assert/strict'
import {newsProfile,specificEvents,relevantMacroEvents,plannedNetworkEvents,safeNewsUrl,validateNews,filingTitle,validateMacroResults,NEWS_SOURCES} from '../public/asset-news.mjs'
import {describeMarket} from '../public/market-catalog.mjs'
import {parseOfficialNews,createOfficialNewsGateway} from '../services/data/asset-news-gateway.mjs'
import {parseBlsResults,createBlsResults} from '../services/data/bls-results.mjs'
import {createGatewayServer} from '../services/data/gateway.mjs'
import {NEWS_LOCALES} from '../public/asset-news-locale.mjs'
import {normalizeSecFilings} from '../services/data/sec-filings.mjs'
const now=Date.parse('2026-12-01T05:00:00Z'),entry=describeMarket
test('exact asset news identities differ for NBIS, BTC, gold, currencies and crypto networks',()=>{
 for(const [coin,source] of [['xyz:NBIS','nebius'],['BTC','bitcoin'],['xyz:GOLD','gold'],['xyz:EUR','ecb'],['SOL','solana'],['HYPE','hype']])assert.deepEqual(newsProfile(entry(coin)).direct,[source])
 assert.deepEqual(newsProfile({coin:'NBIS',ticker:'NBIS',category:'crypto'}).direct,[])
 assert.deepEqual(newsProfile({coin:'xyz:NBIS',ticker:'NBIS',category:'crypto'}).direct,[])
 assert.equal(newsProfile(entry('xyz:GOLD')).issuer,null);assert.deepEqual(newsProfile(entry('xyz:NBIS')).related,['nvidia'])
})
test('specific confirmed events expire; planned upgrades have no invented day',()=>{
 const n=specificEvents(entry('xyz:NBIS'),now);assert.equal(n.length,2);assert.equal(n[0].time,Date.parse('2026-12-01T13:50Z'))
 assert.equal(specificEvents(entry('BTC'),now).length,0);assert.equal(specificEvents(entry('xyz:CL'),now).length,5)
 assert.equal(specificEvents(entry('xyz:EUR'),now)[0].date,'2026-12-17')
 assert.equal(specificEvents(entry('xyz:SOXL'),now).length,2)
 assert.equal(specificEvents(entry('xyz:NBIS'),Date.parse('2027-01-01T00:00Z')).length,0)
 assert.equal(plannedNetworkEvents(entry('SOL'),now)[0].window,'2026-12');assert.equal(plannedNetworkEvents(entry('SOL'),now)[0].time,undefined)
 assert.equal(plannedNetworkEvents(entry('ETH'),now).length,0)
 assert.notDeepEqual(relevantMacroEvents(entry('xyz:CL'),now).map(x=>x.title),relevantMacroEvents(entry('BTC'),now).map(x=>x.title))
})
const rss='<rss><channel><item><title>Bitcoin Core &amp; update</title><link>https://bitcoincore.org/en/release-a/</link><pubDate>Mon, 30 Nov 2026 18:00:00 GMT</pubDate></item><item><title>Duplicate</title><link>https://bitcoincore.org/en/release-a/</link><pubDate>Mon, 30 Nov 2026 18:00:00 GMT</pubDate></item><item><title>Unsafe</title><link>https://example.org/en/release/</link><pubDate>Mon, 30 Nov 2026 18:00:00 GMT</pubDate></item></channel></rss>'
test('official RSS source and timestamps are verified; duplicates and foreign links removed',()=>{
 const x=parseOfficialNews(rss,'bitcoin',now);assert.equal(x.rows.length,1);assert.equal(x.rows[0].title,'Bitcoin Core & update');assert.equal(x.rows[0].time,Date.parse('2026-11-30T18:00Z'))
 assert.equal(safeNewsUrl('https://bitcoincore.org.evil.test/en/a','bitcoin'),null);assert.equal(safeNewsUrl('javascript:alert(1)','bitcoin'),null)
 assert.throws(()=>validateNews({...x,source:'gold'},'bitcoin',now));assert.throws(()=>parseOfficialNews('<html>Access denied</html>','bitcoin',now))
})
test('dated HTML and Atom update-only sources never fabricate publication times',()=>{
 const n='<title>Nebius Newsroom</title><a class="pc-basic-card" href="/newsroom/official-test"><h2><span>Company news</span></h2><span class="yfm yfm_constructor">November 30, 2026</span></a>'
 const g='<a href="/news-and-events/press-releases/gold-test"><wgc-card-content><h3>Gold demand</h3><span class="m-card__published"><time datetime="2026-11-30T12:00:00Z">30 November</time></span></wgc-card-content></a>'
 assert.deepEqual(parseOfficialNews(n,'nebius',now).rows[0],{title:'Company news',url:'https://nebius.com/newsroom/official-test',date:'2026-11-30',time:null,source:'nebius'})
 assert.equal(parseOfficialNews(g,'gold',now).rows[0].time,null)
 const atom='<feed><entry><title>Release 4.5</title><link rel="alternate" href="https://github.com/anza-xyz/agave/releases/tag/v4.5"/><updated>2026-11-30T15:00:00Z</updated></entry></feed>'
 assert.equal(parseOfficialNews(atom,'solana',now).rows[0].time,null)
 const tg='<title>Hyperliquid Announcements</title><div class="tgme_widget_message" data-post="hyperliquid_announcements/1"><div class="tgme_widget_message_text">Protocol upgrade announcement</div><time datetime="2026-11-30T15:00:00Z">15:00</time></div>'
 assert.equal(parseOfficialNews(tg,'hype',now).rows[0].url,'https://t.me/hyperliquid_announcements/1')
})
test('gateway uses fixed sources, shares cache and rejects arbitrary URLs',async()=>{
 let calls=0;const gateway=createOfficialNewsGateway({now:()=>now,fetcher:async(url,opts)=>{calls++;assert.equal(url,NEWS_SOURCES.bitcoin.url);assert.equal(opts.redirect,'error');return new Response(rss)}})
 const [a,b]=await Promise.all([gateway.load('bitcoin'),gateway.load('bitcoin')]);assert.deepEqual(a,b);assert.equal(calls,1)
 await gateway.load('bitcoin');assert.equal(calls,1);await assert.rejects(gateway.load('https://example.org'));assert.equal(calls,1)
 const s=createGatewayServer({database:':memory:',newsFetcher:async()=>new Response(rss)})
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
 try{const base='http://127.0.0.1:'+s.address().port;const r=await fetch(base+'/gateway/official-news/bitcoin');assert.equal(r.status,200);assert.equal((await r.json()).rows.length,1);assert.equal((await fetch(base+'/gateway/official-news/bitcoin?url=https://example.org')).status,404)}finally{await new Promise(resolve=>s.close(resolve))}
})
const points=(a,b,c)=>[{year:'2026',period:'M10',value:String(a)},{year:'2026',period:'M09',value:String(b)},{year:'2026',period:'M08',value:String(c)}]
const observations={status:'REQUEST_SUCCEEDED',Results:{series:[{seriesID:'CUSR0000SA0',data:points(110,100,95)},{seriesID:'CES0000000001',data:points(1200,1100,1050)},{seriesID:'WPSFD4',data:points(110,100,95)},{seriesID:'JTS000000000000000JOL',data:points(8000,7000,6500)}]}}
test('BLS values use consecutive months; no invented consensus',async()=>{
 const parsed=parseBlsResults(observations,now);assert.equal(parsed.rows.length,4)
 assert.equal(parsed.rows[0].actual,10);assert.equal(parsed.rows[1].actual,100);assert.equal(parsed.rows[1].previous,50)
 assert.equal(parsed.rows[3].actual,8000);assert.equal(parsed.rows[3].previous,7000)
 assert.equal(validateMacroResults(parsed,now).rows.length,4);assert.equal(parsed.rows[0].consensus,undefined)
 let calls=0;const g=createBlsResults({now:()=>now,fetcher:async(url,o)=>{calls++;assert.equal(o.method,'POST');assert.equal(JSON.parse(o.body).seriesid.length,4);return new Response(JSON.stringify(observations))}})
 await Promise.all([g.load(),g.load()]);assert.equal(calls,1)
})
test('SEC item codes produce factual headings; all 17 locales are complete',()=>{
 const doc={cik:1045810,name:'NVIDIA',filings:{recent:{form:['8-K'],accessionNumber:['0001045810-26-000001'],filingDate:['2026-11-30'],items:['2.02,9.01'],acceptanceDateTime:['2026-11-30T18:00:00Z']}}}
 const [f]=normalizeSecFilings(doc,'0001045810',now).rows;assert.deepEqual(f.items,['2.02','9.01']);assert.equal(filingTitle(f.form,f.items),'Financial results announcement')
 assert.equal(filingTitle('6-K'),'Foreign issuer report');assert.equal(Object.keys(NEWS_LOCALES).length,17)
 for(const labels of Object.values(NEWS_LOCALES))assert.deepEqual(Object.keys(labels),Object.keys(NEWS_LOCALES.en))
})
