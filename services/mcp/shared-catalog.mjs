import {FINANCIAL_SYMBOLS,isFinancial} from '../../public/financial-symbols.mjs';
// Reuse exactly the CHATS website's public routing/artwork snapshot and indicator metadata.
// No provider calls, no private records, and no claim that a snapshot proves active listing.
import {officialPerpIcons,officialSpotMarketTokens,officialSpotTokenIndex} from '../../public/asset-icon-official.mjs';
import binanceManifest from '../../public/assets/asset-icons/BINANCE-SOURCES.json' with {type:'json'};
import {describeMarket,marketSource,marketSearchFields,searchMarkets} from '../../public/market-catalog.mjs';
import {prepareSearchFields,searchRankPrepared} from '../../public/search-match.mjs';
import {describeBinanceMarket} from '../../public/binance-market.mjs';
import {indicatorDefinitions,indicatorFields,indicatorParams,calculateIndicator,INDICATOR_VERSION} from '../../public/indicators.mjs';
import {guideFor,guideGroups,searchGuide} from '../../public/indicator-guide.mjs';
import {parameterSchema} from '../../public/indicator-parameters.mjs';
const spotNames=new Map(Object.values(officialSpotTokenIndex).map(([name,id])=>[id,name]));
const records=new Map();
for(const coin of Object.keys(officialPerpIcons))records.set(coin,{...describeMarket(coin),catalogSource:'website routing snapshot',catalogDate:'2026-11-26'});
for(const [coin,id] of Object.entries(officialSpotMarketTokens)){
 const ticker=spotNames.get(id);
 records.set(coin,{...describeMarket(coin),...(ticker?{ticker,names:[ticker]}:{}),pair:null,catalogSource:'website routing snapshot',catalogDate:'2026-11-26'});
}
for(const [coin,entry] of Object.entries(binanceManifest.markets)){
 const ticker=entry.base,symbol=coin.split(':').at(-1),quote=symbol.startsWith(ticker)?symbol.slice(ticker.length):'';
 records.set(coin,{...describeBinanceMarket(coin,quote?{baseAsset:ticker,quoteAsset:quote}:undefined),catalogSource:'website routing snapshot',catalogDate:binanceManifest.date});
}
for(const {id} of FINANCIAL_SYMBOLS)records.set(id,{...describeMarket(id),catalogSource:'CHATS registered read-only financial series',catalogDate:'2026-12-01'});
export const routingSnapshot=records;
const prepared=new WeakMap([...records.values()].map(e=>[e,prepareSearchFields(marketSearchFields(e))]));
export const indicatorNames=Object.freeze(Object.keys(indicatorDefinitions).filter(n=>indicatorFields(n,indicatorDefinitions[n].params).length>0));
export const indicatorGroups=guideGroups;
export const maxBars=500;
export const paramLimit=500;
export function prepareParams(name,params){
 if(!indicatorNames.includes(name))throw Error('unknown_indicator');
 if(params!==undefined&&(!Array.isArray(params)||params.length>8||params.some(v=>!Number.isFinite(v)||Math.abs(v)>paramLimit)))throw Error('parameter_limit');
 return indicatorParams(name,params);
}
export function indicatorPage({query='',group='all',offset=0,limit=25}){
 const results=searchGuide(query,'all',{lang:'en'}).filter(g=>indicatorNames.includes(g.name)&&(group==='all'||g.group===group));
 return {total:results.length,offset,nextOffset:offset+limit<results.length?offset+limit:null,engineVersion:INDICATOR_VERSION,indicators:results.slice(offset,offset+limit).map(g=>({name:g.code,title:g.english,group:g.group,aliases:g.code==='SMA'?['MA']:[],defaults:g.params}))};
}
export function indicatorInfo(name){
 const d=indicatorDefinitions[name],g=guideFor(name,'en'),schema=parameterSchema(name,undefined,'en');
 return {name:g.code,aliases:g.code==='SMA'?['MA']:[],title:g.english,group:g.group,description:g.detail,usage:g.how,caution:g.caution,source:g.source,defaults:schema.defaults,parameterCount:{min:schema.min,max:schema.max},parameters:schema.fields.map(f=>({index:f.index,label:f.label,defaultValue:f.value,min:Math.max(-paramLimit,f.min),max:Math.min(paramLimit,f.max),integer:f.integer,choices:f.choices??null})),fields:indicatorFields(name,d.params),requiredInputs:d.inputs??(name==='AVP'?['open','high','low','close','volume','turnover']:['open','high','low','close','volume']),maxBars,parameterMagnitudeLimit:paramLimit,engineVersion:INDICATOR_VERSION,outputNote:'Null means no finite output at the last completed bar; may be warm-up, missing required data, or no confirmed event. No prediction guarantee.'};
}
export function reading(snap,name,params){
 const fields=indicatorFields(name,params);
 if(name==='AVP'&&snap.rows.some(b=>b.turnover===undefined))return {indicator:name,params,values:Object.fromEntries(fields.map(k=>[k,null])),status:'missing_required_data'};
 const latest=calculateIndicator(snap.rows,name,params,snap.metadata.interval).at(-1)??{};
 const values=Object.fromEntries(fields.map(k=>[k,Number.isFinite(latest[k])?latest[k]:null]));
 return {indicator:name,params,values,status:Object.values(values).every(v=>v===null)?'no_finite_output':'ok'};
}
export function marketPage(entries,{query='',category='all',type='all',provider='all',offset=0,limit=25}){
 const selected=[...entries.values()].filter(e=>provider==='all'||(provider==='hyperliquid'?!isFinancial(e.coin)&&!e.coin.startsWith('BINANCE:'):marketSource(e.coin)===provider));
 const matched=searchMarkets(selected,{query,category,type,ranker:(q,e)=>q.compact?searchRankPrepared(q,prepared.get(e)??prepareSearchFields(marketSearchFields(e))):0});
 return {total:matched.length,offset,nextOffset:offset+limit<matched.length?offset+limit:null,entries:matched.slice(offset,offset+limit)};
}
