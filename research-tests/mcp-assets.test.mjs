import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {publicHandler} from '../services/mcp/public-research.mjs';
import {classifySource,publicLanding} from '../public/seo/acquisition.mjs';
import {validAcquisition} from '../services/accounts/acquisition.mjs';

const call=async(name,args,now=Date.UTC(2026,11,1))=>{
 const r=await publicHandler({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}},now);
 return {error:r.result.isError??false,data:JSON.parse(r.result.content[0].text)};
};
test('asset identity separates HIP-3 contracts, underlying and spot routes',async()=>{
 const nvda=await call('get_asset_overview',{coin:'xyz:NVDA'});
 assert.equal(nvda.data.identity.market.type,'PERP');assert.equal(nvda.data.identity.hip3,true);
 assert.equal(nvda.data.identity.underlying,'Nasdaq: NVDA');assert.equal(nvda.data.marketSnapshot.status,'unlicensed');
 const btc=await call('get_asset_overview',{coin:'BTC'});assert.equal(btc.data.identity.hip3,false);
 const unknown=await call('get_asset_overview',{coin:'xyz:UNMAPPED'});assert.equal(unknown.data.identity.underlying,null);assert.equal(unknown.data.profile.underlying,null);
 assert.equal((await call('get_asset_overview',{coin:'https://example.com'})).error,true);
});
test('fundamentals and events carry dated sources without relaying feed or financial data',async()=>{
 const fx=(await call('get_asset_fundamentals',{coin:'xyz:EUR'})).data;
 assert.equal(fx.policyRates.base.unit,'percent');assert.ok(fx.policyRates.base.source.startsWith('https://'));
 assert.equal(fx.marketCap.status,'unlicensed');
 const news=(await call('get_asset_news_events',{coin:'xyz:NBIS'})).data;
 assert.ok(news.sources.direct.some(s=>s.name==='Nebius'));
 assert.equal(news.news.status,'caller_direct_required');assert.equal(news.news.items.length,0);
 assert.ok(news.events.every(e=>e.url.startsWith('https://')));
});
test('multi-period technical analysis accepts only completed contiguous caller bars',async()=>{
 const now=Date.UTC(2026,11,1),start=now-50*3600000;
 const bars=Array.from({length:40},(_,i)=>({timestamp:start+i*3600000,open:10+i,high:12+i,low:9+i,close:11+i,volume:2}));
 const good=await call('get_asset_technical_analysis',{coin:'BTC',snapshots:[{period:'1h',bars}]},now);
 assert.equal(good.error,false);assert.equal(good.data.periods[0].indicators.length,3);assert.equal(good.data.periods[0].close.status,'caller_supplied');
 assert.equal((await call('get_asset_technical_analysis',{coin:'BTC',snapshots:[{period:'1h',bars:[...bars.slice(0,5),...bars.slice(6)]}]},now)).error,true);
 assert.equal((await call('get_asset_technical_analysis',{coin:'BTC',snapshots:[{period:'1h',bars:[...bars.slice(0,-1),{...bars.at(-1),wallet:'secret'}]}]},now)).error,true);
});
test('derivatives and liquidity require exact caller observations and bound execution',async()=>{
 const now=Date.UTC(2026,11,1),book={coin:'xyz:GOLD',time:now-1000,levels:[[{px:100,sz:2},{px:99,sz:3}],[{px:101,sz:1},{px:102,sz:3}]]};
 const liq=await call('get_asset_liquidity',{coin:'xyz:GOLD',book,side:'buy',amount:2},now);
 assert.equal(liq.error,false);assert.equal(liq.data.execution.vwap,101.5);
 assert.equal((await call('get_asset_liquidity',{coin:'xyz:GOLD',book:{...book,time:now-61000}},now)).error,true);
 assert.equal((await call('get_asset_liquidity',{coin:'xyz:GOLD',book:{...book,levels:[book.levels[1],book.levels[0]]}},now)).error,true);
 const d=await call('get_asset_derivatives',{coin:'BTC',funding:[{coin:'BTC',time:now-3600000,fundingRate:0.0001}],openInterest:[{time:now-3600000,value:10}]},now);
 assert.equal(d.data.funding.value,0.01);assert.equal(d.data.openInterest.status,'caller_supplied');
 assert.equal((await call('get_asset_derivatives',{coin:'BTC',funding:[{coin:'ETH',time:now-3600000,fundingRate:0.1}]},now)).error,true);
});
test('asset pages have locale canonicals and sitemap entries',async()=>{
 const sitemap=await readFile(new URL('../public/sitemap.xml',import.meta.url),'utf8');
 for(const slug of ['btc','eth','sol','hype','nvda','gold','eur-usd','soxs','nbis','tsla','silver','gbp-usd','usd-jpy']){
  for(const lang of ['en','zh-Hans']){
   const url=`https://chats.polyease.app/${lang}/assets/${slug}/`;
   const html=await readFile(new URL(`../public/${lang}/assets/${slug}/index.html`,import.meta.url),'utf8');
   assert.ok(html.includes(`<link rel="canonical" href="${url}">`));assert.ok(html.includes('/seo/acquisition.mjs'));assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  }
 }
});
test('asset and MCP chart landings use coarse first-party attribution only',()=>{
 assert.equal(publicLanding('/en/assets/btc/'),'/en/assets/btc/');
 assert.equal(publicLanding('/zh-Hans/assets/eur-usd/'),'/zh-Hans/assets/eur-usd/');
 assert.equal(classifySource('','https://chats.polyease.app/?coin=BTC&utm_source=charts-mcp'),'other_ai');
 assert.equal(validAcquisition({visitor:'a'.repeat(32),source:'other_ai',landing:'/en/assets/btc/'}),true);
 assert.equal(validAcquisition({visitor:'a'.repeat(32),source:'other_ai',landing:'/en/assets/btc/?wallet=private'}),false);
});
