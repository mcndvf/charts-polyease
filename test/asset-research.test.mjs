import test from 'node:test'
import assert from 'node:assert/strict'
import {fundingSeries,binanceOiSeries,observeOi,oiChange,supplyDetails,financialFacts,fxResearch,RESEARCH_LOCALES} from '../public/asset-research.mjs'
import {LOCALES} from '../public/i18n/locales.mjs'
const now=Date.parse('2026-11-30T20:00Z'),h=3600000
test('historical funding identity, deduplication and settlement times',()=>{
 assert.deepEqual(fundingSeries([{coin:'ETH',time:now-h,fundingRate:'0.0001'},{coin:'BTC',time:now,fundingRate:'1'},{coin:'ETH',time:now+h,fundingRate:'2'}],'ETH',false,now),[{time:now-h,value:0.01}])
 assert.deepEqual(binanceOiSeries([{symbol:'ETHUSDT',timestamp:now,sumOpenInterest:'200'}],'BINANCE:USDM:ETHUSDT',now),[{time:now,value:200}])
})
test('OI changes need real observations close to required timestamps; no extrapolation',()=>{
 const rows=observeOi([{time:now-h,value:100}],{statsAt:now,openInterest:120},now)
 assert(Math.abs(oiChange(rows,1,now)-20)<1e-9);assert.equal(oiChange(rows,24,now),null)
 assert.equal(observeOi(rows,{statsAt:now-h,openInterest:200},now).length,2)
})
test('spot supply uses exact token identity and only USDC price for valuation',()=>{
 const e={source:'spot',category:'crypto',tokenId:'0x1',pair:'HYPE/USDC',circulatingSupply:'10',totalSupply:'20',maxSupply:30,midPx:'5'}
 assert.equal(supplyDetails(e).cap,50);assert.equal(supplyDetails(e).fdv,150)
 assert.equal(supplyDetails({...e,pair:'HYPE/ETH'}).cap,null);assert.equal(supplyDetails({...e,source:''}),null)
})
test('financial facts use reported annual periods not year-to-date or future filings',()=>{
 const r={start:'2025-01-01',end:'2025-12-31',filed:'2026-02-01',form:'10-K',val:100}
 const doc={cik:1045810,facts:{'us-gaap':{Revenues:{units:{USD:[r,{...r,start:'2026-01-01',end:'2026-09-30',val:999},{...r,filed:'2027-01-01',val:500}]}}}}}
 assert.equal(financialFacts(doc,'0001045810',now).revenue.value,100);assert.equal(financialFacts(doc,'0001045810',now).eps,null)
 assert.throws(()=>financialFacts(doc,'0000000001',now))
})
test('FX uses quote direction and published decision, all locales cover every label',()=>{
 assert.equal(fxResearch('xyz:JPY').difference,2.75);assert.equal(fxResearch('xyz:EUR').difference,-1.5);assert.equal(fxResearch('EUR'),null)
 assert.deepEqual(Object.keys(RESEARCH_LOCALES),LOCALES)
 for(const l of LOCALES)assert.deepEqual(Object.keys(RESEARCH_LOCALES[l]),Object.keys(RESEARCH_LOCALES.en))
})

test('hourly Binance observations may be up to 70 minutes old but do not invent points',()=>{const rows=[{time:now-2*h,value:100},{time:now-h,value:120}];assert.equal(oiChange(rows,1,now),null);assert(Math.abs(oiChange(rows,1,now,70*60000)-20)<1e-9);assert.equal(oiChange(rows,4,now,70*60000),null)})
