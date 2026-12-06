// Public snapshot responses only; no account data or persistent session cache.
export function createWalletDataReader({fetcher=fetch,early=()=>globalThis.__wrEarly,now=Date.now}={}){
 const parsed=new Map();
 async function read(path,name){
  const previous=parsed.get(path);
  if(previous&&(!previous.finished||now()-previous.finished<2000))return previous.job;
  const entry={finished:0,job:null};
  entry.job=(async()=>{
   const preloads=early(),preloaded=path.includes('/live/')?preloads?.[name]:undefined;
   if(preloaded)delete preloads[name];
   const response=await(preloaded??fetcher(path,{cache:'no-cache',signal:AbortSignal.timeout(8000)}));
   if(!response.ok)throw Error('HTTP '+response.status);
   return response.json();
  })().then(value=>{entry.finished=now();return value},error=>{if(parsed.get(path)===entry)parsed.delete(path);throw error});
  parsed.set(path,entry);return entry.job;
 }
 return async function load(name,apply){
  const root='/wallet-research/';
  // observation is a committed observation-start snapshot, not a runtime output.
  const paths=name==='observation'?[root+name+'.json']:[root+'live/'+name+'.json',root+name+'.json'];
  for(const path of paths)try{apply(await read(path,name));return true}catch{}
  return false;
 };
}
export const loadWalletData=createWalletDataReader();
