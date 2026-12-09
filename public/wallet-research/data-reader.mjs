// Public snapshot responses only; no account data or persistent session cache.
export function createWalletDataReader({fetcher=fetch,early=()=>globalThis.__wrEarly,now=Date.now,compact=false,address=null}={}){
 const parsed=new Map(),sources=new Map();
 const compactRoot='/wallet-research/live/compact/';let manifestJob=null,manifestAt=0,manifestPending=false;
 function manifest(refresh){
  if(!manifestJob||!manifestPending&&now()-manifestAt>=(refresh?2000:60000)){
   manifestPending=true;manifestAt=now();const preloads=early(),preloaded=preloads?.manifest;if(preloaded)delete preloads.manifest;
   manifestJob=Promise.resolve(preloaded??fetcher(compactRoot+'manifest.json',{cache:'no-cache',signal:AbortSignal.timeout(8000)})).then(async response=>{if(!response.ok)throw Error('manifest unavailable');const m=await response.json();if(m?.schema!=='charts.wallet-slices.v1'||!m.summary||!m.wallets)throw Error('invalid manifest');return m}).catch(()=>null).finally(()=>{manifestPending=false});
  }
  return manifestJob;
 }
 async function read(path,name,immutable=false){
  const previous=parsed.get(path);
  if(previous&&(!previous.finished||immutable||now()-previous.finished<2000))return previous.job;
  const entry={finished:0,job:null};
  entry.job=(async()=>{
   const preloads=early(),preloaded=path.includes('/live/')?preloads?.[name]:undefined;
   if(preloaded)delete preloads[name];
   const response=await(preloaded??fetcher(path,{cache:immutable?'force-cache':'no-cache',signal:AbortSignal.timeout(8000)}));
   if(!response.ok)throw Error('HTTP '+response.status);
   return response.json();
  })().then(value=>{entry.finished=now();return value},error=>{if(parsed.get(path)===entry)parsed.delete(path);throw error});
  parsed.set(path,entry);if(parsed.size>48)for(const [key,old] of parsed){if(old.finished&&key!==path){parsed.delete(key);if(parsed.size<=48)break}}return entry.job;
 }
 return async function load(name,apply,{refresh=false,signal}={}){
  const root='/wallet-research/';
  if(compact){
   const m=await manifest(refresh),digest=(address?m?.wallets?.[address]:m?.summary)?.[name];
   if(typeof digest==='string'&&/^[a-f0-9]{64}$/.test(digest))try{const value=await read(compactRoot+'blobs/'+digest+'.json',name,true);if(signal?.aborted)return false;apply(value);sources.set(name,'live');return true}catch{}
  }
  // observation is a committed observation-start snapshot, not a runtime output.
  const paths=name==='observation'?[root+name+'.json']:[root+'live/'+name+'.json',root+name+'.json'];
  for(const path of paths)try{
   const live=path.includes('/live/');
   // A failed live read must never roll a displayed live snapshot back to the bundled baseline.
   if(signal?.aborted||!live&&sources.get(name)==='live')return false;
   const value=await read(path,name);
   if(signal?.aborted||!live&&sources.get(name)==='live')return false;
   apply(value);sources.set(name,live?'live':'baseline');return true;
  }catch{}
  return false;
 };
}
const pageAddress=typeof location==='undefined'?null:/^\/wallet-research\/(0x[a-f0-9]{40})\/$/.exec(location.pathname)?.[1]??null;
export const loadWalletData=createWalletDataReader({compact:typeof window!=='undefined',address:pageAddress});
