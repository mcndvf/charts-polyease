// Public asset research uses published CHATS identity facts and caller data only.
// No gateway, credential, account, wallet, provider fetch, or arbitrary URL input.
import {market} from '../../public/market.mjs';
import {describeMarket} from '../../public/market-catalog.mjs';
import {assetProfile,contractSnapshot,bookDetails,bookExecution} from '../../public/asset-details.mjs';
import {fxResearch,fundingSeries,oiChange} from '../../public/asset-research.mjs';
import {newsProfile,NEWS_SOURCES,specificEvents,relevantMacroEvents,plannedNetworkEvents} from '../../public/asset-news.mjs';
import {secIdentity} from '../../public/asset-events.mjs';
import {createSnapshot} from '../../public/research.mjs';
import {INDICATOR_VERSION} from '../../public/indicators.mjs';
import {reading,prepareParams,routingSnapshot} from './shared-catalog.mjs';
import {XYZ_REFERENCES} from '../../public/xyz-reference.mjs';

const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const num={type:'number'};
const coin={type:'string',maxLength:120};
const bar=obj({timestamp:{type:'integer'},open:num,high:num,low:num,close:num,volume:num,turnover:num},['timestamp','open','high','low','close','volume']);
const bars={type:'array',minItems:2,maxItems:500,items:bar};
const period={type:'string',enum:['1m','5m','15m','1h','4h','1d','1w']};
const snapshot=obj({period,bars});
const level=obj({px:num,sz:num});
const book=obj({coin,time:{type:'integer'},levels:{type:'array',minItems:2,maxItems:2,items:{type:'array',maxItems:20,items:level}}});
const funding=obj({time:{type:'integer'},coin,fundingRate:num});
const oi=obj({time:{type:'integer'},value:num});
export const assetTools=[
 ['get_asset_overview','Published identity, exact venue instrument, underlying and links; routing snapshot is not a live listing.',obj({coin})],
 ['get_asset_fundamentals','Published asset profile, dated policy rates or contract facts; financial and market figures are explicitly unavailable without authorized data.',obj({coin})],
 ['get_asset_news_events','Asset-specific official source links and confirmed future events; no complete news feed or server fetch.',obj({coin})],
 ['get_asset_technical_analysis','Shared-engine SMA, EMA and RSI on 1–3 caller-supplied completed OHLCV periods (1,200 bars total).',obj({coin,snapshots:{type:'array',minItems:1,maxItems:3,items:snapshot}})],
 ['get_asset_derivatives','Caller-supplied settled funding and observed open interest for one exact perpetual identity.',obj({coin,funding:{type:'array',maxItems:120,items:funding},openInterest:{type:'array',maxItems:120,items:oi}},['coin'])],
 ['compare_assets','Compare 2–5 published identity profiles without invented prices or cross-venue equivalence.',obj({coins:{type:'array',minItems:2,maxItems:5,items:coin}})],
 ['get_asset_liquidity','Bounded caller-supplied Hyperliquid L2 book spread and optional base-unit execution estimate; no live order book.',obj({coin,book,side:{type:'string',enum:['buy','sell']},amount:{type:'number',exclusiveMinimum:0,maximum:1000000000}},['coin','book'])]
].map(([name,description,inputSchema])=>({name,description,inputSchema,outputSchema:{type:'object',additionalProperties:true},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
const exact=(x,required,optional=[])=>x&&typeof x==='object'&&!Array.isArray(x)&&required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k));
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const goodBars=rows=>Array.isArray(rows)&&rows.length>=2&&rows.length<=500&&rows.every(r=>exact(r,['timestamp','open','high','low','close','volume'],['turnover'])&&Number.isSafeInteger(r.timestamp)&&['open','high','low','close','volume'].every(k=>finite(r[k]))&&r.low>0&&r.high<=1e12&&r.volume>=0&&r.volume<=1e15&&(r.turnover===undefined||finite(r.turnover)&&r.turnover>=0&&r.turnover<=1e18));
const nonnegative=x=>finite(x)&&x>=0;
const item=(value,unit,source,asOf,status='available')=>({value,unit,source,asOf,status});
const unavailable=(reason='unlicensed')=>item(null,null,null,null,reason);
const confirmedProfile=(coin,entry)=>{
 const profile=assetProfile(entry);
 return Object.hasOwn(XYZ_REFERENCES,coin)&&XYZ_REFERENCES[coin][2]===entry.category||['BTC','ETH','SOL','HYPE'].includes(coin)?profile:{...profile,underlying:null};
};
const identity=(coin,entry)=>({market:market(coin),category:entry.category,instrument:market(coin).type,hip3:!!entry.dex,underlying:confirmedProfile(coin,entry).underlying??null});
const sourceLink=(id)=>NEWS_SOURCES[id]?{name:NEWS_SOURCES[id].name,url:NEWS_SOURCES[id].url}:null;
const safeCoin=(c,allow)=>typeof c==='string'&&c.length<=120&&allow(c);

export async function assetCall(name,a,now,{allowedCoin,chartLink}={}){
 const fail=(code,message)=>({error:{code,message}});
 if(!assetTools.some(t=>t.name===name))return fail('unknown_tool','Unknown asset tool.');
 const valid=c=>safeCoin(c,allowedCoin);
 if(name==='compare_assets'){
  if(!exact(a,['coins'])||!Array.isArray(a.coins)||a.coins.length<2||a.coins.length>5||a.coins.some(c=>!valid(c))||new Set(a.coins.map(allowedCoin)).size!==a.coins.length)return fail('invalid_assets','Supply 2–5 distinct routing identities.');
  return {source:'CHATS published identity profiles',asOf:'2026-11-30',assets:a.coins.map(c=>{const id=allowedCoin(c),e=describeMarket(id);return {...identity(id,e),profile:confirmedProfile(id,e),url:chartLink(id,'1h')}}),price:unavailable(),comparison:'Identity and underlying are compared; no price or performance ranking is inferred.'};
 }
 if(!valid(a?.coin))return fail('invalid_asset','Supply one valid routing identity.');
 const c=allowedCoin(a.coin),entry=describeMarket(c),profile=confirmedProfile(c,entry),base={identity:identity(c,entry),url:chartLink(c,'1h')};
 if(name==='get_asset_overview'){
  if(!exact(a,['coin']))return fail('invalid_input','Only coin is accepted.');
  return {...base,profile,contract:contractSnapshot(entry),catalog:{status:routingSnapshot.has(c)?'routing_snapshot_only':'missing',asOf:routingSnapshot.get(c)?.catalogDate??null,source:routingSnapshot.get(c)?.catalogSource??null,availability:'not exchange-verified'},marketSnapshot:unavailable(),dataAccessTool:'get_market_data_access'};
 }
 if(name==='get_asset_fundamentals'){
  if(!exact(a,['coin']))return fail('invalid_input','Only coin is accepted.');
  const fx=fxResearch(c),issuer=secIdentity(c);
  return {...base,profile,contract:contractSnapshot(entry),policyRates:fx?{base:item(fx.base.value,'percent',fx.base.url,fx.base.date),quote:item(fx.quote.value,'percent',fx.quote.url,fx.quote.date),difference:item(fx.difference,'percentage points',[fx.base.url,fx.quote.url],fx.checked)}:null,issuer:issuer?{name:issuer.name,source:'SEC EDGAR',cik:issuer.cik??null}:null,financials:unavailable(issuer?'caller_direct_required':'missing'),marketCap:unavailable(),tokenSupply:unavailable(),note:'Static identity and dated policy decisions are published facts. Financial filings require an authorized direct source; no figures are inferred.'};
 }
 if(name==='get_asset_news_events'){
  if(!exact(a,['coin']))return fail('invalid_input','Only coin is accepted.');
  const p=newsProfile(entry);
  return {...base,asOf:'2026-11-30',sources:{direct:p.direct.map(sourceLink),related:p.related.map(sourceLink)},events:[...specificEvents(entry,now),...relevantMacroEvents(entry,now),...plannedNetworkEvents(entry,now)].slice(0,20),news:{status:'caller_direct_required',items:[],note:'Official links are supplied; no news content is relayed.'},coverage:'Confirmed dated schedule only; not a complete news feed.'};
 }
 if(name==='get_asset_technical_analysis'){
  if(!exact(a,['coin','snapshots'])||!Array.isArray(a.snapshots)||a.snapshots.length<1||a.snapshots.length>3||a.snapshots.reduce((n,s)=>n+(s?.bars?.length??0),0)>1200||new Set(a.snapshots.map(s=>s.period)).size!==a.snapshots.length)return fail('invalid_snapshots','Supply 1–3 distinct periods and at most 1,200 completed candles.');
  const output=[];
  for(const s of a.snapshots){
   if(!exact(s,['period','bars'])||!period.enum.includes(s.period)||!goodBars(s.bars))return fail('invalid_snapshots','Invalid bounded OHLCV.');
   let snap;try{snap=await createSnapshot({coin:c,period:s.period},s.bars,{capturedAt:now,source:'file'})}catch{return fail('invalid_candles','OHLCV is invalid or future-dated.');}
   if(snap.metadata.gaps.length||snap.rows.length!==s.bars.length)return fail('incomplete_candles','Only contiguous completed candles are accepted.');
   output.push({period:s.period,asOf:snap.metadata.lastClose,asOfUtc:new Date(snap.metadata.lastClose).toISOString(),barCount:snap.rows.length,close:item(snap.rows.at(-1).close,market(c).quote??'quote units','caller supplied',snap.metadata.lastClose,'caller_supplied'),indicators:['SMA','EMA','RSI'].map(n=>{const r=reading(snap,n,prepareParams(n));return {...r,source:'caller supplied',asOf:snap.metadata.lastClose}})});
  }
  return {...base,source:'caller-supplied completed OHLCV; not exchange-verified',engineVersion:INDICATOR_VERSION,periods:output};
 }
 if(name==='get_asset_derivatives'){
  if(!exact(a,['coin'],['funding','openInterest'])||market(c).type!=='PERP'||a.funding!==undefined&&(!Array.isArray(a.funding)||a.funding.length>120)||a.openInterest!==undefined&&(!Array.isArray(a.openInterest)||a.openInterest.length>120))return fail('invalid_derivatives','Supply one perpetual and bounded observations.');
  if(a.funding?.some(r=>!exact(r,['time','coin','fundingRate'])||r.coin!==c||!Number.isSafeInteger(r.time)||r.time>now||now-r.time>7*86400000||!finite(r.fundingRate)||Math.abs(r.fundingRate)>1)||a.openInterest?.some(r=>!exact(r,['time','value'])||!Number.isSafeInteger(r.time)||r.time>now||now-r.time>7*86400000||!nonnegative(r.value)))return fail('invalid_derivatives','Observations must match this market and have valid values and times.');
  const f=a.funding?fundingSeries(a.funding,c,false,now).at(-1):null,oi=a.openInterest?.slice().sort((x,y)=>x.time-y.time)??[],last=oi.at(-1);
  return {...base,source:'caller supplied; not exchange-verified',funding:f?item(f.value,'percent per settlement','caller supplied',f.time,'caller_supplied'):unavailable('caller_supplied_required'),openInterest:last?item(last.value,'base contracts','caller supplied',last.time,'caller_supplied'):unavailable('caller_supplied_required'),openInterestChange24h:oi.length?item(oiChange(oi,24,now),'percent','caller supplied',last.time,oiChange(oi,24,now)===null?'insufficient_history':'caller_supplied'):unavailable('caller_supplied_required')};
 }
 if(name==='get_asset_liquidity'){
  if(!exact(a,['coin','book'],['side','amount'])||market(c).venue!=='Hyperliquid'||!exact(a.book,['coin','time','levels'])||a.book.coin!==c||!Number.isSafeInteger(a.book.time)||a.book.time>now+60000||now-a.book.time>60000||!Array.isArray(a.book.levels)||a.book.levels.length!==2||a.book.levels.some(side=>!Array.isArray(side)||side.length<1||side.length>20||side.some(l=>!exact(l,['px','sz'])||!finite(l.px)||!finite(l.sz)||l.px<=0||l.sz<=0||l.px>1e12||l.sz>1e15))||a.side!==undefined&&(!['buy','sell'].includes(a.side)||!finite(a.amount)||a.amount<=0||a.amount>1e9)||a.amount!==undefined&&a.side===undefined)return fail('invalid_book','Supply a recent bounded Hyperliquid book and optional side and amount.');
  const b=bookDetails(a.book,c,false,now);if(!b||b.bids.length!==a.book.levels[0].length||b.asks.length!==a.book.levels[1].length)return fail('invalid_book','Order book must be ordered and uncrossed.');
  return {...base,source:'caller-supplied L2; not exchange-verified',asOf:b.time,ageMs:now-b.time,bid:item(b.bid,'quote/base','caller supplied',b.time,'caller_supplied'),ask:item(b.ask,'quote/base','caller supplied',b.time,'caller_supplied'),spread:item(b.spread,'percent','caller supplied',b.time,'caller_supplied'),execution:a.side?bookExecution(b,a.side,a.amount):null,note:'Displayed depth is bounded to 20 levels per side; estimate excludes fees and market impact.'};
 }
 return fail('unknown_tool','Unknown asset tool.');
}
