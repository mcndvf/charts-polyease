// Caller-side catalog discovery: no CHATS server proxy, no credentials.
// Uses the same public provider endpoints and metadata parsers as the website.
import {readPerpDexes,readCatalog,readSpotCatalog,isEmptyHip3Catalog} from '../public/market-catalog.mjs';
import {readBinanceCatalog,parts} from '../public/binance-market.mjs';
import {DIRECT_INFO} from '../public/market-transport.mjs';
import {coinFromIdentity} from '../public/deeplink.mjs';
import {pathToFileURL} from 'node:url';

const textField=(v,n)=>typeof v==='string'&&v.length<=n&&/^[\p{L}\p{N}._@:/-]+$/u.test(v);
export function compactCatalogEntry(e){
 if(!coinFromIdentity(e.coin)||e.coin.length>120)throw Error('unsupported_routing_identity');
 return {coin:e.coin,...(textField(e.ticker,40)?{ticker:e.ticker}:{}),...(textField(e.pair,80)?{pair:e.pair}:{}),category:e.category,names:[...new Set(e.names??[])].filter(n=>typeof n==='string'&&n.length<=80).slice(0,8)};
}
export function catalogBatches(entries,size=500){
 if(!Number.isInteger(size)||size<1||size>500)throw Error('invalid_batch_size');
 const batches=[];let batch=[],bytes=0;
 const flush=()=>{if(batch.length)batches.push({catalogMode:'caller_only',catalog:batch});batch=[];bytes=0};
 for(const entry of entries){
  const n=Buffer.byteLength(JSON.stringify(entry),'utf8')+1;
  if(n>180000)throw Error('catalog_entry_too_large');
  if(batch.length>=size||bytes+n>180000)flush();
  batch.push(entry);bytes+=n;
 }
 flush();return batches;
}
export function createCallerCatalog({fetcher=fetch,now=Date.now,delay=ms=>new Promise(r=>setTimeout(r,ms)),ttlMs=300000}={}){
 let cached=null,pending=null;const cooldown=new Map();
 async function request(provider,url,body){
  if((cooldown.get(provider)??0)>now())throw Error('provider_cooldown');
  const r=await fetcher(url,{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),redirect:'error',signal:AbortSignal.timeout(15000)});
  if(r.status===429||r.status===418){
   const h=r.headers.get('retry-after'),sec=Number(h),until=h&&!Number.isFinite(sec)?Date.parse(h):now()+(Number.isFinite(sec)?sec*1000:0);
   cooldown.set(provider,Math.max(now()+300000,Number.isFinite(until)?until:0));
  }
  if(!r.ok)throw Error('http_'+r.status);
  const max=16*1024*1024,reader=r.body?.getReader();if(!reader)throw Error('empty_response');
  let size=0;const chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('response_too_large')}chunks.push(Buffer.from(value))}}
  finally{reader.releaseLock()}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
 }
 async function discover(){
  const sources=[],entries=new Map();let dexes=[];
  async function capture(name,provider,url,body,parse){
   try{
    const result=parse(await request(provider,url,body));
    const rows=result.map(compactCatalogEntry);
    for(const e of rows)entries.set(e.coin,e);
    sources.push({name,status:'ok',count:rows.length,retrievedAt:new Date(now()).toISOString()});
   }catch(e){sources.push({name,status:'unavailable',error:String(e.message).slice(0,100)})}
   await delay(250);
  }
  try{dexes=readPerpDexes(await request('hyperliquid',DIRECT_INFO,{type:'perpDexs'}));sources.push({name:'HIP-3 discovery',status:'ok',count:dexes.length,retrievedAt:new Date(now()).toISOString()})}
  catch(e){sources.push({name:'HIP-3 discovery',status:'unavailable',error:String(e.message).slice(0,100)})}
  await delay(250);
  await capture('Hyperliquid perpetual','hyperliquid',DIRECT_INFO,{type:'metaAndAssetCtxs'},raw=>{const x=readCatalog(raw);if(!x.length)throw Error('empty_native_catalog');return x});
  await capture('Hyperliquid spot','hyperliquid',DIRECT_INFO,{type:'spotMetaAndAssetCtxs'},raw=>{const x=readSpotCatalog(raw);if(!x.length)throw Error('empty_spot_catalog');return x});
  for(const dex of dexes)await capture('HIP-3 '+dex,'hyperliquid',DIRECT_INFO,{type:'metaAndAssetCtxs',dex},raw=>{const x=readCatalog(raw,dex);if(!x.length&&!isEmptyHip3Catalog(raw,dex))throw Error('invalid_empty_venue');return x});
  for(const kind of ['SPOT','USDM'])await capture('Binance '+kind,'binance-'+kind,parts('BINANCE:'+kind+':BTCUSDT').rest+'/exchangeInfo'+(kind==='SPOT'?'?showPermissionSets=false':''),null,raw=>{const x=readBinanceCatalog(raw,kind);if(!x.length)throw Error('empty_binance_catalog');return x});
  return {complete:sources.every(s=>s.status==='ok'),sources,entries:[...entries.values()],retrievedAt:new Date(now()).toISOString()};
 }
 return {async get(){
  if(cached&&now()-cached.at<ttlMs)return cached.result;
  if(!pending)pending=discover().then(result=>{cached={at:now(),result};return result}).finally(()=>pending=null);
  return pending;
 }};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await createCallerCatalog().get();
 console.log(JSON.stringify({complete:result.complete,marketCount:result.entries.length,sourceCounts:result.sources,batches:catalogBatches(result.entries).map(b=>b.catalog.length),retrievedAt:result.retrievedAt},null,2));
 if(!result.complete)process.exitCode=1;
}
